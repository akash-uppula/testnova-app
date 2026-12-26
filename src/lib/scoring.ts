/** The only place attempts are scored. */
export type ScorableItem = { nodeId: string; chosen: number | null; correctIndex: number };
export type Tally = { correct: number; wrong: number; blank: number; total: number };

export function tally(items: ScorableItem[]): Tally {
  const t: Tally = { correct: 0, wrong: 0, blank: 0, total: items.length };
  for (const i of items) {
    if (i.chosen === null) t.blank++;
    else if (i.chosen === i.correctIndex) t.correct++;
    else t.wrong++;
  }
  return t;
}

export function tallyByNode(items: ScorableItem[]): (Tally & { nodeId: string })[] {
  const groups = new Map<string, ScorableItem[]>();
  for (const i of items) groups.set(i.nodeId, [...(groups.get(i.nodeId) ?? []), i]);
  return [...groups].map(([nodeId, group]) => ({ nodeId, ...tally(group) }));
}

/** Blank answers score zero. */
export const marksFor = (t: Tally, rule: { right: number; wrong: number }) => t.correct * rule.right - t.wrong * rule.wrong;
