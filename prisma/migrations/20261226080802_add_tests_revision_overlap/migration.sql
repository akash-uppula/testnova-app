/*
  Warnings:

  - You are about to drop the column `failedLoginAttempts` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `lockedUntil` on the `User` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Attempt" ADD COLUMN "deadlineAt" DATETIME;
ALTER TABLE "Attempt" ADD COLUMN "marksRight" REAL;
ALTER TABLE "Attempt" ADD COLUMN "marksWrong" REAL;

-- AlterTable
ALTER TABLE "SyllabusNode" ADD COLUMN "summaryHi" TEXT;
ALTER TABLE "SyllabusNode" ADD COLUMN "summaryTe" TEXT;

-- CreateTable
CREATE TABLE "LoginThrottle" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "failures" INTEGER NOT NULL DEFAULT 0,
    "lockedUntil" DATETIME
);

-- CreateTable
CREATE TABLE "ExamMapping" (
    "nodeA" TEXT NOT NULL,
    "nodeB" TEXT NOT NULL,
    "relation" TEXT NOT NULL,
    "reviewStatus" TEXT NOT NULL,

    PRIMARY KEY ("nodeA", "nodeB"),
    CONSTRAINT "ExamMapping_nodeA_fkey" FOREIGN KEY ("nodeA") REFERENCES "SyllabusNode" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "ExamMapping_nodeB_fkey" FOREIGN KEY ("nodeB") REFERENCES "SyllabusNode" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "RevisionItem" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "nodeId" TEXT NOT NULL,
    "streak" INTEGER NOT NULL DEFAULT 0,
    "dueAt" DATETIME NOT NULL,
    "snoozedUntil" DATETIME,
    "isDemo" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "RevisionItem_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "RevisionItem_nodeId_fkey" FOREIGN KEY ("nodeId") REFERENCES "SyllabusNode" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "RevisionEvent" (
    "userId" TEXT NOT NULL,
    "eventId" TEXT NOT NULL,
    "itemId" TEXT NOT NULL,
    "remembered" BOOLEAN NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY ("userId", "eventId"),
    CONSTRAINT "RevisionEvent_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "RevisionEvent_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "RevisionItem" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_AttemptItem" (
    "attemptId" TEXT NOT NULL,
    "questionId" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    "nodeId" TEXT NOT NULL,
    "correctIndex" INTEGER NOT NULL,
    "keyVersion" INTEGER NOT NULL,
    "chosen" INTEGER,
    "marked" BOOLEAN NOT NULL DEFAULT false,

    PRIMARY KEY ("attemptId", "questionId"),
    CONSTRAINT "AttemptItem_attemptId_fkey" FOREIGN KEY ("attemptId") REFERENCES "Attempt" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "AttemptItem_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "Question" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_AttemptItem" ("attemptId", "chosen", "correctIndex", "keyVersion", "nodeId", "position", "questionId") SELECT "attemptId", "chosen", "correctIndex", "keyVersion", "nodeId", "position", "questionId" FROM "AttemptItem";
DROP TABLE "AttemptItem";
ALTER TABLE "new_AttemptItem" RENAME TO "AttemptItem";
CREATE TABLE "new_User" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "email" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "emailVerifiedAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
INSERT INTO "new_User" ("createdAt", "email", "emailVerifiedAt", "id", "name", "passwordHash") SELECT "createdAt", "email", "emailVerifiedAt", "id", "name", "passwordHash" FROM "User";
DROP TABLE "User";
ALTER TABLE "new_User" RENAME TO "User";
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE INDEX "RevisionItem_userId_dueAt_idx" ON "RevisionItem"("userId", "dueAt");

-- CreateIndex
CREATE UNIQUE INDEX "RevisionItem_userId_nodeId_key" ON "RevisionItem"("userId", "nodeId");

-- CreateIndex
CREATE INDEX "RevisionEvent_userId_createdAt_idx" ON "RevisionEvent"("userId", "createdAt");
