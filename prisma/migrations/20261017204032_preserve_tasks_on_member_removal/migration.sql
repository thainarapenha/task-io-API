-- DropForeignKey
ALTER TABLE "Task" DROP CONSTRAINT "Task_createdByMemberId_fkey";

-- DropForeignKey
ALTER TABLE "Task" DROP CONSTRAINT "Task_responsibleMemberId_fkey";

-- AlterTable
ALTER TABLE "Task" ADD COLUMN     "createdByName" TEXT,
ALTER COLUMN "responsibleMemberId" DROP NOT NULL,
ALTER COLUMN "createdByMemberId" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "Task" ADD CONSTRAINT "Task_responsibleMemberId_fkey" FOREIGN KEY ("responsibleMemberId") REFERENCES "ApartmentMember"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Task" ADD CONSTRAINT "Task_createdByMemberId_fkey" FOREIGN KEY ("createdByMemberId") REFERENCES "ApartmentMember"("id") ON DELETE SET NULL ON UPDATE CASCADE;
