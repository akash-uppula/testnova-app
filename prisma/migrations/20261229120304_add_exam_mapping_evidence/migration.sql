-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_ExamMapping" (
    "nodeA" TEXT NOT NULL,
    "nodeB" TEXT NOT NULL,
    "relation" TEXT NOT NULL,
    "reviewStatus" TEXT NOT NULL,
    "mappingVersion" TEXT NOT NULL DEFAULT 'fixture-v1',
    "rationale" TEXT,
    "sourceLocator" TEXT,
    "targetLocator" TEXT,
    "reviewedBy" TEXT,
    "reviewedAt" DATETIME,
    "isDemo" BOOLEAN NOT NULL DEFAULT true,

    PRIMARY KEY ("nodeA", "nodeB"),
    CONSTRAINT "ExamMapping_nodeA_fkey" FOREIGN KEY ("nodeA") REFERENCES "SyllabusNode" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "ExamMapping_nodeB_fkey" FOREIGN KEY ("nodeB") REFERENCES "SyllabusNode" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_ExamMapping" ("nodeA", "nodeB", "relation", "reviewStatus") SELECT "nodeA", "nodeB", "relation", "reviewStatus" FROM "ExamMapping";
DROP TABLE "ExamMapping";
ALTER TABLE "new_ExamMapping" RENAME TO "ExamMapping";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
