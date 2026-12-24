import { execSync } from "node:child_process";
import { rmSync } from "node:fs";
import path from "node:path";

/** Every run starts from a fresh, seeded database. dev.db is never touched. */
export default function setup() {
  rmSync(path.resolve("prisma/test.db"), { force: true });
  const env = { ...process.env, DATABASE_URL: "file:./test.db" };
  execSync("npx prisma migrate deploy", { env, stdio: "pipe" });
  execSync("npx tsx prisma/seed.ts", { env, stdio: "pipe" });
}
