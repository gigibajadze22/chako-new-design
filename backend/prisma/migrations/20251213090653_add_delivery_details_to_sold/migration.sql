/*
  Warnings:

  - Added the required column `city` to the `Sold` table without a default value. This is not possible if the table is not empty.
  - Added the required column `phoneNumber` to the `Sold` table without a default value. This is not possible if the table is not empty.
  - Added the required column `streetAddress` to the `Sold` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Sold" ADD COLUMN     "city" TEXT NOT NULL,
ADD COLUMN     "phoneNumber" TEXT NOT NULL,
ADD COLUMN     "streetAddress" TEXT NOT NULL;
