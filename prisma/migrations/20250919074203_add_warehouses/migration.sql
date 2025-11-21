-- CreateTable
CREATE TABLE "public"."Warehouses" (
    "id" SERIAL NOT NULL,
    "ownerId" INTEGER NOT NULL,
    "addressId" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "isPrimary" BOOLEAN NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Warehouses_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "public"."Warehouses" ADD CONSTRAINT "Warehouses_addressId_fkey" FOREIGN KEY ("addressId") REFERENCES "public"."Address"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
