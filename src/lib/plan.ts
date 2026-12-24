import type { TaskItem } from "./types";

/** Resumable attempts, then due work, then planned study, then work due later. */
function rank(item: TaskItem, now: Date) {
  if (item.activity === "attempt") return 0;
  if (item.due_at) return new Date(item.due_at) <= now ? 1 : 3;
  return 2;
}

/** Merges references by source and ID, then orders them. */
export function mergeAndPrioritise(items: TaskItem[], now: Date): TaskItem[] {
  const unique = [...new Map(items.map((i) => [i.key, i])).values()];
  return unique.sort(
    (a, b) =>
      rank(a, now) - rank(b, now) ||
      (a.due_at ?? "").localeCompare(b.due_at ?? "") ||
      a.created_at.localeCompare(b.created_at),
  );
}

export type FittedPlan = {
  included: { item: TaskItem; minutes: number; partial: boolean }[];
  deferred: TaskItem[];
};

/** Fits work to a short session. If even the first item is too long, offer part of it. */
export function fitPlan(items: TaskItem[], available: number): FittedPlan {
  const plan: FittedPlan = { included: [], deferred: [] };
  let left = available;
  for (const [index, item] of items.entries()) {
    if (item.minutes <= left) {
      plan.included.push({ item, minutes: item.minutes, partial: false });
      left -= item.minutes;
    } else if (index === 0) {
      plan.included.push({ item, minutes: left, partial: true });
      left = 0;
    } else {
      plan.deferred.push(item);
    }
  }
  return plan;
}
