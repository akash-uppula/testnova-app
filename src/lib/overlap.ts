/** Rules for comparing two exams (M04). */
export type OverlapGroup = "shared" | "adaptation" | "target_only" | "unreviewed";
export type OverlapLeaf = { id: string; reviewed: boolean };
export type OverlapMap = { sourceId: string; targetId: string; relation: "shared" | "adaptation"; reviewed: boolean };

export function classify(leaf: OverlapLeaf, maps: OverlapMap[]): OverlapGroup {
  const mine = maps.filter((m) => m.targetId === leaf.id);
  if (!leaf.reviewed || mine.some((m) => !m.reviewed)) return "unreviewed";
  if (mine.some((m) => m.relation === "shared")) return "shared";
  return mine.length ? "adaptation" : "target_only";
}

/** Distinct shared leaves over all leaves. Null until every leaf in the branch is reviewed. */
export function sharedPercent(leaves: OverlapLeaf[], maps: OverlapMap[]): number | null {
  const unique = [...new Map(leaves.map((l) => [l.id, l])).values()];
  const groups = unique.map((l) => classify(l, maps));
  if (!groups.length || groups.includes("unreviewed")) return null;
  return Math.round((groups.filter((g) => g === "shared").length / groups.length) * 100);
}
