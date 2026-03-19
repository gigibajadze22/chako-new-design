-- DropForeignKey
ALTER TABLE "Sold" DROP CONSTRAINT "Sold_product_id_fkey";

-- AddForeignKey
ALTER TABLE "Sold" ADD CONSTRAINT "Sold_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "Product"("product_id") ON DELETE CASCADE ON UPDATE CASCADE;
