import { z } from "zod";
import { classify, summarizeOverlap, type OverlapMap } from "@/lib/overlap";
import { ancestors } from "@/lib/syllabus-tree";
import type {
  OverlapEvidenceResponse,
  OverlapExamDto,
  OverlapGapsResponse,
  OverlapPlanPreviewResponse,
  OverlapResponse,
} from "@/lib/types";
import { db } from "./db";
import { HttpError, notFound } from "./errors";
import { currentNodes, localTitle, requireSettings } from "./syllabus";

export type OverlapQuery = {
  target_exam_id?: string | null;
  source_paper?: string | null;
  target_paper?: string | null;
  node_id?: string | null;
};

export const planPreviewSchema = z.object({
  node_ids: z.array(z.string().min(1)).min(1).max(30),
  confirm: z.boolean().optional(),
}).strict();

const EMPTY_SUMMARY = summarizeOverlap([], []);

async function loadExamsWithPapers(): Promise<OverlapExamDto[]> {
  const rows = await db.exam.findMany({
    orderBy: { sortOrder: "asc" },
    select: {
      id: true,
      name: true,
      papers: {
        orderBy: { id: "asc" },
        select: {
          id: true,
          name: true,
          versions: {
            orderBy: { sequence: "desc" },
            select: { id: true, label: true, isCurrent: true },
          },
        },
      },
    },
  });
  return rows.map((e) => ({
    id: e.id,
    name: e.name,
    papers: e.papers.map((p) => ({
      id: p.id,
      name: p.name,
      versions: p.versions.map((v) => ({ id: v.id, label: v.label, is_current: v.isCurrent })),
    })),
  }));
}

async function resolveComparison(userId: string, q: OverlapQuery = {}) {
  const settings = await requireSettings(userId);
  const { examId, exam, secondaryExamId, language } = settings;
  const allExams = await loadExamsWithPapers();
  const sourceExam = allExams.find((e) => e.id === examId)!;
  const otherExams = allExams.filter((e) => e.id !== examId);

  const wantedTargetId = q.target_exam_id || secondaryExamId || null;
  if (!wantedTargetId) {
    return {
      empty: true as const,
      sourceExam,
      otherExams,
      exam,
      language,
      sourcePaper: sourceExam.papers[0] ?? null,
    };
  }
  if (wantedTargetId === examId) {
    throw new HttpError(422, "same_exam", "Choose an exam that is different from your main exam.");
  }
  const targetExam = otherExams.find((e) => e.id === wantedTargetId);
  if (!targetExam) throw notFound("That exam");

  const sourcePaper = q.source_paper
    ? sourceExam.papers.find((p) => p.id === q.source_paper)
    : sourceExam.papers[0];
  if (q.source_paper && !sourcePaper) throw new HttpError(422, "invalid_paper", "That paper does not belong to your main exam.");

  const targetPaper = q.target_paper
    ? targetExam.papers.find((p) => p.id === q.target_paper)
    : targetExam.papers[0];
  if (q.target_paper && !targetPaper) throw new HttpError(422, "invalid_paper", "That paper does not belong to the chosen second exam.");

  const sourceVersion = sourcePaper?.versions.find((v) => v.is_current) ?? sourcePaper?.versions[0] ?? null;
  const targetVersion = targetPaper?.versions.find((v) => v.is_current) ?? targetPaper?.versions[0] ?? null;

  const [mineAll, theirsAll, rows, answers, verifiedQNodes] = await Promise.all([
    currentNodes(examId, userId),
    currentNodes(targetExam.id, userId),
    db.examMapping.findMany(),
    db.attemptItem.groupBy({ by: ["nodeId"], where: { attempt: { userId, status: "submitted" } }, _count: true }),
    db.questionNode.findMany({
      where: { question: { keyStatus: "verified", reserved: false } },
      select: { nodeId: true, questionId: true },
    }),
  ]);

  const mine = q.source_paper && sourcePaper ? mineAll.filter((n) => n.node.paperId === sourcePaper.id) : mineAll;
  const theirs = targetPaper ? theirsAll.filter((n) => n.node.paperId === targetPaper.id) : theirsAll;

  const sourceLeaves = new Map(mine.filter((n) => n.isLeaf).map((n) => [n.id, n]));
  const targetLeavesAll = theirs.filter((n) => n.isLeaf);
  const targetIds = new Set(targetLeavesAll.map((n) => n.id));
  const tested = new Set(answers.map((a) => a.nodeId));

  const qByNode = new Map<string, Set<string>>();
  for (const qn of verifiedQNodes) {
    let set = qByNode.get(qn.nodeId);
    if (!set) {
      set = new Set();
      qByNode.set(qn.nodeId, set);
    }
    set.add(qn.questionId);
  }

  type RichMap = OverlapMap & {
    mappingVersion: string;
    rationale: string | null;
    sourceLocator: string | null;
    targetLocator: string | null;
    reviewedBy: string | null;
    reviewedAt: Date | null;
    isDemo: boolean;
  };

  const maps: RichMap[] = rows.flatMap((r): RichMap[] => {
    const base = {
      relation: r.relation as OverlapMap["relation"],
      reviewed: r.reviewStatus === "reviewed",
      mappingVersion: r.mappingVersion,
      rationale: r.rationale,
      sourceLocator: r.sourceLocator,
      targetLocator: r.targetLocator,
      reviewedBy: r.reviewedBy,
      reviewedAt: r.reviewedAt,
      isDemo: r.isDemo,
    };
    if (sourceLeaves.has(r.nodeA) && targetIds.has(r.nodeB)) return [{ ...base, sourceId: r.nodeA, targetId: r.nodeB }];
    if (sourceLeaves.has(r.nodeB) && targetIds.has(r.nodeA)) return [{ ...base, sourceId: r.nodeB, targetId: r.nodeA }];
    return [];
  });

  if (q.node_id && !theirs.some((n) => n.id === q.node_id)) {
    throw new HttpError(422, "invalid_scope", "That branch does not belong to the selected target paper.");
  }

  return {
    empty: false as const,
    exam,
    language,
    sourceExam,
    targetExam,
    otherExams,
    sourcePaper: sourcePaper ?? null,
    targetPaper: targetPaper ?? null,
    sourceVersion,
    targetVersion,
    theirs,
    sourceLeaves,
    tested,
    qByNode,
    maps,
    scopeNodeId: q.node_id || null,
  };
}

/** Compares the learner's main exam with a second one. Links can be read in either direction. */
export async function getOverlap(userId: string, input?: string | OverlapQuery | null): Promise<OverlapResponse> {
  const q: OverlapQuery = typeof input === "string" ? { target_exam_id: input } : (input ?? {});
  const ctx = await resolveComparison(userId, q);
  if (ctx.empty) {
    const sv = ctx.sourcePaper?.versions.find((v) => v.is_current) ?? ctx.sourcePaper?.versions[0] ?? null;
    return {
      data_kind: "synthetic_fixture",
      mapping_version: "fixture-v1",
      source: { id: ctx.exam.id, name: ctx.exam.name },
      target: null,
      exams: ctx.otherExams,
      selected: {
        source_exam_id: ctx.exam.id,
        source_paper_id: ctx.sourcePaper?.id ?? null,
        source_version_id: sv?.id ?? null,
        source_version_label: sv?.label ?? null,
        target_exam_id: null,
        target_paper_id: null,
        target_version_id: null,
        target_version_label: null,
        scope_node_id: null,
      },
      summary: EMPTY_SUMMARY,
      student_transfer: { shared_studied: 0, shared_assessed: 0, remaining_target_leaves: 0, has_unreviewed: false },
      branches: [],
    };
  }

  const { theirs, sourceLeaves, tested, qByNode, maps, language, scopeNodeId } = ctx;
  const placed = theirs.map((n) => ({ id: n.id, parent_id: n.parent_id, node: n.node }));

  const allBranches = theirs.flatMap((branch) => {
    const leaves = theirs.filter((n) => n.isLeaf && n.parent_id === branch.id);
    if (!leaves.length) return [];
    const plain = leaves.map((l) => ({ id: l.id, reviewed: l.placement.reviewStatus === "reviewed" }));
    const counts = summarizeOverlap(plain, maps);
    return [{
      id: branch.id,
      title: localTitle(branch.node, language).title,
      shared_percent: counts.overlap_percent,
      counts,
      topics: leaves.map((l, i) => {
        const fromIds = [...new Set(maps.filter((m) => m.targetId === l.id).map((m) => m.sourceId))];
        const from = fromIds.map((id) => sourceLeaves.get(id)!);
        const group = classify(plain[i], maps);
        const studied = l.done || (group === "shared" && from.some((s) => s.done));
        const assessed = tested.has(l.id) || (group === "shared" && from.some((s) => tested.has(s.id)));
        const qIds = new Set<string>(qByNode.get(l.id) ?? []);
        for (const sid of fromIds) for (const qid of qByNode.get(sid) ?? []) qIds.add(qid);
        const title = localTitle(l.node, language).title;
        const aliases = Array.isArray(l.node.aliases) ? (l.node.aliases as string[]) : [];
        return {
          node_id: l.id,
          title,
          breadcrumbs: ancestors(placed, l.id).map((a) => localTitle(a.node, language).title),
          search_terms: [title, l.node.titleEn, ...aliases].filter(Boolean),
          group,
          matches: from.map((s) => ({ node_id: s.id, title: localTitle(s.node, language).title })),
          evidence: studied ? ("studied" as const) : assessed ? ("tested" as const) : ("unknown" as const),
          studied,
          assessed,
          verified_questions: qIds.size,
        };
      }),
    }];
  });

  const scopedBranches = scopeNodeId
    ? allBranches.filter((b) => b.id === scopeNodeId || b.topics.some((t) => t.node_id === scopeNodeId))
    : allBranches;
  const scopedLeaves = scopedBranches.flatMap((b) =>
    b.topics.map((t) => {
      const raw = theirs.find((n) => n.id === t.node_id)!;
      return { id: t.node_id, reviewed: raw.placement.reviewStatus === "reviewed", topic: t };
    }),
  );
  const summary = summarizeOverlap(scopedLeaves, maps);

  const uniqueTopics = [...new Map(scopedLeaves.map((l) => [l.id, l.topic])).values()];
  const sharedTopics = uniqueTopics.filter((t) => t.group === "shared");
  const shared_studied = sharedTopics.filter((t) => t.studied).length;
  const shared_assessed = sharedTopics.filter((t) => t.assessed).length;
  const remaining_target_leaves = uniqueTopics.filter(
    (t) => t.group === "target_only" || t.group === "adaptation" || (t.group === "shared" && !t.studied),
  ).length;

  return {
    data_kind: "synthetic_fixture",
    mapping_version: "fixture-v1",
    source: { id: ctx.exam.id, name: ctx.exam.name },
    target: { id: ctx.targetExam.id, name: ctx.targetExam.name },
    exams: ctx.otherExams,
    selected: {
      source_exam_id: ctx.exam.id,
      source_paper_id: ctx.sourcePaper?.id ?? null,
      source_version_id: ctx.sourceVersion?.id ?? null,
      source_version_label: ctx.sourceVersion?.label ?? null,
      target_exam_id: ctx.targetExam.id,
      target_paper_id: ctx.targetPaper?.id ?? null,
      target_version_id: ctx.targetVersion?.id ?? null,
      target_version_label: ctx.targetVersion?.label ?? null,
      scope_node_id: scopeNodeId,
    },
    summary,
    student_transfer: {
      shared_studied,
      shared_assessed,
      remaining_target_leaves,
      has_unreviewed: summary.unreviewed > 0,
    },
    branches: allBranches,
  };
}

/** Returns versioned evidence records and verified matching questions for one target leaf. */
export async function getOverlapEvidence(userId: string, nodeId: string, q: OverlapQuery = {}): Promise<OverlapEvidenceResponse> {
  if (!nodeId) throw new HttpError(422, "missing_node", "Choose a topic to inspect.");
  const ctx = await resolveComparison(userId, q);
  if (ctx.empty) throw new HttpError(422, "no_target", "Choose a second exam first.");

  const leaf = ctx.theirs.find((n) => n.id === nodeId && n.isLeaf);
  if (!leaf) throw notFound("That topic");

  const mine = ctx.maps.filter((m) => m.targetId === leaf.id);
  const reviewed = leaf.placement.reviewStatus === "reviewed";
  const group = classify({ id: leaf.id, reviewed }, ctx.maps);

  const sourceNodeIds = [...new Set(mine.map((m) => m.sourceId))];
  const allNodeIds = [leaf.id, ...sourceNodeIds];

  const verifiedQuestions = await db.question.findMany({
    where: {
      keyStatus: "verified",
      reserved: false,
      nodes: { some: { nodeId: { in: allNodeIds } } },
    },
    orderBy: { sortOrder: "asc" },
    take: 10,
    select: { id: true, stem: true, sourceLabel: true, sourceRef: true, keyStatus: true, origin: true },
  });

  return {
    data_kind: "synthetic_fixture",
    node_id: leaf.id,
    title: localTitle(leaf.node, ctx.language).title,
    group,
    review_status: reviewed && mine.every((m) => m.reviewed) ? "reviewed" : "unreviewed",
    mapping_version: mine[0]?.mappingVersion ?? "fixture-v1",
    source_version: ctx.sourceVersion?.label ?? null,
    target_version: ctx.targetVersion?.label ?? null,
    is_demo: mine.length ? mine.every((m) => m.isDemo) : true,
    records: mine.map((m) => ({
      source_node_id: m.sourceId,
      source_title: localTitle(ctx.sourceLeaves.get(m.sourceId)!.node, ctx.language).title,
      relation: m.relation,
      review_status: m.reviewed ? "reviewed" : "unreviewed",
      rationale: m.rationale,
      source_locator: m.sourceLocator,
      target_locator: m.targetLocator,
      reviewed_by: m.reviewedBy,
      reviewed_at: m.reviewedAt ? m.reviewedAt.toISOString() : null,
      is_demo: m.isDemo,
    })),
    questions: verifiedQuestions.map((x) => ({
      id: x.id,
      stem: x.stem,
      source_label: x.sourceLabel,
      source_ref: x.sourceRef,
      key_status: x.keyStatus,
      origin: x.origin,
    })),
    practice_node_ids: sourceNodeIds.length ? sourceNodeIds : [leaf.id],
  };
}

/** Returns remaining target requirements for the signed-in student. */
export async function getOverlapGaps(userId: string, q: OverlapQuery = {}): Promise<OverlapGapsResponse> {
  const overlap = await getOverlap(userId, q);
  if (!overlap.target) return { data_kind: "synthetic_fixture", remaining_count: 0, has_unreviewed: false, items: [] };

  const pendingTasks = await db.task.findMany({
    where: { userId, status: "pending" },
    select: { nodeId: true },
  });
  const planned = new Set(pendingTasks.map((t) => t.nodeId));

  const scope = overlap.selected.scope_node_id;
  const branches = scope
    ? overlap.branches.filter((b) => b.id === scope || b.topics.some((t) => t.node_id === scope))
    : overlap.branches;

  const nodeIds = branches.flatMap((b) => b.topics.map((t) => t.node_id));
  const nodeMinutes = new Map(
    (await db.syllabusNode.findMany({ where: { id: { in: nodeIds } }, select: { id: true, minutes: true } })).map((n) => [n.id, n.minutes]),
  );

  const items: OverlapGapsResponse["items"] = [];
  for (const b of branches) {
    for (const t of b.topics) {
      if (t.group === "shared" && t.studied) continue;
      const action_kind =
        t.group === "shared"
          ? "learn"
          : t.group === "adaptation"
            ? "adapt"
            : t.group === "target_only"
              ? "target_only"
              : "review_pending";
      items.push({
        node_id: t.node_id,
        title: t.title,
        branch_title: b.title,
        group: t.group,
        minutes: nodeMinutes.get(t.node_id) ?? 25,
        action_kind,
        already_planned: planned.has(t.node_id),
      });
    }
  }

  return {
    data_kind: "synthetic_fixture",
    remaining_count: items.filter((i) => i.group !== "unreviewed").length,
    has_unreviewed: items.some((i) => i.group === "unreviewed"),
    items,
  };
}

/**
 * Preview adding selected gap topics to Today (M02/M05) without changing the primary exam goal
 * or overwriting the starter task. Writes only when `confirm: true`.
 */
export async function previewOverlapPlan(
  userId: string,
  input: z.infer<typeof planPreviewSchema>,
): Promise<OverlapPlanPreviewResponse> {
  const { examId, language } = await requireSettings(userId);
  const uniqueIds = [...new Set(input.node_ids)];
  const nodes = await db.syllabusNode.findMany({
    where: { id: { in: uniqueIds } },
    select: { id: true, titleEn: true, titleTe: true, titleHi: true, minutes: true },
  });
  if (nodes.length !== uniqueIds.length) throw notFound("One or more chosen topics");

  const pending = new Set(
    (await db.task.findMany({ where: { userId, status: "pending", nodeId: { in: uniqueIds } }, select: { nodeId: true } })).map((t) => t.nodeId),
  );

  const items = nodes.map((n) => ({
    node_id: n.id,
    title: localTitle(n, language).title,
    minutes: n.minutes,
    already_planned: pending.has(n.id),
  }));
  const toAdd = items.filter((i) => !i.already_planned);
  const total_minutes = toAdd.reduce((sum, i) => sum + i.minutes, 0);

  if (!input.confirm) {
    return {
      confirmed: false,
      primary_plan_unchanged: true,
      total_minutes,
      added: 0,
      skipped: items.length - toAdd.length,
      items,
    };
  }

  for (const item of toAdd) {
    await db.task.create({
      data: {
        userId,
        examId,
        nodeId: item.node_id,
        activity: "study",
        source: "planned",
        sourceRef: `overlap:${item.node_id}:${Date.now()}`,
        minutes: item.minutes,
        reason: "Added from exam comparison without changing your primary goal.",
        edited: true,
      },
    });
  }

  return {
    confirmed: true,
    primary_plan_unchanged: true,
    total_minutes,
    added: toAdd.length,
    skipped: items.length - toAdd.length,
    items,
  };
}
