-- CreateEnum
CREATE TYPE "public"."StaffRole" AS ENUM ('MANAGER', 'ASSISTANT', 'PIC');

-- CreateTable
CREATE TABLE "public"."Staffs" (
    "id" SERIAL NOT NULL,
    "ownerId" INTEGER NOT NULL,
    "userId" INTEGER NOT NULL,
    "role" "public"."StaffRole" NOT NULL DEFAULT 'MANAGER',
    "permission" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Staffs_pkey" PRIMARY KEY ("id")
);
