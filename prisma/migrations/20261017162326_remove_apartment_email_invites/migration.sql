/*
  Warnings:

  - You are about to drop the `ApartmentInvite` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "ApartmentInvite" DROP CONSTRAINT "ApartmentInvite_apartmentId_fkey";

-- DropForeignKey
ALTER TABLE "ApartmentInvite" DROP CONSTRAINT "ApartmentInvite_invitedByMemberId_fkey";

-- DropTable
DROP TABLE "ApartmentInvite";

-- DropEnum
DROP TYPE "ApartmentInviteStatus";
