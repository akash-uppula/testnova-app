import { classify, sharedPercent, type OverlapMap } from "@/lib/overlap";
import type { OverlapResponse } from "@/lib/types";
import { db } from "./db";
import { HttpError, notFound } from "./errors";
import { currentNodes, localTitle, requireSettings } from "./syllabus";

/** Compares the learner's main exam with a second one. Links can be read in either direction. */
export async function getOverlap(userId: string, targetExamId?: string | null): Promise<OverlapResponse> {
  const { examId, exam, secondaryExamId, language } = await requireSettings(userId);
  const exams = await db.exam.findMany({ where: { id: { not: examId } }, orderBy: { sortOrder: "asc" }, select: { id: true, name: true } });
  const wanted = targetExamId || secondaryExamId;
  if (!wanted) return { source: { id: exam.id, name: exam.name }, target: null, exams, branches: [] };
  if (wanted === examId) throw new HttpError(422, "same_exam", "Choose an exam that is different from your main exam.");
  const target = exams.find((e) => e.id === wanted);
  if (!target) throw notFound("That exam");

  const [mine, theirs, rows, answers] = await Promise.all([
    currentNodes(examId, userId),
    currentNodes(target.id, userId),
    db.examMapping.findMany(),
    db.attemptItem.groupBy({ by: ["nodeId"], where: { attempt: { userId, status: "submitted" } }, _count: true }),
  ]);
  const source = new Map(mine.filter((n) => n.isLeaf).map((n) => [n.id, n]));
  const targetIds = new Set(theirs.filter((n) => n.isLeaf).map((n) => n.id));
  const tested = new Set(answers.map((a) => a.nodeId));

  const maps = rows.flatMap((r): OverlapMap[] => {
    const base = { relation: r.relation as OverlapMap["relation"], reviewed: r.reviewStatus === "reviewed" };
    if (source.has(r.nodeA) && targetIds.has(r.nodeB)) return [{ ...base, sourceId: r.nodeA, targetId: r.nodeB }];
    if (source.has(r.nodeB) && targetIds.has(r.nodeA)) return [{ ...base, sourceId: r.nodeB, targetId: r.nodeA }];
    return [];
  });

  const branches = theirs.flatMap((branch) => {
    const leaves = theirs.filter((n) => n.isLeaf && n.parent_id === branch.id);
    if (!leaves.length) return [];
    const plain = leaves.map((l) => ({ id: l.id, reviewed: l.placement.reviewStatus === "reviewed" }));
    return [{
      id: branch.id, title: localTitle(branch.node, language).title, shared_percent: sharedPercent(plain, maps),
      topics: leaves.map((l, i) => {
        const from = [...new Set(maps.filter((m) => m.targetId === l.id).map((m) => m.sourceId))].map((id) => source.get(id)!);
        // Studying or answering is evidence. Anything else stays unknown.
        const studied = l.done || from.some((s) => s.done);
        const answered = tested.has(l.id) || from.some((s) => tested.has(s.id));
        return {
          node_id: l.id, title: localTitle(l.node, language).title, group: classify(plain[i], maps),
          matches: from.map((s) => ({ node_id: s.id, title: localTitle(s.node, language).title })),
          evidence: studied ? ("studied" as const) : answered ? ("tested" as const) : ("unknown" as const),
        };
      }),
    }];
  });
  return { source: { id: exam.id, name: exam.name }, target, exams, branches };
}
