/*
  Warnings:

  - You are about to drop the column `ownerId` on the `User` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[userId]` on the table `Owner` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `userId` to the `Owner` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "public"."User" DROP CONSTRAINT "User_ownerId_fkey";

-- DropIndex
DROP INDEX "public"."User_ownerId_key";

-- AlterTable
ALTER TABLE "public"."Owner" ADD COLUMN     "userId" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "public"."User" DROP COLUMN "ownerId";

-- CreateIndex
CREATE UNIQUE INDEX "Owner_userId_key" ON "public"."Owner"("userId");

-- AddForeignKey
ALTER TABLE "public"."Owner" ADD CONSTRAINT "Owner_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
