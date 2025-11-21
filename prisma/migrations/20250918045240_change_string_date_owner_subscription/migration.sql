-- AlterTable
ALTER TABLE "public"."OwnerSubscription" ALTER COLUMN "startedAt" SET DATA TYPE TEXT,
ALTER COLUMN "expiredAt" DROP NOT NULL,
ALTER COLUMN "expiredAt" SET DATA TYPE TEXT;
