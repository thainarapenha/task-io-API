-- Preserve the old task definition and turn each old startDate into its first occurrence.
ALTER TABLE "Task" ADD COLUMN "recurrenceIntervalWeeks" INTEGER;
ALTER TABLE "Task" ADD COLUMN "recurrenceStartDate" TIMESTAMP(3);
ALTER TABLE "Task" ADD COLUMN "isActive" BOOLEAN NOT NULL DEFAULT true;

CREATE TABLE "TaskOccurrence" (
  "id" TEXT NOT NULL,
  "taskId" TEXT NOT NULL,
  "scheduledDate" TIMESTAMP(3) NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'pending',
  "completedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "TaskOccurrence_pkey" PRIMARY KEY ("id")
);

UPDATE "Task" SET "recurrenceStartDate" = "startDate";
ALTER TABLE "Task" ALTER COLUMN "recurrenceStartDate" SET NOT NULL;

INSERT INTO "TaskOccurrence" ("id", "taskId", "scheduledDate", "status", "completedAt", "createdAt", "updatedAt")
SELECT md5(random()::text || clock_timestamp()::text || t."id"), t."id", t."startDate",
  CASE WHEN t."status" = 'completed' THEN 'completed' ELSE 'pending' END,
  NULL,
  t."createdAt", t."updatedAt"
FROM "Task" t;

-- The legacy weekly value maps to the new one-week interval. Other legacy values are unique tasks.
UPDATE "Task" SET "recurrenceIntervalWeeks" = CASE WHEN "recurrence" = 'weekly' THEN 1 ELSE NULL END;

ALTER TABLE "TaskOccurrence" ADD CONSTRAINT "TaskOccurrence_taskId_fkey"
  FOREIGN KEY ("taskId") REFERENCES "Task"("id") ON DELETE CASCADE ON UPDATE CASCADE;
CREATE UNIQUE INDEX "TaskOccurrence_taskId_scheduledDate_key" ON "TaskOccurrence" ("taskId", "scheduledDate");

ALTER TABLE "Task" DROP CONSTRAINT IF EXISTS "Task_createdByMemberId_fkey";
ALTER TABLE "Task" DROP COLUMN "createdByMemberId";
ALTER TABLE "Task" DROP COLUMN "createdByName";
ALTER TABLE "Task" DROP COLUMN "startDate";
ALTER TABLE "Task" DROP COLUMN "endDate";
ALTER TABLE "Task" DROP COLUMN "recurrence";
ALTER TABLE "Task" DROP COLUMN "status";
