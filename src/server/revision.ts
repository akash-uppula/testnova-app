import { Prisma, type RevisionItem, type SyllabusNode } from "@prisma/client";
import { z } from "zod";
import { tr } from "@/lib/i18n";
import { bucket, DAILY_REVISION_LIMIT, daysFrom, nextReview, startOfDay } from "@/lib/revision";
import type { Language, RevisionResponse, TaskItem } from "@/lib/types";
import { db } from "./db";
import { HttpError, notFound } from "./errors";
import { currentNodes, localSummary, localTitle, requireSettings } from "./syllabus";

export const reviewSchema = z.object({
  item_id: z.string().min(1),
  /** Made by the browser once per answer, so a retry is recognised. */
  event_id: z.uuid(),
  remembered: z.boolean(),
});

const MINUTES = 5;

/** One item per learner and topic. A miss brings an existing item back to tomorrow. */
export async function scheduleRevision(tx: Prisma.TransactionClient, userId: string, nodeId: string, missed: boolean, now = new Date()) {
  const dueAt = daysFrom(now, 1);
  await tx.revisionItem.upsert({
    where: { userId_nodeId: { userId, nodeId } },
    create: { userId, nodeId, dueAt },
    update: missed ? { dueAt, streak: 0, snoozedUntil: null } : {},
  });
}

/** Reviews left today, after the daily limit. */
async function remainingToday(userId: string, now: Date) {
  const done = await db.revisionEvent.count({ where: { userId, createdAt: { gte: startOfDay(now) } } });
  return Math.max(0, DAILY_REVISION_LIMIT - done);
}

async function itemsForExam(userId: string, examId: string) {
  const ids = (await currentNodes(examId, userId)).filter((n) => n.isLeaf).map((n) => n.id);
  return db.revisionItem.findMany({ where: { userId, nodeId: { in: ids } }, include: { node: true }, orderBy: [{ dueAt: "asc" }, { id: "asc" }] });
}

export function toRevisionTask(item: RevisionItem & { node: SyllabusNode }, lang: Language, now: Date): TaskItem {
  const late = bucket(item.dueAt, now) === "overdue";
  return {
    key: `revision:${item.id}`, id: item.id, source: "revision", activity: "revision",
    title: localTitle(item.node, lang).title, node_id: item.nodeId, minutes: MINUTES,
    reason: tr(lang, late ? "This revision is overdue." : "This revision is due today."),
    due_at: item.dueAt.toISOString(), snoozed_until: item.snoozedUntil?.toISOString() ?? null, created_at: item.createdAt.toISOString(),
    destination: `/revision?item=${item.id}`, is_fixture: item.isDemo, editable: false,
  };
}

export async function revisionForHome(userId: string, examId: string, lang: Language, now: Date) {
  const due = (await itemsForExam(userId, examId)).filter((i) => bucket(i.dueAt, now) !== "upcoming");
  const snoozed = due.filter((i) => i.snoozedUntil && i.snoozedUntil > now);
  const open = due.filter((i) => !snoozed.includes(i)).slice(0, await remainingToday(userId, now));
  return { open: open.map((i) => toRevisionTask(i, lang, now)), snoozed: snoozed.map((i) => toRevisionTask(i, lang, now)) };
}

export async function getRevision(userId: string, now = new Date()): Promise<RevisionResponse> {
  const { examId, language } = await requireSettings(userId);
  const [items, left] = await Promise.all([itemsForExam(userId, examId), remainingToday(userId, now)]);
  const dto = (i: (typeof items)[number]) => ({
    id: i.id, node_id: i.nodeId, title: localTitle(i.node, language).title, summary: localSummary(i.node, language).summary,
    due_at: i.dueAt.toISOString(), streak: i.streak, is_demo: i.isDemo, snoozed_until: i.snoozedUntil?.toISOString() ?? null,
  });
  const group = (name: ReturnType<typeof bucket>) =>
    items.filter((i) => bucket(i.dueAt, now) === name && !(i.snoozedUntil && i.snoozedUntil > now)).map(dto);
  return {
    overdue: group("overdue"), today: group("today"), upcoming: group("upcoming"),
    snoozed: items.filter((i) => i.snoozedUntil && i.snoozedUntil > now).map(dto),
    left_today: left, daily_limit: DAILY_REVISION_LIMIT,
  };
}

export async function reviewItem(userId: string, input: z.infer<typeof reviewSchema>, now = new Date()) {
  const item = await db.revisionItem.findFirst({ where: { id: input.item_id, userId } });
  if (!item) throw notFound("That revision");
  const state = (i: RevisionItem) => ({ due_at: i.dueAt.toISOString(), streak: i.streak });
  if (await db.revisionEvent.findUnique({ where: { userId_eventId: { userId, eventId: input.event_id } } })) return state(item);
  if (bucket(item.dueAt, now) === "upcoming") throw new HttpError(409, "not_due", "This revision is not due yet.");
  try {
    return await db.$transaction(async (tx) => {
      const next = nextReview(item.streak, input.remembered, now);
      // Matching on the old due date means two tabs cannot both advance the same item.
      const { count } = await tx.revisionItem.updateMany({
        where: { id: item.id, dueAt: item.dueAt, streak: item.streak },
        data: { ...next, snoozedUntil: null },
      });
      if (!count) throw new HttpError(409, "not_due", "This revision is not due yet.");
      await tx.revisionEvent.create({ data: { userId, itemId: item.id, eventId: input.event_id, remembered: input.remembered, createdAt: now } });
      return { due_at: next.dueAt.toISOString(), streak: next.streak };
    });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      return state(await db.revisionItem.findUniqueOrThrow({ where: { id: item.id } }));
    }
    throw e;
  }
}

export async function snoozeRevision(userId: string, id: string, until: string | null, now = new Date()) {
  const date = checkSnooze(until, now);
  const { count } = await db.revisionItem.updateMany({ where: { id, userId }, data: { snoozedUntil: date } });
  if (!count) throw notFound("That revision");
  return { snoozed_until: until };
}

export function checkSnooze(until: string | null, now: Date) {
  const date = until ? new Date(until) : null;
  if (date && (date <= now || date.getTime() - now.getTime() > 30 * 86_400_000)) {
    throw new HttpError(422, "bad_snooze", "Choose a time within the next 30 days.");
  }
  return date;
}
