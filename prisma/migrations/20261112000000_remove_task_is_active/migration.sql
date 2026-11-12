-- Remove data created by the former task deactivation flow.
DELETE FROM "TaskOccurrence"
WHERE "taskId" IN (
  SELECT "id"
  FROM "Task"
  WHERE "isActive" = false
);

DELETE FROM "Task"
WHERE "isActive" = false;

DROP INDEX IF EXISTS "Task_apartmentId_isActive_idx";

ALTER TABLE "Task" DROP COLUMN "isActive";
