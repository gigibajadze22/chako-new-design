/*
  Warnings:

  - You are about to drop the column `stack` on the `product` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "product" DROP COLUMN "stack",
ADD COLUMN     "stock" INTEGER NOT NULL DEFAULT 0;
