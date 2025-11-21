/*
  Warnings:

  - You are about to drop the column `permission` on the `Staffs` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "public"."Staffs" DROP COLUMN "permission",
ADD COLUMN     "permissions" JSONB;
