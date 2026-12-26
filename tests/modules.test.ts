import { beforeEach, describe, expect, it } from "vitest";
import { createSession, findSessionUser } from "@/server/auth";
import { db } from "@/server/db";
import { getSettings, saveSettings } from "@/server/settings";
import { getSyllabus, getTopic, localTitle, setDone } from "@/server/syllabus";
import { addTask, completeTask, editTask, getHome, snoozeTask } from "@/server/tasks";
import { getResult, getTest, saveAnswer, startDiagnostic, submitTest } from "@/server/tests";

const GOAL = { exam_id: "upsc-cse-prelims", language: "en", level: "beginner", daily_goal_hours: 1 } as const;
let user: string;
let other: string;
let n = 0;

async function newUser() {
  return (await db.user.create({ data: { email: `t${Date.now()}-${n++}@test.local`, name: "T", passwordHash: "x:00" } })).id;
}

/** Answers the first `right` questions correctly and the rest wrongly. */
async function takeQuiz(userId: string, right: number) {
  const { attempt_id } = await startDiagnostic(userId);
  const items = await db.attemptItem.findMany({ where: { attemptId: attempt_id }, orderBy: { position: "asc" } });
  for (const [i, item] of items.entries()) {
    await saveAnswer(userId, attempt_id, { question_id: item.questionId, chosen: i < right ? item.correctIndex : (item.correctIndex + 1) % 4 });
  }
  return { attempt_id, items };
}

beforeEach(async () => {
  user = await newUser();
  other = await newUser();
  await saveSettings(user, GOAL);
});

describe("M01 onboarding and diagnostic", () => {
  it("test A: skipping the quiz keeps the exam and leaves an editable starter task", async () => {
    await saveSettings(user, { diagnostic_skipped: true });
    const s = await getSettings(user);
    expect(s.settings?.exam_id).toBe(GOAL.exam_id);
    expect(s.diagnostic.state).toBe("skipped");
    const [starter] = (await getHome(user)).items;
    expect(starter).toMatchObject({ source: "starter", node_id: "upsc.fr.art19", editable: true });

    await editTask(user, starter.id, { node_id: "upsc.fr.art21", minutes: 40 });
    await saveSettings(user, { language: "hi" }); // saving settings again must not undo the edit
    const items = (await getHome(user)).items;
    expect(items).toHaveLength(1);
    expect(items[0]).toMatchObject({ node_id: "upsc.fr.art21", minutes: 40 });
  });

  it("test B: two wrong of five shows 3/5, gaps with counts, unknown topics and a first task", async () => {
    const { attempt_id, items } = await takeQuiz(user, 3);
    await submitTest(user, attempt_id);
    const r = await getResult(user, attempt_id);
    expect(r.score).toEqual({ correct: 3, wrong: 2, blank: 0, total: 5 });
    expect(r.topics.filter((t) => t.wrong).map((t) => t.asked)).toEqual([1, 1]);
    expect(r.unknown.length).toBeGreaterThan(0);
    expect(r.unknown.some((u) => items.some((i) => i.nodeId === u.node_id))).toBe(false);
    expect(r.suggested?.node_id).toBe(items[3].nodeId);
    const home = await getHome(user);
    expect(home.items.map((t) => t.source)).toEqual(["diagnostic"]); // replaces the unedited starter
  });

  it("requires a complete first save and rejects a duplicate second exam", async () => {
    await expect(saveSettings(other, { language: "en" })).rejects.toThrow();
    await expect(saveSettings(user, { secondary_exam_id: GOAL.exam_id })).rejects.toMatchObject({ status: 422 });
    expect((await getSettings(other)).onboarded).toBe(false);
  });

  it("resumes one attempt on repeated taps and keeps saved answers", async () => {
    const starts = await Promise.all([startDiagnostic(user), startDiagnostic(user), startDiagnostic(user)]);
    expect(new Set(starts.map((s) => s.attempt_id)).size).toBe(1);
    const id = starts[0].attempt_id;
    const q = (await getTest(user, id)).questions[0].id;
    await saveAnswer(user, id, { question_id: q, chosen: 1 });
    expect((await getTest(user, id)).questions[0].chosen).toBe(1);
    expect((await getHome(user)).items[0].activity).toBe("attempt");
  });

  it("never reveals keys early, and excludes disputed and reserved questions", async () => {
    const { attempt_id } = await startDiagnostic(user);
    const test = await getTest(user, attempt_id);
    expect(JSON.stringify(test)).not.toMatch(/correct|explanation/i);
    expect(test.questions.map((q) => q.id)).not.toContain("demo-q-art19-count");
    expect(test.questions.map((q) => q.id)).not.toContain("demo-q-art19-coop");
    await expect(getResult(user, attempt_id)).rejects.toMatchObject({ status: 409 });
  });

  it("submits once and refuses later answers", async () => {
    const { attempt_id, items } = await takeQuiz(user, 3);
    await submitTest(user, attempt_id);
    await submitTest(user, attempt_id);
    await expect(saveAnswer(user, attempt_id, { question_id: items[4].questionId, chosen: 0 })).rejects.toMatchObject({ status: 409 });
    expect((await getResult(user, attempt_id)).score.correct).toBe(3);
    expect(await db.task.count({ where: { userId: user, source: "diagnostic" } })).toBe(1);
  });

  it("offers a five question quiz for Telangana too, fully in Hindi", async () => {
    await saveSettings(user, { exam_id: "tg-group1-prelims", language: "hi" });
    const { attempt_id } = await startDiagnostic(user);
    const { questions } = await getTest(user, attempt_id);
    expect(questions).toHaveLength(5);
    expect(questions.every((q) => !q.fallback)).toBe(true);
  });
  it("uses learner level to pick the starter task, and a second quiz asks different questions", async () => {
    const repeatUser = await newUser();
    await saveSettings(repeatUser, { ...GOAL, level: "repeat_attempt" });
    const home = await getHome(repeatUser);
    expect(home.items[0].node_id).toBe("upsc.fr.art32");
    expect(home.planned_minutes).toBeGreaterThan(0);

    const first = await takeQuiz(user, 5);
    await submitTest(user, first.attempt_id);
    const chapters = await db.nodePlacement.findMany({ where: { versionId: { in: ["upsc-gs1-v2", "upsc-csat-v1"] } } });
    const top = (id: string): string => { const p = chapters.find((c) => c.nodeId === id)?.parentId; return p ? top(p) : id; };
    expect(new Set(first.items.map((i) => top(i.nodeId))).size).toBe(5); // five questions, five chapters
    const second = await startDiagnostic(user);
    const q1 = first.items.map((i) => i.questionId);
    const q2 = (await getTest(user, second.attempt_id)).questions.map((q) => q.id);
    expect(q2.length).toBeGreaterThan(0);
    expect(q2.filter((id) => q1.includes(id))).toEqual([]);

    // Keep going until the bank is empty: nothing repeats, then the app says so.
    const asked = [...q1, ...q2];
    await submitTest(user, second.attempt_id);
    for (let i = 0; i < 50; i++) {
      const next = await startDiagnostic(user).catch((e) => e);
      if (next instanceof Error) {
        expect(next).toMatchObject({ status: 409, code: "no_new_questions" });
        break;
      }
      asked.push(...(await getTest(user, next.attempt_id)).questions.map((q) => q.id));
      await submitTest(user, next.attempt_id);
    }
    expect(new Set(asked).size).toBe(asked.length);
    await expect(startDiagnostic(user)).rejects.toMatchObject({ code: "no_new_questions" });
  });

  it("exposes UPSC CSAT Paper II alongside GS I", async () => {
    const s = await getSyllabus(user, {});
    const upsc = s.exams.find((e) => e.id === "upsc-cse-prelims")!;
    expect(upsc.papers.map((p) => p.id)).toContain("upsc-pre-csat");
  });
});

describe("M02 today", () => {
  it("test A: completing the topic removes its task exactly once", async () => {
    const [starter] = (await getHome(user)).items;
    await setDone(user, starter.node_id!, true);
    await setDone(user, starter.node_id!, true);
    expect((await getHome(user)).items).toEqual([]);
    expect(await db.task.count({ where: { userId: user, status: "done" } })).toBe(1);
    expect(await completeTask(user, starter.id)).toEqual({ completed_now: false });
  });

  it("test B: with no tasks a picked topic becomes the next task", async () => {
    await setDone(user, "upsc.fr.art19", true);
    await addTask(user, { node_id: "upsc.fr.art32", minutes: 20 });
    await addTask(user, { node_id: "upsc.fr.art32", minutes: 25 }); // a double tap must not duplicate it
    const { items } = await getHome(user);
    expect(items).toHaveLength(1);
    expect(items[0]).toMatchObject({ node_id: "upsc.fr.art32", minutes: 25 });
  });

  it("snoozes a task until its time, then shows it again", async () => {
    const [starter] = (await getHome(user)).items;
    const until = new Date(Date.now() + 3_600_000);
    await snoozeTask(user, starter.id, until.toISOString());
    const home = await getHome(user);
    expect([home.items.length, home.snoozed.length]).toEqual([0, 1]);
    expect((await getHome(user, new Date(until.getTime() + 1))).items).toHaveLength(1);
    await expect(snoozeTask(user, starter.id, new Date(0).toISOString())).rejects.toMatchObject({ status: 422 });
  });

  it("labels the due revision fixture, which only the demo account has", async () => {
    const asha = await db.user.findUniqueOrThrow({ where: { email: "asha@demo.testnova.local" } });
    await saveSettings(asha.id, GOAL);
    expect((await getHome(asha.id)).items[0]).toMatchObject({ activity: "revision", is_fixture: true });
    expect((await getHome(user)).items.some((t) => t.is_fixture)).toBe(false);
  });
});

describe("M03 syllabus", () => {
  const find = async (id: string, versionId?: string) => (await getSyllabus(user, { versionId })).nodes.find((x) => x.id === id);

  it("test A: ticking Article 19 leaves Article 14 untouched", async () => {
    const before = (await getSyllabus(user, {})).counts;
    await setDone(user, "upsc.fr.art19", true);
    const s = await getSyllabus(user, {});
    expect(s.nodes.filter((x) => x.done).map((x) => x.id)).toEqual(["upsc.fr.art19"]);
    expect(s.nodes.find((x) => x.id === "upsc.fr.art14")?.done).toBe(false);
    expect(s.counts.reviewed_done).toBe(before.reviewed_done + 1);
  });

  it("test B: a new version keeps moved and mapped progress, and flags unresolved changes", async () => {
    for (const id of ["upsc.fr.art21a", "upsc.fr.art25-28", "upsc.fr.art29-30"]) await setDone(user, id, true);
    expect((await find("upsc.fr.art21a", "upsc-gs1-v1"))?.parent_id).toBe("upsc.fr.freedom");
    expect(await find("upsc.fr.art21a")).toMatchObject({ parent_id: "upsc.fr.culture", done: true, change: "moved" });
    expect(await find("upsc.fr.religious-freedom")).toMatchObject({ done: true, change: "remapped" });
    expect(await find("upsc.fr.art29")).toMatchObject({ done: false, change: "unresolved" });
    expect((await getSyllabus(user, {})).counts).toMatchObject({ reviewed_done: 2, unresolved: 2 });
  });

  it("rejects headings and leaves unreviewed topics out of the count", async () => {
    await expect(setDone(user, "upsc.fr", true)).rejects.toMatchObject({ status: 422 });
    const { counts } = await getSyllabus(user, {});
    await setDone(user, "upsc.rights-issues", true);
    expect(counts.unreviewed_leaves).toBeGreaterThan(50);
    expect((await getSyllabus(user, {})).counts).toEqual(counts);
  });

  it("has every topic and question in Telugu and Hindi", async () => {
    expect(await db.syllabusNode.count({ where: { OR: [{ titleTe: null }, { titleHi: null }] } })).toBe(0);
    const shown = await db.question.findMany({ where: { keyStatus: "verified", reserved: false } });
    const gaps = shown.filter((q) => {
      const tr = q.translations as Record<string, { stem?: string; explanation?: string; options?: string[] } | undefined>;
      return ["te", "hi"].some((l) => !tr[l]?.stem || !tr[l]?.explanation || tr[l]?.options?.length !== (q.options as string[]).length);
    });
    expect(gaps.map((q) => q.id)).toEqual([]);
  });

  it("covers every official heading of all three papers", async () => {
    const headings = await db.nodePlacement.groupBy({ by: ["versionId"], where: { parentId: null }, _count: true });
    expect(Object.fromEntries(headings.map((h) => [h.versionId, h._count]))).toMatchObject({ "upsc-gs1-v2": 7, "upsc-csat-v1": 6, "tg-gs-v1": 13 });
  });

  it("keeps IDs across languages and marks missing translations", async () => {
    await saveSettings(user, { language: "te" });
    expect(await find("upsc.fr.art19")).toMatchObject({ title: "అధికరణ 19: ఆరు స్వేచ్ఛలు", fallback: false });
    expect(localTitle({ titleEn: "New topic", titleTe: null, titleHi: null }, "te")).toEqual({ title: "New topic", fallback: true });
  });

  it("keeps studied separate from tested", async () => {
    await setDone(user, "upsc.fr.art19", true);
    expect(await getTopic(user, "upsc.fr.art19")).toMatchObject({ done: true, tested: { asked: 0, correct: 0 } });
  });
});

describe("account separation", () => {
  it("hides one learner's work from another", async () => {
    await saveSettings(other, GOAL);
    const { attempt_id, items } = await takeQuiz(user, 3);
    const task = await db.task.findFirstOrThrow({ where: { userId: user } });
    const denied = [
      getTest(other, attempt_id), submitTest(other, attempt_id), getResult(other, attempt_id),
      saveAnswer(other, attempt_id, { question_id: items[0].questionId, chosen: 0 }),
      completeTask(other, task.id), editTask(other, task.id, { node_id: "upsc.fr.art14", minutes: 10 }), snoozeTask(other, task.id, null),
    ];
    for (const r of await Promise.allSettled(denied)) expect(r).toMatchObject({ status: "rejected", reason: { status: 404 } });

    await setDone(user, "upsc.fr.art19", true);
    expect((await getSyllabus(other, {})).counts.reviewed_done).toBe(0);
  });

  it("rejects expired and unknown sessions", async () => {
    const { token } = await createSession(user);
    expect((await findSessionUser(token))?.id).toBe(user);
    await db.session.updateMany({ where: { userId: user }, data: { expiresAt: new Date(0) } });
    expect(await findSessionUser(token)).toBeNull();
    expect(await findSessionUser("made-up")).toBeNull();
  });
});
