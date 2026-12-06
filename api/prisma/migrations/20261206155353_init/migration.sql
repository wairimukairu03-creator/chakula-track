-- CreateEnum
CREATE TYPE "Role" AS ENUM ('COUNTY_OFFICIAL', 'WAREHOUSE_MANAGER', 'ENUMERATOR', 'DISTRIBUTION_CLERK');

-- CreateEnum
CREATE TYPE "DispatchStatus" AS ENUM ('IN_TRANSIT', 'RECEIVED', 'DISCREPANCY_FLAGGED');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "role" "Role" NOT NULL,
    "subCounty" TEXT NOT NULL DEFAULT 'Turkana Central',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Household" (
    "id" TEXT NOT NULL,
    "clientOfflineId" TEXT,
    "headName" TEXT NOT NULL,
    "nationalId" TEXT,
    "phone" TEXT NOT NULL,
    "subCounty" TEXT NOT NULL,
    "ward" TEXT NOT NULL,
    "headcount" INTEGER NOT NULL,
    "vulnerability" TEXT NOT NULL DEFAULT 'STANDARD',
    "qrToken" TEXT NOT NULL,
    "registeredBy" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Household_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "InventoryBatch" (
    "id" TEXT NOT NULL,
    "itemName" TEXT NOT NULL,
    "quantityBags" INTEGER NOT NULL,
    "unitCostKes" DOUBLE PRECISION NOT NULL,
    "warehouse" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "InventoryBatch_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Dispatch" (
    "id" TEXT NOT NULL,
    "itemName" TEXT NOT NULL,
    "dispatchedBags" INTEGER NOT NULL,
    "receivedBags" INTEGER,
    "destinationWard" TEXT NOT NULL,
    "status" "DispatchStatus" NOT NULL DEFAULT 'IN_TRANSIT',
    "dispatchedBy" TEXT NOT NULL,
    "verifiedBy" TEXT,
    "discrepancyNotes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Dispatch_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Distribution" (
    "id" TEXT NOT NULL,
    "householdId" TEXT NOT NULL,
    "cycleName" TEXT NOT NULL,
    "allocatedBags" INTEGER NOT NULL,
    "distributedBy" TEXT NOT NULL,
    "ward" TEXT NOT NULL,
    "collectedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Distribution_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Household_clientOfflineId_key" ON "Household"("clientOfflineId");

-- CreateIndex
CREATE UNIQUE INDEX "Household_nationalId_key" ON "Household"("nationalId");

-- CreateIndex
CREATE UNIQUE INDEX "Household_qrToken_key" ON "Household"("qrToken");

-- CreateIndex
CREATE UNIQUE INDEX "Distribution_householdId_cycleName_key" ON "Distribution"("householdId", "cycleName");

-- AddForeignKey
ALTER TABLE "Distribution" ADD CONSTRAINT "Distribution_householdId_fkey" FOREIGN KEY ("householdId") REFERENCES "Household"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
