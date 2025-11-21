/*
  Warnings:

  - The `expiredAt` column on the `OwnerSubscription` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - Changed the type of `startedAt` on the `OwnerSubscription` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- AlterTable
ALTER TABLE "public"."OwnerSubscription" DROP COLUMN "startedAt",
ADD COLUMN     "startedAt" TIMESTAMP(3) NOT NULL,
DROP COLUMN "expiredAt",
ADD COLUMN     "expiredAt" TIMESTAMP(3);
