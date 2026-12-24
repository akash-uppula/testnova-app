import { Prisma, type Question } from "@prisma/client";
import { z } from "zod";
import { tally, tallyByNode } from "@/lib/scoring";
import type { Language, TestResponse, TestResult } from "@/lib/types";
import { db } from "./db";
import { HttpError, notFound } from "./errors";
import { currentNodes, localTitle, requireSettings } from "./syllabus";
import { toTaskItem } from "./tasks";

const DIAGNOSTIC_SIZE = 5;

export const createSchema = z.object({ kind: z.literal("diagnostic") });
export const answerSchema = z.object({ question_id: z.string().min(1), chosen: z.number().int().min(0).nullable() });

function localQuestion(q: Question, lang: Language) {
  const t = (q.translations as Record<string, { stem: string; options: string[] } | undefined>)[lang];
  return { stem: t?.stem ?? q.stem, options: t?.options ?? (q.options as string[]), fallback: lang !== "en" && !t };
}

/** Starts the diagnostic, or returns the one already open. Repeated taps are safe. */
export async function startDiagnostic(userId: string) {
  const { examId } = await requireSettings(userId);
  const openKey = `${userId}:diagnostic:${examId}`;
  const open = await db.attempt.findUnique({ where: { openKey } });
  if (open) return { attempt_id: open.id };

  const reviewed = (await currentNodes(examId, userId))
    .filter((n) => n.isLeaf && n.placement.reviewStatus === "reviewed")
    .map((n) => n.id);
  // Only verified keys are scored. Reserved items stay unseen for M10 retests.
  const questions = await db.question.findMany({
    where: { keyStatus: "verified", reserved: false, nodes: { some: { nodeId: { in: reviewed } } } },
    include: { nodes: { where: { nodeId: { in: reviewed } }, orderBy: { nodeId: "asc" } } },
    orderBy: { sortOrder: "asc" },
    take: DIAGNOSTIC_SIZE,
  });
  if (!questions.length) throw new HttpError(409, "no_questions", "No verified questions are ready for this exam yet.");

  try {
    const attempt = await db.attempt.create({
      data: {
        userId, examId, kind: "diagnostic", openKey,
        items: {
          create: questions.map((q, position) => ({
            questionId: q.id, position, nodeId: q.nodes[0].nodeId, correctIndex: q.correctIndex, keyVersion: q.keyVersion,
          })),
        },
      },
    });
    return { attempt_id: attempt.id };
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      return { attempt_id: (await db.attempt.findUniqueOrThrow({ where: { openKey } })).id };
    }
    throw e;
  }
}

async function ownAttempt(userId: string, id: string) {
  const attempt = await db.attempt.findFirst({
    where: { id, userId },
    include: { exam: true, items: { include: { question: true }, orderBy: { position: "asc" } } },
  });
  if (!attempt) throw notFound("That quiz");
  return attempt;
}

/** Never includes answer keys. */
export async function getTest(userId: string, id: string): Promise<TestResponse> {
  const { language } = await requireSettings(userId);
  const a = await ownAttempt(userId, id);
  return {
    id: a.id, exam: { id: a.exam.id, name: a.exam.name }, status: a.status as TestResponse["status"], language,
    questions: a.items.map((i) => ({
      id: i.questionId, ...localQuestion(i.question, language), source_label: i.question.sourceLabel, chosen: i.chosen,
    })),
  };
}

export async function saveAnswer(userId: string, id: string, input: z.infer<typeof answerSchema>) {
  const a = await ownAttempt(userId, id);
  const item = a.items.find((i) => i.questionId === input.question_id);
  if (!item) throw notFound("That question");
  if (input.chosen !== null && input.chosen >= (item.question.options as string[]).length) {
    throw new HttpError(422, "bad_option", "Choose one of the listed options.");
  }
  // The status check is part of the write, so a late answer cannot change a submitted quiz.
  const { count } = await db.attemptItem.updateMany({
    where: { attemptId: id, questionId: input.question_id, attempt: { userId, status: "in_progress" } },
    data: { chosen: input.chosen },
  });
  if (!count) throw new HttpError(409, "already_submitted", "This quiz has already been submitted.");
  return { saved: true };
}

/** Submits once. A repeat call leaves the first result untouched. */
export async function submitTest(userId: string, id: string) {
  await ownAttempt(userId, id);
  await db.$transaction(async (tx) => {
    const { count } = await tx.attempt.updateMany({
      where: { id, userId, status: "in_progress" },
      data: { status: "submitted", openKey: null, submittedAt: new Date() },
    });
    if (!count) return;

    const attempt = await tx.attempt.findUniqueOrThrow({ where: { id }, include: { items: { orderBy: { position: "asc" } } } });
    const { correct, wrong, blank } = tally(attempt.items);
    await tx.attempt.update({ where: { id }, data: { correct, wrong, blank } });

    const gap = tallyByNode(attempt.items).filter((t) => t.wrong > 0).sort((a, b) => b.wrong - a.wrong)[0];
    if (!gap) return; // Nothing observed to act on, so the starter task stays.
    const node = await tx.syllabusNode.findUniqueOrThrow({ where: { id: gap.nodeId } });
    // Replace the generic starter, but never one the learner has edited.
    await tx.task.updateMany({
      where: { userId, examId: attempt.examId, source: "starter", status: "pending", edited: false },
      data: { status: "replaced" },
    });
    await tx.task.create({
      data: {
        userId, examId: attempt.examId, nodeId: node.id, activity: "study", source: "diagnostic", sourceRef: id, minutes: node.minutes,
        reason: `You missed ${gap.wrong} of ${gap.total} ${gap.total === 1 ? "question" : "questions"} on this topic in your starting quiz.`,
      },
    });
  });
  return { status: "submitted" };
}

export async function getResult(userId: string, id: string): Promise<TestResult> {
  const { language } = await requireSettings(userId);
  const a = await ownAttempt(userId, id);
  if (a.status !== "submitted") throw new HttpError(409, "not_submitted", "Submit the quiz to see your result.");

  const [nodes, suggested] = await Promise.all([
    currentNodes(a.examId, userId),
    db.task.findFirst({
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
  return {
    id: a.id, exam: { id: a.exam.id, name: a.exam.name },
    score: { correct: a.correct ?? 0, wrong: a.wrong ?? 0, blank: a.blank ?? 0, total: a.items.length },
    topics: await Promise.all(byNode.map(async ({ nodeId, total, correct, wrong, blank }) => ({
      node_id: nodeId, title: await titleOf(nodeId), asked: total, correct, wrong, blank,
    }))),
    unknown: nodes.filter((n) => n.isLeaf && !tested.has(n.id)).map((n) => ({ node_id: n.id, title: localTitle(n.node, language).title })),
    review: a.items.map((i) => {
      const { stem, options } = localQuestion(i.question, language);
      return {
        question_id: i.questionId, stem, options, chosen: i.chosen, correct_index: i.correctIndex,
        explanation: i.question.explanation, source_ref: i.question.sourceRef, source_label: i.question.sourceLabel,
      };
    }),
    suggested: suggested ? toTaskItem(suggested, language) : null,
  };
}
