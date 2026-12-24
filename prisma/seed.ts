import { PrismaClient } from "@prisma/client";
import { DEMO_PASSWORD, DEMO_USERS, seed } from "./seed-data";

const db = new PrismaClient();

seed(db)
  .then(() => {
    console.log("Demo data ready. Sign in with:");
    for (const u of DEMO_USERS) console.log(`  ${u.email} / ${DEMO_PASSWORD}`);
  })
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
