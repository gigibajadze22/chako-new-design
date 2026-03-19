// Controller/productController.js

import { PrismaClient } from "@prisma/client";
import { AppError } from "../utils/errorhandler.js";
import { log } from "console";

const prisma = new PrismaClient();

// დამხმარე ფუნქცია დამატებითი სურათების შესანახად
const saveAdditionalImages = async (productId, files) => {
    if (!files || files.length === 0) return;

    const imagesToCreate = files.map((file, index) => ({
        product_id: productId,
        image_path: file.path,
        display_order: index + 1,
    }));

    await prisma.productImage.createMany({
        data: imagesToCreate,
    });
};


export const getProducts = async (req, res, next) => {
    try {
        const products = await prisma.product.findMany({
            // ⭐️⭐️⭐️ დამატებითი სურათების ჩართვა ⭐️⭐️⭐️
            include: { images: { orderBy: { display_order: 'asc' } } } 
        });
        res.status(200).json(products);
    } catch (error) {
        return next(new AppError("Failed to fetch products", 500));
    }
}

// ===================================
// CREATE PRODUCT
// ===================================
export const createProduct = async (req, res, next) => {
    try {
        const { product_name, price, category, stock } = req.body;
        
        // ფაილების ამოღება productUpload-დან
        const mainImageFile = req.files.image ? req.files.image[0] : null;
        const additionalImagesFiles = req.files.additional_images || [];

        // ⭐️⭐️⭐️ ვალიდაცია: მინიმუმ 2 დამატებითი სურათი ⭐️⭐️⭐️
        if (additionalImagesFiles.length < 2) {
            return next(new AppError("Minimum 2 additional images are required.", 400));
        }

        if (!product_name || !price || !category || !stock || !mainImageFile) {
            return next(new AppError("Missing required product fields: main image and all text fields are needed.", 400));
        }

        const parsedPrice = parseInt(price);
        const parsedStock = parseInt(stock);

        if (isNaN(parsedPrice) || isNaN(parsedStock)) {
            return next(new AppError("Price and stock must be valid whole numbers.", 400));
        }

        const newProduct = await prisma.product.create({
            data: {
                product_name,
                price: parsedPrice,
                category,
                stock: parsedStock,
                image: mainImageFile.path, 
            },
        });

        await saveAdditionalImages(newProduct.product_id, additionalImagesFiles);
        
        const productWithImages = await prisma.product.findUnique({
            where: { product_id: newProduct.product_id },
            include: { images: { orderBy: { display_order: 'asc' } } }
        });

        res.status(201).json(productWithImages);
    } catch (error) {
        console.error(error); 
        return next(new AppError("Failed to create product due to an internal error.", 500)); 
    }
};

// ===================================
// UPDATE PRODUCT
// ===================================
export const updateProduct = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { product_name, price, category, stock } = req.body;
        
        const mainImageFile = req.files.image ? req.files.image[0] : null;
        const additionalImagesFiles = req.files.additional_images || [];
        
        const updatedData = {
            product_name,
            price: price ? parseInt(price) : undefined,
            category,
            stock: stock ? parseInt(stock) : undefined,
        };
        
        if (mainImageFile) updatedData.image = mainImageFile.path;
        
        const updatedProduct = await prisma.product.update({
            where: { product_id: parseInt(id) },
            data: updatedData,
            include: { images: true }
        });
        
        // თუ აიტვირთა დამატებითი სურათები, ვშლით ძველებს და ვინახავთ ახლებს
        if (additionalImagesFiles.length > 0) {
            // ⭐️⭐️⭐️ ვალიდაცია: თუ განახლდება, მინიმუმ 2 უნდა იყოს ⭐️⭐️⭐️
             if (additionalImagesFiles.length < 2) {
                return next(new AppError("If uploading new additional images, minimum 2 are required.", 400));
            }
             // ვშლით ძველ დამატებით სურათებს
            await prisma.productImage.deleteMany({
                where: { product_id: parseInt(id) },
            });
            // ვინახავთ ახალ დამატებით სურათებს
            await saveAdditionalImages(updatedProduct.product_id, additionalImagesFiles);
        }
        
        const productWithImages = await prisma.product.findUnique({
            where: { product_id: updatedProduct.product_id },
            include: { images: { orderBy: { display_order: 'asc' } } }
        });

        res.status(200).json(productWithImages);
    } catch (error) {
        log(error);
        return next(new AppError("Failed to update product", 500));
    }   
};

// ===================================
// DELETE PRODUCT
// ===================================
export const deleteProduct = async (req, res, next) => {
    try {
        const { id } = req.params;
        // ProductImage-ის წაშლა ავტომატურად მოხდება (onDelete: Cascade)
        await prisma.product.delete({
            where: { product_id: parseInt(id) },
        });
        res.status(204).json({});
    } catch (error) {
        console.log("DELETE ERROR:", error);
        return next(new AppError("Failed to delete product", 500));
    }
};

// ===================================
// GET PRODUCT BY ID
// ===================================
export const getProductById = async (req, res, next) => {
    try {
        const { id } = req.params;
        const product = await prisma.product.findUnique({
            where: { product_id: parseInt(id) },
            // ⭐️⭐️⭐️ სურათების ჩართვა ⭐️⭐️⭐️
            include: { images: { orderBy: { display_order: 'asc' } } }
        });
        if (!product) {
            return next(new AppError("Product not found", 404));
        }
        res.status(200).json(product);
    } catch (error) {
        return next(new AppError("Failed to fetch product", 500));
    }   
};

// ===================================
// BUY PRODUCT
// ===================================
export const buyProduct = async (req, res, next) => {
    try {
        const { id } = req.params; // product_id
        const { quantity } = req.body;

        // JWT middleware უნდა ჩასვათ req.user
        const userId = req.user?.id;
        if (!userId) return next(new AppError("User not found", 401));

        // ვამოწმებთ პროდუქტის არსებობას
        const product = await prisma.product.findUnique({
            where: { product_id: parseInt(id) },
        });
        if (!product) return next(new AppError("Product not found", 404));

        // ვამოწმებთ stock-ს
        if (product.stock < quantity) return next(new AppError("Insufficient stock", 400));

        // Transaction: stock update + Sold create relation-ებით
        const [updatedProduct, soldRecord] = await prisma.$transaction([
            prisma.product.update({
                where: { product_id: parseInt(id) },
                data: { stock: product.stock - quantity },
            }),
            prisma.sold.create({
                data: {
                    user: { connect: { user_id: userId } },      // User relation
                    product: { connect: { product_id: parseInt(id) } }, // Product relation
                    quantity: quantity,
                },
            }),
        ]);

        res.status(200).json({
            message: "Purchase successful",
            product: updatedProduct,
            sold: soldRecord,
        });

    } catch (error) {
        console.error(error);
        return next(new AppError("Failed to process purchase", 500));
    }
};


// productController.js-ის ბოლოში:

export const getSettings = async (req, res) => {
  try {
    const { key } = req.params;
    const settings = await prisma.siteSettings.findUnique({
      where: { key: key }
    });
    res.json(settings ? JSON.parse(settings.value) : {});
  } catch (error) {
    res.status(500).json({ error: "შეცდომა მონაცემების წამოღებისას" });
  }
};

export const updateSettings = async (req, res) => {
  try {
    const { key } = req.params;
    const { data } = req.body;

    await prisma.siteSettings.upsert({
      where: { key: key },
      update: { value: JSON.stringify(data) },
      create: { key: key, value: JSON.stringify(data) },
    });

    res.json({ message: "პარამეტრები წარმატებით განახლდა" });
  } catch (error) {
    res.status(500).json({ error: "შეცდომა შენახვისას" });
  }
};