import { PrismaClient } from "@prisma/client";
import { AppError } from "../utils/errorhandler.js";

const prisma = new PrismaClient();

// ✅ Add item to cart (JWT user) - უცვლელი
export const addToCart = async (req, res, next) => {
    try {
        const user_id = req.user.id; // JWT middleware
        const { product_id, quantity } = req.body;

        // შეამოწმე, არსებობს თუ არა უკვე
        const existingItem = await prisma.cartItem.findUnique({
            where: {
                user_id_product_id: {
                    user_id: Number(user_id),
                    product_id: Number(product_id),
                },
            },
        });

        if (existingItem) {
            const updatedItem = await prisma.cartItem.update({
                where: {
                    user_id_product_id: {
                        user_id: Number(user_id),
                        product_id: Number(product_id),
                    },
                },
                data: {
                    quantity: existingItem.quantity + Number(quantity),
                },
            });
            return res.status(200).json(updatedItem);
        }

        const cartItem = await prisma.cartItem.create({
            data: {
                user_id: Number(user_id),
                product_id: Number(product_id),
                quantity: Number(quantity),
            },
        });

        res.status(201).json(cartItem);
    } catch (error) {
        console.error(error);
        return next(new AppError("Failed to add item to cart", 500));
    }
};

// ✅ Get all cart items for logged-in user - უცვლელი
export const getCartItems = async (req, res, next) => {
    try {
        const user_id = req.user.id;

        const cartItems = await prisma.cartItem.findMany({
            where: { user_id: Number(user_id) },
            include: { product: true },
        });

        res.status(200).json(cartItems);
    } catch (error) {
        console.error(error);
        return next(new AppError("Failed to fetch cart items", 500));
    }
};

// ✅ Update cart item quantity - უცვლელი
export const updateCartItem = async (req, res, next) => {
    try {
        const user_id = req.user.id;
        const { id } = req.params;
        const { quantity } = req.body;
        const cartItem = await prisma.cartItem.findUnique({ where: { id: Number(id) } });
        if (!cartItem || cartItem.user_id !== user_id) {
            return next(new AppError("Cart item not found or forbidden", 404));
        }
        const updatedItem = await prisma.cartItem.update({
            where: { id: Number(id) },
            data: { quantity: Number(quantity) },
        });
        res.status(200).json(updatedItem);
    } catch (error) {
        console.error(error);
        return next(new AppError("Failed to update cart item", 500));
    }
};
// ✅ Remove cart item - უცვლელი
export const removeCartItem = async (req, res, next) => {
    try {
        const user_id = req.user.id;
        const { id } = req.params;

        const cartItem = await prisma.cartItem.findUnique({ where: { id: Number(id) } });
        if (!cartItem || cartItem.user_id !== user_id) {
            return next(new AppError("Cart item not found or forbidden", 404));
        }

        await prisma.cartItem.delete({ where: { id: Number(id) } });
        res.status(200).json({ message: "Cart item removed" });
    } catch (error) {
        console.error(error);
        return next(new AppError("Failed to remove cart item", 500));
    }
};

// 💳 ✅ Complete purchase (checkout) - განახლებული ვერსია
export const completePurchase = async (req, res, next) => {
    try {
        const user_id = req.user.id;
        const num_user_id = Number(user_id);

        // ⭐️⭐️⭐️ ახალი მონაცემების მიღება ⭐️⭐️⭐️
        const { phoneNumber, city, streetAddress } = req.body;

        // ⭐️⭐️⭐️ ვალიდაცია ⭐️⭐️⭐️
        if (!phoneNumber || !city || !streetAddress) {
            return next(new AppError("ტელეფონის ნომერი, ქალაქი და მისამართი სავალდებულოა.", 400));
        }

        // ტელეფონის ნომრის ვალიდაცია ქართული ფორმატით:
        // ვამოწმებთ, რომ იწყება +995-ით (ან 0-ით/5-ით) და შეიცავს მხოლოდ ციფრებს და + ნიშანს.
        const phoneRegex = /^((\+995|0|5)\d{8,9})$/; // +995555123456, 0555123456, 555123456
        if (!phoneRegex.test(phoneNumber.trim())) {
            return next(new AppError("ტელეფონის ნომერი არასწორ ფორმატშია. გამოიყენეთ მაგალითად: +9955XX XXX XXX ან 5XX XXX XXX.", 400));
        }
        // ⭐️⭐️⭐️ ვალიდაცია დასასრული ⭐️⭐️⭐️


        const cartItems = await prisma.cartItem.findMany({ 
            where: { user_id: num_user_id } 
        });

        if (cartItems.length === 0) {
            return next(new AppError("Cart is empty", 400));
        }

        // 1. მოამზადე მონაცემები Sold ცხრილში ჩასაწერად
        const soldData = cartItems.map(item => ({
            user_id: num_user_id,
            product_id: item.product_id,
            quantity: item.quantity,
            // ⭐️⭐️⭐️ ახალი ველების დამატება Sold-ში ⭐️⭐️⭐️
            phoneNumber: phoneNumber.trim(),
            city: city.trim(),
            streetAddress: streetAddress.trim(),
            // ⭐️⭐️⭐️⭐️⭐️⭐️⭐️⭐️⭐️⭐️⭐️⭐️⭐️⭐️⭐️⭐️
        }));
        
        // 2. ყველა ოპერაცია გაერთიანებულია ტრანზაქციაში
        await prisma.$transaction(async (prismaTx) => {
            
            // 2.1. ჩაწერე შეკვეთის დეტალები Sold ცხრილში (ისტორია)
            await prismaTx.sold.createMany({
                data: soldData,
            });

            // 2.2. შეამცირე პროდუქტის მარაგი
            const updateStockPromises = cartItems.map(item =>
                prismaTx.product.update({
                    where: { product_id: item.product_id },
                    data: {
                        stock: {
                            decrement: item.quantity,
                        },
                    },
                })
            );
            await Promise.all(updateStockPromises);

            // 2.3. გაასუფთავე კალათა
            await prismaTx.cartItem.deleteMany({ 
                where: { user_id: num_user_id } 
            });
        });

        res.status(200).json({ message: "Purchase completed successfully and saved to Sold history" });

    } catch (error) {
        console.error(error);
        if (error instanceof AppError) {
             return next(error);
        }
        return next(new AppError("Failed to complete purchase. Check log for details.", 500));
    }
};