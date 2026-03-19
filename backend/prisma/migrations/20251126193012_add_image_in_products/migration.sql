/*
  Warnings:

  - You are about to drop the column `otpExpiry` on the `User` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Product" ADD COLUMN     "image" TEXT;

-- AlterTable
ALTER TABLE "User" DROP COLUMN "otpExpiry",
ADD COLUMN     "otpexpiry" TIMESTAMP(3),
ALTER COLUMN "otpCode" SET DATA TYPE TEXT;
