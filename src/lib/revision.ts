/** Spaced revision rules for M11. Days until the next recall after each success in a row. */
export const INTERVALS = [1, 3, 7, 21];
export const DAILY_REVISION_LIMIT = 10;

/** Both exams are Indian, so a study day ends at midnight in India. India has no daylight saving. */
const IST_OFFSET = 330 * 60_000;
const DAY = 86_400_000;

export function startOfDay(at: Date) {
  return new Date(Math.floor((at.getTime() + IST_OFFSET) / DAY) * DAY - IST_OFFSET);
}

export const daysFrom = (at: Date, days: number) => new Date(startOfDay(at).getTime() + days * DAY);

/** A success moves one step along. A miss goes back to the next day. */
export function nextReview(streak: number, remembered: boolean, now: Date) {
  if (!remembered) return { streak: 0, dueAt: daysFrom(now, 1) };
  return { streak: streak + 1, dueAt: daysFrom(now, INTERVALS[Math.min(streak, INTERVALS.length - 1)]) };
}

export function bucket(dueAt: Date, now: Date): "overdue" | "today" | "upcoming" {
  if (dueAt < startOfDay(now)) return "overdue";
  return dueAt < daysFrom(now, 1) ? "today" : "upcoming";
}
