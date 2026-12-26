import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { tr, trReason } from "@/lib/i18n";
import { MESSAGES } from "@/lib/messages";
import { LEVELS } from "@/lib/types";
import { db } from "@/server/db";

const files = readdirSync("src", { recursive: true, encoding: "utf8" }).filter((f) => /\.tsx?$/.test(f) && !f.endsWith("messages.ts"));
const text = files.map((f) => readFileSync(path.join("src", f), "utf8")).join("\n");
const STRING = String.raw`"((?:[^"\\]|\\.)*)"`;
const found = (pattern: string) => [...text.matchAll(new RegExp(pattern, "g"))].map((m) => JSON.parse(`"${m[1]}"`) as string);
const vars = (s: string) => [...s.matchAll(/\{\w+\}/g)].map((m) => m[0]).sort();

describe("Telugu and Hindi", () => {
  it("covers every screen text, server message and form message", () => {
    const used = [
      ...found(String.raw`\btx\(\s*${STRING}`),
      ...found(String.raw`\btr\([\w.]+,\s*${STRING}`),
      ...found(String.raw`new HttpError\(\d+, "\w+", ${STRING}`),
      ...found(String.raw`new ApiError\(${STRING}`),
      ...found(String.raw`\bfail\(\d+, "\w+", ${STRING}`),
      ...found(String.raw`notFound\(${STRING}\)`).map((x) => `${x} was not found.`),
      ...found(String.raw`\.(?:min|max|email|enum|string|number)\([^"\n]*${STRING}\)`).filter((s) => s.includes(" ")),
      ...Object.values(LEVELS),
    ];
    expect(used.length).toBeGreaterThan(250);
    expect([...new Set(used)].filter((u) => !MESSAGES[u])).toEqual([]);
  });

  it("keeps the same placeholders in every language", () => {
    const wrong = Object.entries(MESSAGES).filter(([en, all]) => all.some((t) => new Set(vars(t)).size !== new Set(vars(en)).size || vars(t).some((v) => !en.includes(v))));
    expect(wrong.map(([en]) => en)).toEqual([]);
  });

  it("covers names, notes and reasons that come from the database", async () => {
    const [exams, papers, versions, maps, questions, nodes] = await Promise.all([
      db.exam.findMany(), db.paper.findMany(), db.syllabusVersion.findMany(), db.nodeMapping.findMany(), db.question.findMany(),
      db.syllabusNode.findMany({ where: { summary: { not: null } } }),
    ]);
    const names = [...exams, ...papers].map((x) => x.name).concat(versions.map((v) => v.label), maps.map((m) => m.note), questions.map((q) => q.sourceLabel));
    expect([...new Set(names)].filter((x) => !MESSAGES[x])).toEqual([]);
    expect(nodes.filter((x) => !x.summaryTe || !x.summaryHi).map((x) => x.id)).toEqual([]);
    expect(trReason("hi", "You missed 1 of 2 on this topic in your starting quiz.")).toContain("2 में से 1");
    expect(tr("te", "Not in the list")).toBe("Not in the list");
  });
});
