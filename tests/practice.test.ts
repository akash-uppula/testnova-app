import { randomUUID } from "node:crypto";
import { beforeEach, describe, expect, it } from "vitest";
import { sharedPercent, summarizeOverlap, type OverlapMap } from "@/lib/overlap";
import { bucket, nextReview, startOfDay } from "@/lib/revision";
import { marksFor } from "@/lib/scoring";
import { checkPassword, requestPasswordReset, resetPassword } from "@/server/auth";
import { db } from "@/server/db";
import { getOverlap, getOverlapEvidence, getOverlapGaps, previewOverlapPlan } from "@/server/overlap";
import { hashPassword } from "@/server/password";
import { getRevision, reviewItem, snoozeRevision } from "@/server/revision";
import { saveSettings } from "@/server/settings";
import { setDone } from "@/server/syllabus";
import { getHome } from "@/server/tasks";
import { createTest, getResult, getTest, getTestOptions, MOCK, previewTest, saveAnswer, startDiagnostic, submitTest } from "@/server/tests";

const GOAL = { exam_id: "upsc-cse-prelims", language: "en", level: "beginner", daily_goal_hours: 1 } as const;
const DAY = 86_400_000;
let user: string;
let other: string;
let n = 0;
const newUser = async () => (await db.user.create({ data: { email: `p${Date.now()}-${n++}@test.local`, name: "T", passwordHash: "x:00" } })).id;

beforeEach(async () => {
  user = await newUser();
  other = await newUser();
  await saveSettings(user, GOAL);
  await saveSettings(other, GOAL);
});

describe("M08 own tests", () => {
  const pick = { node_ids: ["upsc.hist.religion", "upsc.hist.mughal", "upsc.geo.rivers"], sources: ["demo"] };

  it("shows how many questions exist and needs a yes before making a shorter test", async () => {
    expect(await previewTest(user, pick)).toEqual({ available: 3 });
    await expect(createTest(user, { kind: "practice", ...pick, count: 10, minutes: null })).rejects.toMatchObject({ code: "fewer_available" });
    const { attempt_id } = await createTest(user, { kind: "practice", ...pick, count: 10, minutes: null, accept_fewer: true });
    const test = await getTest(user, attempt_id);
    expect(new Set(test.questions.map((q) => q.id)).size).toBe(3);
    expect(test.seconds_left).toBeNull();
    expect(test.questions.every((q) => /not a PYQ/.test(q.source_label))).toBe(true);
    expect((await getHome(user)).items[0]).toMatchObject({ activity: "attempt", destination: `/tests/${attempt_id}?from=/today` });
  });

  it("does not start twice, and never repeats a question between kinds of test", async () => {
    const input = { kind: "practice", ...pick, count: 2, minutes: 5 } as const;
    const starts = await Promise.all([createTest(user, input), createTest(user, input)]);
    expect(new Set(starts.map((s) => s.attempt_id)).size).toBe(1);
    const quiz = await startDiagnostic(user);
    const mock = await createTest(user, { kind: "mock" });
    const ids = (await Promise.all([starts[0], quiz, mock].map((s) => getTest(user, s.attempt_id)))).flatMap((t) => t.questions.map((q) => q.id));
    expect(new Set(ids).size).toBe(ids.length);
    expect((await previewTest(user, pick)).available).toBeLessThan(3);
    expect((await previewTest(other, pick)).available).toBe(3);
  });
});

describe("M09 mock tests", () => {
  it("scores 3 right, 1 wrong and 1 blank as 5.5", () => {
    expect(marksFor({ correct: 3, wrong: 1, blank: 1, total: 5 }, { right: MOCK.right, wrong: MOCK.wrong })).toBe(5.5);
  });

  it("keeps marks for review, hides answers, and scores once", async () => {
    const { attempt_id } = await createTest(user, { kind: "mock" });
    const items = await db.attemptItem.findMany({ where: { attemptId: attempt_id }, orderBy: { position: "asc" } });
    expect(items).toHaveLength(MOCK.questions);
    for (const i of items.slice(0, 3)) await saveAnswer(user, attempt_id, { question_id: i.questionId, chosen: i.correctIndex, marked: true });
    await saveAnswer(user, attempt_id, { question_id: items[3].questionId, chosen: (items[3].correctIndex + 1) % 4 });
    const test = await getTest(user, attempt_id);
    expect(test.questions.filter((q) => q.marked)).toHaveLength(3);
    expect(JSON.stringify(test)).not.toMatch(/correct|explanation/i);
    await submitTest(user, attempt_id);
    await submitTest(user, attempt_id);
    expect(await getResult(user, attempt_id)).toMatchObject({ timed_out: false, marks: { score: 5.5, max: 20 }, score: { correct: 3, wrong: 1, blank: 6 } });
  });

  it("closes on the server when time runs out, and reloading does not give more time", async () => {
    const start = new Date();
    const at = (min: number) => new Date(start.getTime() + min * 60_000);
    const { attempt_id } = await createTest(user, { kind: "mock" }, start);
    const [q] = (await getTest(user, attempt_id, at(5))).questions;
    expect((await getTest(user, attempt_id, at(5))).seconds_left).toBe(7 * 60);
    await saveAnswer(user, attempt_id, { question_id: q.id, chosen: 1 }, at(11));
    await expect(saveAnswer(user, attempt_id, { question_id: q.id, chosen: 2 }, at(12))).rejects.toMatchObject({ code: "already_submitted" });
    expect((await getTest(user, attempt_id, at(13))).status).toBe("submitted");
    const result = await getResult(user, attempt_id);
    expect(result.timed_out).toBe(true);
    expect(result.review.find((r) => r.question_id === q.id)?.chosen).toBe(1);
  });
});

describe("M11 revision", () => {
  it("spaces successes by 1, 3, 7 and 21 days and resets after a miss", () => {
    const now = new Date("2026-12-26T06:00:00Z");
    let streak = 0;
    const days = [1, 2, 3, 4, 5].map(() => {
      const r = nextReview(streak, true, now);
      streak = r.streak;
      return (r.dueAt.getTime() - startOfDay(now).getTime()) / DAY;
    });
    expect(days).toEqual([1, 3, 7, 21, 21]);
    expect(nextReview(4, false, now)).toEqual({ streak: 0, dueAt: new Date(startOfDay(now).getTime() + DAY) });
  });

  it("changes day at midnight in India", () => {
    const due = nextReview(0, true, new Date("2026-12-26T18:29:00Z")).dueAt; // 23:59 on the 26th
    expect(due.toISOString()).toBe("2026-12-26T18:30:00.000Z"); // 00:00 on the 27th
    expect(bucket(due, new Date("2026-12-26T18:29:59Z"))).toBe("upcoming");
    expect(bucket(due, new Date("2026-12-26T18:30:00Z"))).toBe("today");
    expect(bucket(due, new Date("2026-12-27T18:30:00Z"))).toBe("overdue");
  });

  it("puts a studied topic on Today the next day, and a replayed answer moves it once", async () => {
    await setDone(user, "upsc.fr.art19", true);
    expect((await getHome(user)).items.filter((i) => i.activity === "revision")).toEqual([]);
    const tomorrow = new Date(Date.now() + DAY);
    const [item] = (await getHome(user, tomorrow)).items.filter((i) => i.activity === "revision");
    expect(item).toMatchObject({ node_id: "upsc.fr.art19", is_fixture: false });

    const answer = { item_id: item.id, event_id: randomUUID(), remembered: true };
    const first = await reviewItem(user, answer, tomorrow);
    expect(await reviewItem(user, answer, tomorrow)).toEqual(first);
    expect(first.streak).toBe(1);
    await expect(reviewItem(user, { ...answer, event_id: randomUUID() }, tomorrow)).rejects.toMatchObject({ code: "not_due" });
    expect((await getHome(user, tomorrow)).items.filter((i) => i.activity === "revision")).toEqual([]);
  });

  it("snoozes, removes an unused item when the tick is undone, and stays private", async () => {
    await setDone(user, "upsc.fr.art19", true);
    const tomorrow = new Date(Date.now() + DAY);
    const [item] = (await getRevision(user, tomorrow)).today;
    await expect(snoozeRevision(other, item.id, null)).rejects.toMatchObject({ status: 404 });
    await expect(reviewItem(other, { item_id: item.id, event_id: randomUUID(), remembered: true }, tomorrow)).rejects.toMatchObject({ status: 404 });
    await snoozeRevision(user, item.id, new Date(tomorrow.getTime() + 3_600_000).toISOString(), tomorrow);
    expect(await getRevision(user, tomorrow)).toMatchObject({ today: [], snoozed: [{ id: item.id }] });
    await setDone(user, "upsc.fr.art19", false);
    expect((await getRevision(user, tomorrow)).snoozed).toEqual([]);
  });
});

describe("M04 comparison", () => {
  it("counts distinct shared topics only when the whole branch is reviewed", () => {
    const leaves = ["a", "b", "c", "d", "e"].map((id) => ({ id, reviewed: true }));
    const map = (targetId: string, sourceId: string, relation: "shared" | "adaptation" = "shared"): OverlapMap => ({
      sourceId,
      targetId,
      relation,
      reviewed: true,
    });
    // 3 shared (a has duplicate links), 1 adaptation (d), 1 target-only (e) -> 60%
    const maps = [map("a", "1"), map("a", "2"), map("b", "3"), map("c", "4"), map("d", "5", "adaptation")];
    expect(sharedPercent(leaves, maps)).toBe(60);
    expect(summarizeOverlap(leaves, maps)).toEqual({
      target_leaves: 5,
      reviewed_leaves: 5,
      shared: 3,
      needs_adaptation: 1,
      target_only: 1,
      unreviewed: 0,
      review_complete: true,
      overlap_percent: 60,
    });
    expect(sharedPercent([], maps)).toBeNull();
    expect(sharedPercent([...leaves.slice(1), { id: "a", reviewed: false }], maps)).toBeNull();
  });

  it("uses the second exam, shows Unknown without evidence, and supports evidence, gaps and plan preview", async () => {
    expect((await getOverlap(user)).target).toBeNull();
    await saveSettings(user, { secondary_exam_id: "tg-group1-prelims" });
    await setDone(user, "upsc.fr.art19", true);
    const r = await getOverlap(user);
    const rights = r.branches.find((b) => b.id === "tg.fr")!;
    expect(rights.shared_percent).toBe(100);
    expect(rights.topics.find((t) => t.node_id === "tg.fr.art19")).toMatchObject({ group: "shared", evidence: "studied" });
    expect(rights.topics.find((t) => t.node_id === "tg.fr.art14")).toMatchObject({ evidence: "unknown" });
    expect(r.branches.find((b) => b.id === "tg.state")).toMatchObject({ shared_percent: 0, topics: [{ group: "target_only" }] });
    expect(r.branches.find((b) => b.id === "tg.geography")?.shared_percent).toBeNull();
    expect(JSON.stringify(r)).not.toMatch(/eligible|exam-ready/i);

    // Evidence endpoint returns versioned mapping records & only verified questions
    const ev = await getOverlapEvidence(user, "tg.fr.art19", { target_exam_id: "tg-group1-prelims" });
    expect(ev.group).toBe("shared");
    expect(ev.records.length).toBeGreaterThan(0);
    expect(ev.records[0].source_locator).toContain("DEMO-SRC");
    expect(ev.questions.every((q) => q.key_status === "verified")).toBe(true);

    // Gaps endpoint excludes already-studied shared topic (tg.fr.art19)
    const gaps = await getOverlapGaps(user, { target_exam_id: "tg-group1-prelims", node_id: "tg.fr" });
    expect(gaps.items.some((i) => i.node_id === "tg.fr.art19")).toBe(false);
    expect(gaps.items.some((i) => i.node_id === "tg.fr.art14")).toBe(true);

    // Plan preview: confirm=false writes nothing; confirm=true adds planned task without changing primary exam
    const beforeTasks = (await getHome(user)).items.length;
    const preview = await previewOverlapPlan(user, { node_ids: ["tg.fr.art14"], confirm: false });
    expect(preview).toMatchObject({ confirmed: false, primary_plan_unchanged: true, added: 0 });
    expect((await getHome(user)).items.length).toBe(beforeTasks);

    const confirmed = await previewOverlapPlan(user, { node_ids: ["tg.fr.art14"], confirm: true });
    expect(confirmed).toMatchObject({ confirmed: true, primary_plan_unchanged: true, added: 1 });
    expect((await getHome(user)).items.some((i) => i.node_id === "tg.fr.art14")).toBe(true);
  });
});

describe("Today totals and level", () => {
  it("counts finished minutes and moves an unedited starter when the level changes", async () => {
    await saveSettings(user, { level: "some_preparation" });
    expect((await getHome(user)).items[0].node_id).toBe("upsc.fr.art21");
    const { minutes } = (await getHome(user)).items[0];
    await setDone(user, "upsc.fr.art21", true);
    expect(await getHome(user)).toMatchObject({ done_minutes: minutes, planned_minutes: 0 });
  });
  it("lists only topics that still have new questions", async () => {
    const before = await getTestOptions(user);
    await createTest(user, { kind: "mock" });
    const after = await getTestOptions(user);
    expect(after.available).toBe(before.available - MOCK.questions);
    expect(after.open).toHaveLength(1);
  });
});

describe("sign-in safety", () => {
  const account = async (password: string) => {
    const email = `lock${Date.now()}-${n++}@test.local`;
    return { email, id: (await db.user.create({ data: { email, name: "L", passwordHash: await hashPassword(password) } })).id };
  };

  it("locks after five wrong passwords, treats unknown emails the same, and starts fresh afterwards", async () => {
    const { email, id } = await account("right-pass-1");
    for (const address of [email, `ghost${Date.now()}@test.local`]) {
      for (let i = 0; i < 5; i++) await expect(checkPassword({ email: address, password: "no" })).rejects.toMatchObject({ status: 401 });
      await expect(checkPassword({ email: address, password: "right-pass-1" })).rejects.toMatchObject({ status: 429 });
    }
    const later = new Date(Date.now() + 16 * 60_000);
    await expect(checkPassword({ email, password: "no" }, later)).rejects.toMatchObject({ status: 401 });
    expect(await checkPassword({ email, password: "right-pass-1" }, later)).toBe(id);
  });

  it("resets a password once, ends old sessions and clears the lock", async () => {
    const { email, id } = await account("old-pass-1");
    await db.session.create({ data: { id: `s-${email}`, userId: id, expiresAt: new Date(Date.now() + DAY) } });
    for (let i = 0; i < 5; i++) await checkPassword({ email, password: "no" }).catch(() => undefined);
    const { dev_reset_url } = (await requestPasswordReset({ email })) as { dev_reset_url?: string };
    const token = new URL(dev_reset_url!, "http://x").searchParams.get("token")!;
    await resetPassword({ token, password: "new-pass-1" });
    await expect(resetPassword({ token, password: "again-pass-1" })).rejects.toMatchObject({ code: "invalid_token" });
    expect(await db.session.count({ where: { userId: id } })).toBe(0);
    expect(await checkPassword({ email, password: "new-pass-1" })).toBe(id);
    expect(await requestPasswordReset({ email: "nobody@test.local" })).toEqual({ ok: true });
  });
});
