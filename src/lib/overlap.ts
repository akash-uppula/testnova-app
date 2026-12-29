/** Deterministic rules for comparing two exams (M04). */
export type OverlapGroup = "shared" | "adaptation" | "target_only" | "unreviewed";
export type OverlapLeaf = { id: string; reviewed: boolean };
export type OverlapMap = { sourceId: string; targetId: string; relation: "shared" | "adaptation"; reviewed: boolean };

export type OverlapSummary = {
  target_leaves: number;
  reviewed_leaves: number;
  shared: number;
  needs_adaptation: number;
  target_only: number;
  unreviewed: number;
  review_complete: boolean;
  /** Distinct shared target leaves / all distinct target leaves * 100, or null until fully reviewed. */
  overlap_percent: number | null;
};

export function classify(leaf: OverlapLeaf, maps: OverlapMap[]): OverlapGroup {
  const mine = maps.filter((m) => m.targetId === leaf.id);
  if (!leaf.reviewed || mine.some((m) => !m.reviewed)) return "unreviewed";
  if (mine.some((m) => m.relation === "shared")) return "shared";
  return mine.length ? "adaptation" : "target_only";
}

/** Single deterministic summary over distinct target leaves. Duplicate links never double-count. */
export function summarizeOverlap(leaves: OverlapLeaf[], maps: OverlapMap[]): OverlapSummary {
  const unique = [...new Map(leaves.map((l) => [l.id, l])).values()];
  let shared = 0, needs_adaptation = 0, target_only = 0, unreviewed = 0;
  for (const leaf of unique) {
    const group = classify(leaf, maps);
    if (group === "shared") shared++;
    else if (group === "adaptation") needs_adaptation++;
    else if (group === "target_only") target_only++;
    else unreviewed++;
  }
  const target_leaves = unique.length;
  const reviewed_leaves = target_leaves - unreviewed;
  const review_complete = target_leaves > 0 && unreviewed === 0;
  return {
    target_leaves,
    reviewed_leaves,
    shared,
    needs_adaptation,
    target_only,
    unreviewed,
    review_complete,
    overlap_percent: review_complete ? Math.round((shared / target_leaves) * 100) : null,
  };
}

/** Distinct shared leaves over all leaves. Null until every leaf in the branch is reviewed. */
export function sharedPercent(leaves: OverlapLeaf[], maps: OverlapMap[]): number | null {
  return summarizeOverlap(leaves, maps).overlap_percent;
}
