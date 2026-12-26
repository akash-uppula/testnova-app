import { z } from "zod";
import type { Language, Level, SettingsResponse } from "@/lib/types";
import { db } from "./db";
import { HttpError } from "./errors";
import { currentNodes } from "./syllabus";
import { ensureStarterTask, toTaskItem } from "./tasks";

const fields = z.object({
  exam_id: z.string("Choose your main exam.").min(1, "Choose your main exam."),
  secondary_exam_id: z.string().min(1).nullable(),
  language: z.enum(["en", "te", "hi"], "Choose a language."),
  level: z.enum(["beginner", "some_preparation", "repeat_attempt"], "Choose where you are starting from."),
  daily_goal_hours: z.number("Enter your daily study time.").min(0.25, "Use at least 15 minutes a day.").max(16, "Use at most 16 hours a day."),
});
export const settingsSchema = fields.partial().extend({ diagnostic_skipped: z.literal(true).optional() }).strict();

export async function getSettings(userId: string): Promise<SettingsResponse> {
  const [s, exams] = await Promise.all([
    db.settings.findUnique({ where: { userId } }),
    db.exam.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, name: true } }),
  ]);
  if (!s) {
    return { onboarded: false, settings: null, diagnostic: { state: "not_started", attempt_id: null }, starter_task: null, exams };
  }
  const [attempt, starter] = await Promise.all([
    // An open quiz sorts before finished ones.
    db.attempt.findFirst({
      where: { userId, examId: s.examId, kind: "diagnostic" },
      orderBy: [{ status: "asc" }, { createdAt: "desc" }],
    }),
    db.task.findFirst({
      where: { userId, examId: s.examId, source: "starter", status: "pending" },
      include: { node: true },
    }),
  ]);
  return {
    onboarded: true,
    settings: {
      exam_id: s.examId, secondary_exam_id: s.secondaryExamId, language: s.language as Language,
      level: s.level as Level, daily_goal_hours: s.dailyGoalHours,
    },
    diagnostic: {
      state: attempt ? (attempt.status as "in_progress" | "submitted") : s.diagnosticSkippedAt ? "skipped" : "not_started",
      attempt_id: attempt?.id ?? null,
    },
    starter_task: starter ? toTaskItem(starter, s.language as Language) : null,
    exams,
  };
}

export async function saveSettings(userId: string, patch: z.infer<typeof settingsSchema>) {
  const current = await db.settings.findUnique({ where: { userId } });
  // The first save must be complete. Later saves may change one field.
  const next = fields.parse({
    exam_id: current?.examId,
    secondary_exam_id: current?.secondaryExamId ?? null,
    language: current?.language,
    level: current?.level,
    daily_goal_hours: current?.dailyGoalHours,
    ...Object.fromEntries(Object.entries(patch).filter(([k, v]) => k !== "diagnostic_skipped" && v !== undefined)),
  });
  if (next.secondary_exam_id === next.exam_id) {
    throw new HttpError(422, "same_exam", "Choose a second exam that is different from your main exam.");
  }
  const ids = [next.exam_id, ...(next.secondary_exam_id ? [next.secondary_exam_id] : [])];
  if ((await db.exam.count({ where: { id: { in: ids } } })) !== ids.length) {
    throw new HttpError(422, "bad_exam", "That exam is not available.");
  }

  // Pick starter topic based on learner level, falling back to Article 19 or first reviewed topic.
  const leaves = (await currentNodes(next.exam_id, userId)).filter((n) => n.isLeaf && n.placement.reviewStatus === "reviewed");
  const suffixByLevel: Record<Level, string[]> = {
    beginner: [".art19", ".art14"],
    some_preparation: [".art21", ".art19"],
    repeat_attempt: [".art32", ".art19"],
  };
  const reasonByLevel: Record<Level, string> = {
    beginner: "A foundational first topic for your exam. You can change it.",
    some_preparation: "A core applied topic suited to learners with some preparation. You can change it.",
    repeat_attempt: "A high-yield topic often tested in repeat attempts. You can change it.",
  };
  const first =
    suffixByLevel[next.level].map((s) => leaves.find((n) => n.id.endsWith(s))).find(Boolean) ??
    leaves[0];

  const data = {
    examId: next.exam_id, secondaryExamId: next.secondary_exam_id, language: next.language, level: next.level,
    dailyGoalHours: next.daily_goal_hours, ...(patch.diagnostic_skipped ? { diagnosticSkippedAt: new Date() } : {}),
  };
  await db.$transaction(async (tx) => {
    await tx.settings.upsert({ where: { userId }, create: { userId, ...data }, update: data });
    if (first) {
      const minutes = Math.max(5, Math.min(first.node.minutes, Math.round(next.daily_goal_hours * 60)));
      await ensureStarterTask(tx, userId, next.exam_id, first.id, minutes, reasonByLevel[next.level]);
    }
  });
  return getSettings(userId);
}
