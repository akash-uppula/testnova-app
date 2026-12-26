import { Prisma, type Attempt, type Question } from "@prisma/client";
import { z } from "zod";
import { tr } from "@/lib/i18n";
import { marksFor, tally, tallyByNode } from "@/lib/scoring";
import type { Language, PreviewResponse, TestKind, TestOptions, TestResponse, TestResult } from "@/lib/types";
import { db } from "./db";
import { HttpError, notFound } from "./errors";
import { scheduleRevision } from "./revision";
import { currentNodes, localTitle, requireSettings } from "./syllabus";
import { toTaskItem } from "./tasks";

const DIAGNOSTIC_SIZE = 5;
/** A short mock with synthetic marking. It is labelled as such and does not copy either exam's rules. */
export const MOCK = { questions: 10, minutes: 12, right: 2, wrong: 0.5 };

const selection = z.object({
  node_ids: z.array(z.string().min(1)).min(1, "Choose at least one topic.").max(300),
  sources: z.array(z.string().min(1)).min(1, "Choose at least one question source."),
});
export const previewSchema = selection;
export const createSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("diagnostic") }),
  z.object({ kind: z.literal("mock") }),
  selection.extend({
    kind: z.literal("practice"),
    count: z.number().int().min(1, "Ask for at least 1 question.").max(50, "Ask for at most 50 questions."),
    minutes: z.number().int().min(1).max(180).nullable(),
    accept_fewer: z.boolean().optional(),
  }),
]);
export const answerSchema = z.object({
  question_id: z.string().min(1), chosen: z.number().int().min(0).nullable(), marked: z.boolean().optional(),
});

export const testTitle = (kind: string, lang: Language) =>
  tr(lang, kind === "mock" ? "Mock test" : kind === "practice" ? "Your own test" : "Starting quiz");

function localQuestion(q: Question, lang: Language) {
  const t = (q.translations as Record<string, { stem: string; options: string[]; explanation?: string } | undefined>)[lang];
  return {
    stem: t?.stem ?? q.stem,
    options: t?.options ?? (q.options as string[]),
    explanation: t?.explanation ?? q.explanation,
    fallback: lang !== "en" && !t,
  };
}

/** Verified questions this learner has never been asked, in any kind of test or exam. */
async function unseenPool(userId: string, examId: string, only?: { node_ids: string[]; sources: string[] }) {
  const nodes = await currentNodes(examId, userId);
  const leaves = nodes.filter((n) => n.isLeaf && (!only || only.node_ids.includes(n.id))).map((n) => n.id);
  const parents = new Map(nodes.map((n) => [n.id, n.parent_id]));
  const chapterOf = (id: string): string => {
    const parent = parents.get(id);
    return parent ? chapterOf(parent) : id;
  };
  // Question keys are what must be verified here. Topic review only controls completion counts.
  // Reserved items stay unseen for M10 retests.
  const pool = await db.question.findMany({
    where: {
      keyStatus: "verified", reserved: false, nodes: { some: { nodeId: { in: leaves } } },
      attemptItems: { none: { attempt: { userId } } },
      ...(only && { origin: { in: only.sources } }),
    },
    include: { nodes: { where: { nodeId: { in: leaves } }, orderBy: { nodeId: "asc" } } },
    orderBy: { sortOrder: "asc" },
  });
  return { nodes, pool, chapterOf };
}
type Pool = Awaited<ReturnType<typeof unseenPool>>;

/** Takes one question per official chapter in turn, so a test covers as many chapters as it can. */
function spread({ pool, chapterOf }: Pool, size: number) {
  const chapters = new Map<string, Pool["pool"]>();
  for (const q of pool) {
    const key = chapterOf(q.nodes[0].nodeId);
    chapters.set(key, [...(chapters.get(key) ?? []), q]);
  }
  const picked: Pool["pool"] = [];
  for (let round = 0; picked.length < Math.min(size, pool.length); round++) {
    for (const group of chapters.values()) if (group[round] && picked.length < size) picked.push(group[round]);
  }
  return picked;
}

const noneLeft = () =>
  new HttpError(409, "no_new_questions", "You have answered every question available for this exam. New ones will appear here when they are added.");

/** Starts a test, or returns the one of that kind already open. Repeated taps are safe. */
export async function createTest(userId: string, input: z.infer<typeof createSchema>, now = new Date()) {
  const { examId, level } = await requireSettings(userId);
  await closeExpired(userId, now);
  const openKey = `${userId}:${input.kind}:${examId}`;
  const open = await db.attempt.findUnique({ where: { openKey } });
  if (open) return { attempt_id: open.id, resumed: true };

  const found = await unseenPool(userId, examId, input.kind === "practice" ? input : undefined);
  // A double tap may have opened the test since the first check, which also uses up its questions.
  const justOpened = await db.attempt.findUnique({ where: { openKey } });
  if (justOpened) return { attempt_id: justOpened.id, resumed: true };
  if (!found.pool.length) {
    throw input.kind === "practice"
      ? new HttpError(409, "no_new_questions", "There are no new questions for this choice. Pick other topics.")
      : noneLeft();
  }
  let size = DIAGNOSTIC_SIZE;
  let minutes: number | null = null;
  if (input.kind === "mock") {
    size = MOCK.questions;
    minutes = MOCK.minutes;
    if (found.pool.length < size) {
      throw new HttpError(409, "not_enough_questions", "There are not enough new questions left for a mock test.");
    }
  } else if (input.kind === "practice") {
    size = input.count;
    minutes = input.minutes;
    if (found.pool.length < size && !input.accept_fewer) {
      throw new HttpError(409, "fewer_available", "Fewer new questions are available than you asked for.");
    }
  } else if (level === "repeat_attempt") {
    // Repeat attempters start from the later items, so the level changes the quiz as well as the first task.
    found.pool.reverse();
  }

  try {
    const attempt = await db.attempt.create({
      data: {
        userId, examId, kind: input.kind, openKey, createdAt: now,
        deadlineAt: minutes ? new Date(now.getTime() + minutes * 60_000) : null,
        ...(input.kind === "mock" && { marksRight: MOCK.right, marksWrong: MOCK.wrong }),
        items: {
          create: spread(found, size).map((q, position) => ({
            questionId: q.id, position, nodeId: q.nodes[0].nodeId, correctIndex: q.correctIndex, keyVersion: q.keyVersion,
          })),
        },
      },
    });
    return { attempt_id: attempt.id, resumed: false };
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      return { attempt_id: (await db.attempt.findUniqueOrThrow({ where: { openKey } })).id, resumed: true };
    }
    throw e;
  }
}
export const startDiagnostic = (userId: string) => createTest(userId, { kind: "diagnostic" });

/** What the test builder can offer: topics that still have unseen questions. */
export async function getTestOptions(userId: string): Promise<TestOptions> {
  const { examId, language, exam } = await requireSettings(userId);
  await closeExpired(userId);
  const [found, open] = await Promise.all([
    unseenPool(userId, examId),
    db.attempt.findMany({ where: { userId, examId, status: "in_progress" }, orderBy: { createdAt: "asc" } }),
  ]);
  const titles = new Map(found.nodes.map((n) => [n.id, localTitle(n.node, language).title]));
  const counts = new Map<string, number>();
  for (const q of found.pool) for (const n of q.nodes) counts.set(n.nodeId, (counts.get(n.nodeId) ?? 0) + 1);
  return {
    exam: { id: exam.id, name: exam.name },
    topics: found.nodes.filter((n) => counts.has(n.id)).map((n) => ({
      node_id: n.id, title: titles.get(n.id)!, chapter: titles.get(found.chapterOf(n.id))!, available: counts.get(n.id)!,
    })),
    sources: [...new Set(found.pool.map((q) => q.origin))],
    available: found.pool.length,
    mock: { questions: MOCK.questions, minutes: MOCK.minutes, marks_right: MOCK.right, marks_wrong: MOCK.wrong },
    open: open.map((a) => ({ id: a.id, title: testTitle(a.kind, language) })),
  };
}

export async function previewTest(userId: string, input: z.infer<typeof previewSchema>): Promise<PreviewResponse> {
  const { examId } = await requireSettings(userId);
  return { available: (await unseenPool(userId, examId, input)).pool.length };
}

async function ownAttempt(userId: string, id: string, now = new Date()) {
  await closeExpired(userId, now);
  const attempt = await db.attempt.findFirst({
    where: { id, userId },
    include: { exam: true, items: { include: { question: true }, orderBy: { position: "asc" } } },
  });
  if (!attempt) throw notFound("That test");
  return attempt;
}

const markingOf = (a: Attempt) =>
  a.marksRight === null || a.marksWrong === null ? null : { right: a.marksRight, wrong: a.marksWrong };

/** Never includes answer keys or explanations. */
export async function getTest(userId: string, id: string, now = new Date()): Promise<TestResponse> {
  const { language } = await requireSettings(userId);
  const a = await ownAttempt(userId, id, now);
  return {
    id: a.id, exam: { id: a.exam.id, name: a.exam.name }, status: a.status as TestResponse["status"], language,
    kind: a.kind as TestKind, title: testTitle(a.kind, language), marking: markingOf(a),
    // The browser counts down this many seconds, so a wrong clock on the device does not matter.
    seconds_left: a.deadlineAt ? Math.max(0, Math.ceil((a.deadlineAt.getTime() - now.getTime()) / 1000)) : null,
    questions: a.items.map((i) => {
      const { stem, options, fallback } = localQuestion(i.question, language);
      return { id: i.questionId, stem, options, fallback, source_label: i.question.sourceLabel, chosen: i.chosen, marked: i.marked };
    }),
  };
}

export async function saveAnswer(userId: string, id: string, input: z.infer<typeof answerSchema>, now = new Date()) {
  const a = await ownAttempt(userId, id, now);
  const item = a.items.find((i) => i.questionId === input.question_id);
  if (!item) throw notFound("That question");
  if (input.chosen !== null && input.chosen >= (item.question.options as string[]).length) {
    throw new HttpError(422, "bad_option", "Choose one of the listed options.");
  }
  // The status check is part of the write, so a late answer cannot change a submitted test.
  const { count } = await db.attemptItem.updateMany({
    where: { attemptId: id, questionId: input.question_id, attempt: { userId, status: "in_progress" } },
    data: { chosen: input.chosen, ...(input.marked !== undefined && { marked: input.marked }) },
  });
  if (!count) throw new HttpError(409, "already_submitted", "This test has already been submitted.");
  return { saved: true };
}

/** Closes tests whose time ran out, keeping the answers saved before the deadline. */
export async function closeExpired(userId: string, now = new Date()) {
  const late = await db.attempt.findMany({ where: { userId, status: "in_progress", deadlineAt: { lte: now } }, select: { id: true, deadlineAt: true } });
  for (const a of late) await finalise(userId, a.id, a.deadlineAt!);
}

/** Submits once. A repeat call leaves the first result untouched. */
export async function submitTest(userId: string, id: string) {
  await ownAttempt(userId, id);
  await finalise(userId, id, new Date());
  return { status: "submitted" };
}

async function finalise(userId: string, id: string, at: Date) {
  await db.$transaction(async (tx) => {
    const { count } = await tx.attempt.updateMany({
      where: { id, userId, status: "in_progress" },
      data: { status: "submitted", openKey: null, submittedAt: at },
    });
    if (!count) return;

    const attempt = await tx.attempt.findUniqueOrThrow({ where: { id }, include: { items: { orderBy: { position: "asc" } } } });
    const { correct, wrong, blank } = tally(attempt.items);
    await tx.attempt.update({ where: { id }, data: { correct, wrong, blank } });

    const gaps = tallyByNode(attempt.items).filter((t) => t.wrong > 0).sort((a, b) => b.wrong - a.wrong);
    for (const g of gaps) await scheduleRevision(tx, userId, g.nodeId, true, at);

    const gap = gaps[0];
    if (!gap || attempt.kind !== "diagnostic") return; // Nothing observed to act on, so the starter task stays.
    const node = await tx.syllabusNode.findUniqueOrThrow({ where: { id: gap.nodeId } });
    // Replace the generic starter, but never one the learner has edited.
    await tx.task.updateMany({
      where: { userId, examId: attempt.examId, source: "starter", status: "pending", edited: false },
      data: { status: "replaced" },
    });
    await tx.task.create({
      data: {
        userId, examId: attempt.examId, nodeId: node.id, activity: "study", source: "diagnostic", sourceRef: id, minutes: node.minutes,
        reason: `You missed ${gap.wrong} of ${gap.total} on this topic in your starting quiz.`,
      },
    });
  });
}

export async function getResult(userId: string, id: string): Promise<TestResult> {
  const { language } = await requireSettings(userId);
  const a = await ownAttempt(userId, id);
  if (a.status !== "submitted") throw new HttpError(409, "not_submitted", "Submit the test to see your result.");

  const [nodes, suggested] = await Promise.all([
    currentNodes(a.examId, userId),
    a.kind !== "diagnostic" ? null : db.task.findFirst({
      where: { userId, examId: a.examId, status: "pending", OR: [{ source: "diagnostic", sourceRef: id }, { source: "starter" }] },
      orderBy: { source: "asc" }, // diagnostic before starter
      include: { node: true },
    }),
  ]);
  const byNode = tallyByNode(a.items);
  const tested = new Set(byNode.map((t) => t.nodeId));
  const titleOf = async (nodeId: string) => {
    const node = nodes.find((n) => n.id === nodeId)?.node ?? (await db.syllabusNode.findUniqueOrThrow({ where: { id: nodeId } }));
    return localTitle(node, language).title;
  };
  const marking = markingOf(a);
  return {
    id: a.id, exam: { id: a.exam.id, name: a.exam.name }, language, kind: a.kind as TestKind, title: testTitle(a.kind, language),
    timed_out: !!a.deadlineAt && a.submittedAt!.getTime() >= a.deadlineAt.getTime(),
    marks: marking && { ...marking, score: marksFor(tally(a.items), marking), max: a.items.length * marking.right },
    score: { correct: a.correct ?? 0, wrong: a.wrong ?? 0, blank: a.blank ?? 0, total: a.items.length },
    topics: await Promise.all(byNode.map(async ({ nodeId, total, correct, wrong, blank }) => ({
      node_id: nodeId, title: await titleOf(nodeId), asked: total, correct, wrong, blank,
    }))),
    unknown: nodes.filter((n) => n.isLeaf && !tested.has(n.id)).map((n) => ({ node_id: n.id, title: localTitle(n.node, language).title })),
    review: a.items.map((i) => {
      const { stem, options, explanation } = localQuestion(i.question, language);
      return {
        question_id: i.questionId, stem, options, chosen: i.chosen, correct_index: i.correctIndex,
        explanation, source_ref: i.question.sourceRef, source_label: i.question.sourceLabel,
      };
    }),
    suggested: suggested ? toTaskItem(suggested, language) : null,
  };
}
