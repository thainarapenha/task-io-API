-- Add task snapshots before allowing the original task to be deleted.
ALTER TABLE "TaskOccurrence"
  ADD COLUMN "apartmentId" TEXT,
  ADD COLUMN "taskDescription" TEXT,
  ADD COLUMN "taskRoom" TEXT,
  ADD COLUMN "responsibleMemberIdSnapshot" TEXT,
  ADD COLUMN "responsibleUserIdSnapshot" TEXT,
  ADD COLUMN "responsibleNameSnapshot" TEXT;

UPDATE "TaskOccurrence" AS occurrence
SET
  "apartmentId" = task."apartmentId",
  "taskDescription" = task."description",
  "taskRoom" = task."room",
  "responsibleMemberIdSnapshot" = member."id",
  "responsibleUserIdSnapshot" = member."userId",
  "responsibleNameSnapshot" = app_user."name"
FROM "Task" AS task
LEFT JOIN "ApartmentMember" AS member ON member."id" = task."responsibleMemberId"
LEFT JOIN "User" AS app_user ON app_user."id" = member."userId"
WHERE occurrence."taskId" = task."id";

ALTER TABLE "TaskOccurrence"
  DROP CONSTRAINT "TaskOccurrence_taskId_fkey";

ALTER TABLE "TaskOccurrence"
  ALTER COLUMN "taskId" DROP NOT NULL,
  ALTER COLUMN "apartmentId" SET NOT NULL,
  ALTER COLUMN "taskDescription" SET NOT NULL,
  ALTER COLUMN "taskRoom" SET NOT NULL;

ALTER TABLE "TaskOccurrence"
  ADD CONSTRAINT "TaskOccurrence_taskId_fkey"
  FOREIGN KEY ("taskId") REFERENCES "Task"("id") ON DELETE SET NULL ON UPDATE CASCADE;

CREATE INDEX "TaskOccurrence_apartmentId_status_idx"
  ON "TaskOccurrence" ("apartmentId", "status");
