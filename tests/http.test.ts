import { spawn, type ChildProcess } from "node:child_process";
import { existsSync } from "node:fs";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

// Runs against the production build. `npm test` builds first.
const PORT = 3457;
const BASE = `http://localhost:${PORT}`;
const S = "/api/v1/student";
let server: ChildProcess;

function client() {
  let cookie = "";
  return async (method: string, path: string, body?: unknown, headers: Record<string, string> = {}) => {
    const res = await fetch(BASE + path, {
      method, redirect: "manual",
      headers: { ...(cookie ? { cookie } : {}), ...(body ? { "content-type": "application/json" } : {}), ...headers },
      body: body ? JSON.stringify(body) : undefined,
    });
    const set = res.headers.get("set-cookie");
    if (set) cookie = set.split(";")[0];
    const isJson = res.headers.get("content-type")?.includes("json");
    return { status: res.status, headers: res.headers, json: isJson ? await res.json() : null };
  };
}

beforeAll(async () => {
  if (!existsSync(".next/BUILD_ID")) throw new Error("Run `npm run build` first.");
  server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", String(PORT)], { env: { ...process.env }, stdio: "ignore" });
  for (let i = 0; i < 100; i++) {
    if (await fetch(`${BASE}/login`).then((r) => r.ok, () => false)) return;
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error("The server did not start.");
});
afterAll(() => {
  server?.kill();
});

describe("over HTTP", () => {
  it("refuses signed-out requests and redirects signed-out pages", async () => {
    const anon = client();
    for (const path of ["/settings", "/home", "/syllabus", "/topics/upsc.fr.art19", "/tests/x"]) {
      expect((await anon("GET", S + path)).status, path).toBe(401);
    }
    expect((await anon("PUT", `${S}/syllabus/upsc.fr.art19/done`, { done: true })).status).toBe(401);
    const page = await anon("GET", "/today");
    expect([page.status, page.headers.get("location")]).toEqual([307, "/login"]);
  });

  it("runs sign-up, goal, quiz, Today and syllabus end to end", async () => {
    const me = client();
    const email = `http-${Date.now()}@test.local`;
    expect((await me("POST", "/api/v1/auth/signup", { name: "H", email, password: "long-enough-1" })).status).toBe(200);
    expect((await me("GET", "/today")).headers.get("location")).toBe("/onboarding");
    expect((await me("GET", `${S}/home`)).status).toBe(409);

    const goal = { exam_id: "upsc-cse-prelims", language: "en", level: "beginner", daily_goal_hours: 1.5 };
    expect((await me("PATCH", `${S}/settings`, goal)).json.onboarded).toBe(true);
    const { attempt_id } = (await me("POST", `${S}/tests`, { kind: "diagnostic" })).json;
    const test = await me("GET", `${S}/tests/${attempt_id}`);
    expect(test.json.questions).toHaveLength(5);
    expect(test.headers.get("cache-control")).toContain("no-store");
    await me("POST", `${S}/tests/${attempt_id}/answer`, { question_id: test.json.questions[0].id, chosen: 2 });
    await me("POST", `${S}/tests/${attempt_id}/submit`);
    expect((await me("GET", `${S}/tests/${attempt_id}/result`)).json.score).toEqual({ correct: 1, wrong: 0, blank: 4, total: 5 });

    expect((await me("GET", `${S}/home`)).json.items[0].node_id).toBe("upsc.fr.art19");
    expect((await me("PUT", `${S}/syllabus/upsc.fr.art19/done`, { done: true })).json.done).toBe(true);
    expect((await me("GET", `${S}/home`)).json.items).toEqual([]);

    await me("POST", "/api/v1/auth/logout");
    expect((await me("GET", `${S}/home`)).status).toBe(401);

    // A new session sees the saved progress.
    const again = client();
    expect((await again("POST", "/api/v1/auth/login", { email, password: "wrong" })).status).toBe(401);
    await again("POST", "/api/v1/auth/login", { email, password: "long-enough-1" });
    expect((await again("GET", `${S}/syllabus`)).json.counts.reviewed_done).toBe(1);
  });

  it("rejects cross-site writes and invalid input", async () => {
    const me = client();
    const body = { email: "ravi@demo.testnova.local", password: "demo-pass-123" };
    expect((await me("POST", "/api/v1/auth/login", body, { origin: "https://evil.example" })).status).toBe(403);
    expect((await me("POST", "/api/v1/auth/login", body)).status).toBe(200);
    expect((await me("PATCH", `${S}/settings`, { language: "fr" })).status).toBe(422);
    expect((await me("PATCH", `${S}/settings`, { userId: "someone-else" })).status).toBe(422);
  });
});
