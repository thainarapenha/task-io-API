-- CreateEnum
CREATE TYPE "ApartmentMemberRole" AS ENUM ('admin', 'member');

-- CreateEnum
CREATE TYPE "ApartmentInviteStatus" AS ENUM ('pending', 'accepted', 'rejected', 'revoked');

-- AlterTable
ALTER TABLE "ApartmentMember" ADD COLUMN     "role" "ApartmentMemberRole" NOT NULL DEFAULT 'member';

-- Assign admin role to the earliest member of each apartment.
WITH first_members AS (
    SELECT DISTINCT ON ("apartmentId") "id"
    FROM "ApartmentMember"
    ORDER BY "apartmentId", "createdAt" ASC, "id" ASC
)
UPDATE "ApartmentMember"
SET "role" = 'admin'
WHERE "id" IN (
    SELECT "id"
    FROM first_members
);

-- Ensure each apartment has at most one admin.
CREATE UNIQUE INDEX "ApartmentMember_one_admin_per_apartment_key"
ON "ApartmentMember" ("apartmentId")
WHERE "role" = 'admin';

-- CreateTable
CREATE TABLE "ApartmentInvite" (
    "id" TEXT NOT NULL,
    "apartmentId" TEXT NOT NULL,
    "invitedByMemberId" TEXT,
    "email" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "status" "ApartmentInviteStatus" NOT NULL DEFAULT 'pending',
    "expiresAt" TIMESTAMP(3),
    "acceptedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ApartmentInvite_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ApartmentInvite_token_key" ON "ApartmentInvite"("token");

-- CreateIndex
CREATE INDEX "ApartmentInvite_apartmentId_email_status_idx" ON "ApartmentInvite"("apartmentId", "email", "status");

-- AddForeignKey
ALTER TABLE "ApartmentInvite" ADD CONSTRAINT "ApartmentInvite_apartmentId_fkey" FOREIGN KEY ("apartmentId") REFERENCES "Apartment"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ApartmentInvite" ADD CONSTRAINT "ApartmentInvite_invitedByMemberId_fkey" FOREIGN KEY ("invitedByMemberId") REFERENCES "ApartmentMember"("id") ON DELETE SET NULL ON UPDATE CASCADE;
