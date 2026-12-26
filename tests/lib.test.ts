import { describe, expect, it } from "vitest";
import { fitPlan, mergeAndPrioritise } from "@/lib/plan";
import { safeReturnPath } from "@/lib/return-path";
import { tally } from "@/lib/scoring";
import { filterTree, resolveDone } from "@/lib/syllabus-tree";
import type { TaskItem } from "@/lib/types";

const now = new Date("2026-12-24T09:00:00Z");
const task = (key: string, over: Partial<TaskItem> = {}): TaskItem => ({
  key, id: key, source: "planned", activity: "study", title: key, node_id: "n", minutes: 20, reason: "", due_at: null,
  snoozed_until: null, created_at: "2026-12-24T08:00:00.000Z", destination: "/", is_fixture: false, editable: true, ...over,
});

describe("Today ordering", () => {
  const study = task("study");
  const due = task("due", { activity: "revision", due_at: "2026-12-24T08:30:00.000Z" });
  const later = task("later", { activity: "revision", due_at: "2026-12-30T08:30:00.000Z" });
  const attempt = task("attempt", { activity: "attempt" });

  it("puts resumable attempts first, then due work, then planned study", () => {
    expect(mergeAndPrioritise([later, study, due, attempt], now).map((t) => t.key)).toEqual(["attempt", "due", "study", "later"]);
  });
  it("merges duplicate references by source and ID", () => {
    expect(mergeAndPrioritise([study, study, due], now)).toHaveLength(2);
  });
});

describe("shorter plan", () => {
  it("defers what does not fit", () => {
    const plan = fitPlan([task("a"), task("b"), task("c", { minutes: 10 })], 30);
    expect(plan.included.map((i) => i.item.key)).toEqual(["a", "c"]);
    expect(plan.deferred.map((i) => i.key)).toEqual(["b"]);
  });
  it("offers part of the first task when it is too long", () => {
    expect(fitPlan([task("a")], 5).included[0]).toMatchObject({ minutes: 5, partial: true });
  });
});

it("scores wrong and blank separately", () => {
  const item = (chosen: number | null) => ({ nodeId: "n", chosen, correctIndex: 1 });
  expect(tally([item(1), item(0), item(null)])).toEqual({ correct: 1, wrong: 1, blank: 1, total: 3 });
});

it("search keeps ancestors and drops siblings", () => {
  const n = (id: string, parent_id: string | null) => ({ id, parent_id, search_terms: [id] });
  const nodes = [n("root", null), n("group", "root"), n("art19", "group"), n("art14", "group")];
  expect(filterTree(nodes, "ART19").map((x) => x.id)).toEqual(["root", "group", "art19"]);
});

it("carries progress across multiple reviewed version changes, and the learner's own tick wins", () => {
  const map = (reviewStatus: string) => [{ fromNodeId: "old", toNodeId: "new", reviewStatus }];
  const done = new Map([["old", true]]);
  expect(resolveDone("new", done, map("reviewed")).done).toBe(true);
  expect(resolveDone("new", done, map("unresolved"))).toMatchObject({ done: false, unresolved: true });
  expect(resolveDone("new", new Map([["old", true], ["new", false]]), map("reviewed")).done).toBe(false);

  // Two version hops: v1 -> v2 -> v3
  const chain = [
    { fromNodeId: "v1-id", toNodeId: "v2-id", reviewStatus: "reviewed" },
    { fromNodeId: "v2-id", toNodeId: "v3-id", reviewStatus: "reviewed" },
  ];
  expect(resolveDone("v3-id", new Map([["v1-id", true]]), chain)).toMatchObject({ done: true, inherited: true });
});

it("return paths stay inside the app", () => {
  expect(safeReturnPath("/syllabus?exam_id=x", "/today")).toBe("/syllabus?exam_id=x");
  for (const bad of ["//evil.com", "/\\evil.com", "https://evil.com", "javascript:alert(1)", undefined, ["/a"]]) {
    expect(safeReturnPath(bad, "/today")).toBe("/today");
  }
});
