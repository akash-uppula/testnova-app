import type { SyllabusNode } from "@prisma/client";
import { tr } from "@/lib/i18n";
import { ancestors, resolveDone } from "@/lib/syllabus-tree";
import type { Language, SyllabusResponse, TopicResponse } from "@/lib/types";
import { db } from "./db";
import { HttpError, notFound } from "./errors";
import { scheduleRevision } from "./revision";

export function localTitle(node: Pick<SyllabusNode, "titleEn" | "titleTe" | "titleHi">, lang: Language) {
  const local = lang === "te" ? node.titleTe : lang === "hi" ? node.titleHi : node.titleEn;
  return { title: local ?? node.titleEn, fallback: !local };
}

export function localSummary(node: Pick<SyllabusNode, "summary" | "summaryTe" | "summaryHi">, lang: Language) {
  const local = lang === "te" ? node.summaryTe : lang === "hi" ? node.summaryHi : node.summary;
  return { summary: local ?? node.summary, summary_fallback: !!node.summary && !local };
}

export async function requireSettings(userId: string) {
  const settings = await db.settings.findUnique({ where: { userId }, include: { exam: true } });
  if (!settings) throw new HttpError(409, "not_onboarded", "Choose your exam first.");
  return { ...settings, language: settings.language as Language };
}

async function loadVersion(versionId: string, userId: string) {
  const version = await db.syllabusVersion.findUniqueOrThrow({
    where: { id: versionId },
    include: { placements: { include: { node: true }, orderBy: { sortOrder: "asc" } }, mappings: true },
  });
  const [completions, previous, allMappings] = await Promise.all([
    db.nodeCompletion.findMany({ where: { userId } }),
    db.syllabusVersion.findFirst({
      where: { paperId: version.paperId, sequence: { lt: version.sequence } },
      orderBy: { sequence: "desc" },
      include: { placements: true },
    }),
    db.nodeMapping.findMany({
      where: { version: { paperId: version.paperId, sequence: { lte: version.sequence } } },
    }),
  ]);
  const doneMap = new Map(completions.map((c) => [c.nodeId, c.done]));
  const oldParent = new Map(previous?.placements.map((p) => [p.nodeId, p.parentId]));
  const parents = new Set(version.placements.map((p) => p.parentId));

  const nodes = version.placements.map((p) => {
    const isLeaf = !parents.has(p.nodeId) && p.node.kind === "editorial_topic";
    const progress = resolveDone(p.nodeId, doneMap, allMappings);
    const mapping = version.mappings.find((m) => m.toNodeId === p.nodeId);
    const moved = oldParent.has(p.nodeId) && oldParent.get(p.nodeId) !== p.parentId;
    const change = mapping
      ? mapping.reviewStatus === "reviewed" ? ("remapped" as const) : ("unresolved" as const)
      : moved ? ("moved" as const) : null;
    return {
      id: p.nodeId, parent_id: p.parentId, node: p.node, placement: p, isLeaf,
      done: isLeaf && progress.done, change,
      changeNote: mapping?.note ?? (moved ? "Moved to a new section in this version. Your progress is kept." : null),
      needsReview: progress.unresolved,
    };
  });
  return { version, nodes };
}

export type LoadedNode = Awaited<ReturnType<typeof loadVersion>>["nodes"][number];

/** Current-version topics for one exam, across its papers. */
export async function currentNodes(examId: string, userId: string): Promise<LoadedNode[]> {
  const versions = await db.syllabusVersion.findMany({
    where: { isCurrent: true, paper: { examId } },
    orderBy: { paper: { name: "asc" } },
  });
  return (await Promise.all(versions.map((v) => loadVersion(v.id, userId)))).flatMap((v) => v.nodes);
}

export async function getSyllabus(
  userId: string,
  q: { examId?: string | null; paperId?: string | null; versionId?: string | null },
): Promise<SyllabusResponse> {
  const settings = await requireSettings(userId);
  const exams = await db.exam.findMany({
    orderBy: { sortOrder: "asc" },
    include: { papers: { include: { versions: { orderBy: { sequence: "desc" } } } } },
  });
  const exam = exams.find((e) => e.id === (q.examId || settings.examId));
  if (!exam) throw notFound("That exam");
  const paper = q.paperId ? exam.papers.find((p) => p.id === q.paperId) : exam.papers[0];
  if (!paper) throw notFound("That paper");
  const chosen = q.versionId ? paper.versions.find((v) => v.id === q.versionId) : paper.versions.find((v) => v.isCurrent);
  if (!chosen) throw notFound("That syllabus version");

  const { version, nodes } = await loadVersion(chosen.id, userId);
  const leaves = nodes.filter((n) => n.isLeaf);
  const reviewed = leaves.filter((n) => n.placement.reviewStatus === "reviewed");

  return {
    exams: exams.map((e) => ({
      id: e.id, name: e.name,
      papers: e.papers.map((p) => ({
        id: p.id, name: p.name,
        versions: p.versions.map((v) => ({ id: v.id, label: v.label, is_current: v.isCurrent })),
      })),
    })),
    selected: { exam_id: exam.id, paper_id: paper.id, version_id: version.id },
    version: {
      label: version.label, is_current: version.isCurrent, is_demo: version.isDemo,
      source_title: version.sourceTitle, source_url: version.sourceUrl,
    },
    language: settings.language,
    nodes: nodes.map((n) => ({
      id: n.id, parent_id: n.parent_id, kind: n.node.kind as "official_heading" | "editorial_topic",
      ...localTitle(n.node, settings.language),
      search_terms: [n.node.titleEn, n.node.titleTe, n.node.titleHi, ...(n.node.aliases as string[])].filter((t): t is string => !!t),
      review_status: n.placement.reviewStatus as "reviewed" | "unreviewed",
      official_ref: n.placement.officialRef, is_leaf: n.isLeaf, done: n.done, change: n.change,
      change_note: n.changeNote && [n.changeNote, ...(n.needsReview ? ["You had completed the earlier topic, so check this one."] : [])].map((x) => tr(settings.language, x)).join(" "),
    })),
    counts: {
      reviewed_leaves: reviewed.length,
      reviewed_done: reviewed.filter((n) => n.done).length,
      unreviewed_leaves: leaves.length - reviewed.length,
      unresolved: leaves.filter((n) => n.needsReview).length,
    },
  };
}

/** Newest placement of a topic, so links to retired IDs still open. */
async function latestVersionOf(nodeId: string) {
  const placement = await db.nodePlacement.findFirst({
    where: { nodeId },
    orderBy: { version: { sequence: "desc" } },
  });
  if (!placement) throw notFound("That topic");
  return placement.versionId;
}

export async function getTopic(userId: string, nodeId: string): Promise<TopicResponse> {
  const { language } = await requireSettings(userId);
  const { version, nodes } = await loadVersion(await latestVersionOf(nodeId), userId);
  const n = nodes.find((x) => x.id === nodeId)!;
  const [tasks, answers] = await Promise.all([
    db.task.findMany({ where: { userId, nodeId, status: "pending" }, orderBy: { createdAt: "asc" } }),
    db.attemptItem.findMany({ where: { nodeId, attempt: { userId, status: "submitted" } } }),
  ]);
  return {
    id: n.id, ...localTitle(n.node, language), language, ...localSummary(n.node, language), minutes: n.node.minutes,
    breadcrumbs: ancestors(nodes, nodeId).map((a) => ({ id: a.id, title: localTitle(a.node, language).title })),
    kind: n.node.kind as "official_heading" | "editorial_topic",
    review_status: n.placement.reviewStatus as "reviewed" | "unreviewed",
    official_ref: ancestors(nodes, nodeId).map((a) => a.placement.officialRef).find(Boolean) ?? n.placement.officialRef,
    source: { title: version.sourceTitle, url: version.sourceUrl, version_label: version.label, is_demo: version.isDemo },
    is_leaf: n.isLeaf, done: n.done,
    tested: { asked: answers.length, correct: answers.filter((a) => a.chosen === a.correctIndex).length },
    pending_tasks: tasks.map((t) => ({ id: t.id, activity: t.activity as "study" | "revision", minutes: t.minutes })),
  };
}

/** Saves one topic only. Pending study tasks for that topic finish with it, once. */
export async function setDone(userId: string, nodeId: string, done: boolean) {
  const { nodes } = await loadVersion(await latestVersionOf(nodeId), userId);
  if (!nodes.find((n) => n.id === nodeId)?.isLeaf) {
    throw new HttpError(422, "not_a_topic", "Headings cannot be marked as studied. Choose a topic inside this one.");
  }
  await db.$transaction(async (tx) => {
    await tx.nodeCompletion.upsert({
      where: { userId_nodeId: { userId, nodeId } },
      create: { userId, nodeId, done },
      update: { done },
    });
    if (done) {
      await tx.task.updateMany({
        where: { userId, nodeId, activity: "study", status: "pending" },
        data: { status: "done", completedAt: new Date() },
      });
      await scheduleRevision(tx, userId, nodeId, false);
    } else {
      // Undoing a tick also removes a revision that was never used.
      await tx.revisionItem.deleteMany({ where: { userId, nodeId, streak: 0, events: { none: {} } } });
    }
  });
  return { done };
}
