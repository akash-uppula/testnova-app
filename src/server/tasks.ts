import type { Prisma, SyllabusNode, Task } from "@prisma/client";
import { z } from "zod";
import { tr, trReason } from "@/lib/i18n";
import { mergeAndPrioritise } from "@/lib/plan";
import { startOfDay } from "@/lib/revision";
import type { HomeResponse, Language, TaskItem } from "@/lib/types";
import { db } from "./db";
import { HttpError, notFound } from "./errors";
import { checkSnooze, revisionForHome } from "./revision";
import { currentNodes, localTitle, requireSettings } from "./syllabus";
import { closeExpired, testTitle } from "./tests";

export const taskSchema = z.object({
  node_id: z.string().min(1, "Choose a topic."),
  minutes: z.number().int().min(5, "Use at least 5 minutes.").max(240, "Use at most 240 minutes."),
});
export const snoozeSchema = z.object({ until: z.iso.datetime().nullable() });

export function toTaskItem(task: Task & { node: SyllabusNode }, lang: Language): TaskItem {
  return {
    key: `${task.source}:${task.id}`,
    id: task.id,
    source: task.source,
    activity: task.activity as "study" | "revision",
    title: localTitle(task.node, lang).title,
    node_id: task.nodeId,
    minutes: task.minutes,
    reason: trReason(lang, task.reason),
    due_at: task.dueAt?.toISOString() ?? null,
    snoozed_until: task.snoozedUntil?.toISOString() ?? null,
    created_at: task.createdAt.toISOString(),
    destination: `/topics/${encodeURIComponent(task.nodeId)}?from=/today`,
    is_fixture: false,
    editable: task.activity === "study",
  };
}

export async function getHome(userId: string, now = new Date()): Promise<HomeResponse> {
  const settings = await requireSettings(userId);
  const { examId, language } = settings;
  await closeExpired(userId, now);
  const [tasks, openAttempts, submitted, finished, revision] = await Promise.all([
    db.task.findMany({ where: { userId, examId, status: "pending" }, include: { node: true } }),
    db.attempt.findMany({ where: { userId, examId, status: "in_progress" }, include: { items: true } }),
    db.attempt.count({ where: { userId, examId, status: "submitted", kind: "diagnostic" } }),
    db.task.aggregate({ where: { userId, examId, status: "done", completedAt: { gte: startOfDay(now) } }, _sum: { minutes: true } }),
    revisionForHome(userId, examId, language, now),
  ]);

  const attempts = openAttempts.map((a): TaskItem => {
    const left = a.items.filter((i) => i.chosen === null).length;
    const minutes = a.deadlineAt ? Math.ceil((a.deadlineAt.getTime() - now.getTime()) / 60_000) : left;
    return {
      key: `attempt:${a.id}`, id: a.id, source: "attempt", activity: "attempt", title: testTitle(a.kind, language),
      node_id: null, minutes: Math.max(1, minutes), due_at: null, snoozed_until: null, created_at: a.createdAt.toISOString(),
      reason: a.deadlineAt
        ? tr(language, "The timer is running. {m} min left.", { m: Math.max(1, minutes) })
        : left
          ? tr(language, "{a} of {b} answers are saved. Pick up where you stopped.", { a: a.items.length - left, b: a.items.length })
          : tr(language, "All answers are saved. Submit to see your result."),
      destination: `/${a.kind === "diagnostic" ? "diagnostic" : "tests"}/${a.id}?from=/today`, is_fixture: false, editable: false,
    };
  });

  const isSnoozed = (t: Task) => !!t.snoozedUntil && t.snoozedUntil > now;
  const items = mergeAndPrioritise([...attempts, ...revision.open, ...tasks.filter((t) => !isSnoozed(t)).map((t) => toTaskItem(t, language))], now);
  return {
    generated_at: now.toISOString(),
    exam: { id: settings.exam.id, name: settings.exam.name },
    daily_goal_minutes: Math.round(settings.dailyGoalHours * 60),
    planned_minutes: items.reduce((sum, i) => sum + i.minutes, 0),
    done_minutes: finished._sum.minutes ?? 0,
    language,
    items,
    snoozed: [...revision.snoozed, ...tasks.filter(isSnoozed).map((t) => toTaskItem(t, language))],
    practice: openAttempts.some((a) => a.kind === "diagnostic") || submitted ? null : {
      title: tr(language, "Starting quiz"),
      description: tr(language, "Five short questions to see what you already know. No time limit."),
    },
  };
}

async function requireLeaf(userId: string, examId: string, nodeId: string) {
  const node = (await currentNodes(examId, userId)).find((n) => n.id === nodeId && n.isLeaf);
  if (!node) throw new HttpError(422, "bad_topic", "Choose a topic from your exam's current syllabus.");
}

export async function addTask(userId: string, input: z.infer<typeof taskSchema>) {
  const { examId, language } = await requireSettings(userId);
  await requireLeaf(userId, examId, input.node_id);
  const fields = {
    minutes: input.minutes, status: "pending", completedAt: null, snoozedUntil: null, reason: "You picked this topic.",
  };
  const task = await db.task.upsert({
    where: { userId_source_sourceRef: { userId, source: "planned", sourceRef: input.node_id } },
    create: { userId, examId, nodeId: input.node_id, activity: "study", source: "planned", sourceRef: input.node_id, ...fields },
    // The topic is reset too, in case this task was edited to another one earlier.
    update: { ...fields, nodeId: input.node_id, edited: false },
    include: { node: true },
  });
  return toTaskItem(task, language);
}

async function ownPendingTask(userId: string, id: string) {
  const task = await db.task.findFirst({ where: { id, userId } });
  if (!task) throw notFound("That task");
  return task;
}

export async function editTask(userId: string, id: string, input: z.infer<typeof taskSchema>) {
  const { language } = await requireSettings(userId);
  const task = await ownPendingTask(userId, id);
  if (task.status !== "pending" || task.activity !== "study") {
    throw new HttpError(409, "not_editable", "This task can no longer be edited.");
  }
  await requireLeaf(userId, task.examId, input.node_id);
  const updated = await db.task.update({
    where: { id },
    data: { nodeId: input.node_id, minutes: input.minutes, edited: true, reason: "You chose this as your next task." },
    include: { node: true },
  });
  return toTaskItem(updated, language);
}

/** Safe to repeat. Only the first call changes anything. */
export async function completeTask(userId: string, id: string) {
  await ownPendingTask(userId, id);
  const { count } = await db.task.updateMany({
    where: { id, userId, status: "pending" },
    data: { status: "done", completedAt: new Date() },
  });
  return { completed_now: count === 1 };
}

export async function snoozeTask(userId: string, id: string, until: string | null, now = new Date()) {
  const task = await ownPendingTask(userId, id);
  if (task.status !== "pending") throw new HttpError(409, "not_pending", "This task is already finished.");
  const date = checkSnooze(until, now);
  await db.task.update({ where: { id }, data: { snoozedUntil: date } });
  return { snoozed_until: until };
}

/** Every learner gets a first activity, whether or not they take the quiz. */
export async function ensureStarterTask(
  tx: Prisma.TransactionClient,
  userId: string,
  examId: string,
  nodeId: string,
  minutes: number,
  reason = "A good first topic for your exam. You can change it.",
) {
  await tx.task.upsert({
    where: { userId_source_sourceRef: { userId, source: "starter", sourceRef: examId } },
    create: {
      userId, examId, nodeId, activity: "study", source: "starter", sourceRef: examId, minutes, reason,
    },
    update: {},
  });
  // A new level moves the starter along, unless the learner edited or finished it.
  await tx.task.updateMany({
    where: { userId, source: "starter", sourceRef: examId, status: "pending", edited: false },
    data: { nodeId, minutes, reason },
  });
}
