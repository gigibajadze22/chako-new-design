import { PrismaClient } from "@prisma/client";
import { AppError } from "../utils/errorhandler.js";

const prisma = new PrismaClient();


export const getmyOrders = async (req, res, next) => {
    try {
        const user_id = req.user.id;
        const orders = await prisma.sold.findMany({
            where: { user_id: Number(user_id) },
            include: { product: true },
        });
        res.status(200).json(orders);
    } catch (error) {
        console.error(error);
        return next(new AppError("Failed to retrieve orders", 500));
    }       
};

export const getAllOrders = async (req, res, next) => {
    try {
        const orders = await prisma.sold.findMany({
            include: { product: true, user: true },
        });
        res.status(200).json(orders);
    } catch (error) {
        console.error(error);
        return next(new AppError("Failed to retrieve all orders", 500));
    }
};

//admin change order status
export const updateOrderStatus = async (req, res, next) => {
    try {
        const { orderId } = req.params;
        const { status } = req.body;
        const updatedOrder = await prisma.sold.update({
            where: { id: Number(orderId) },
            data: { status },
        });
        res.status(200).json(updatedOrder);
    } catch (error) {
        console.error(error);
        return next(new AppError("Failed to update order status", 500));
    }
};

export const deleteOrder = async (req, res, next) => {
    try {
        const { orderId } = req.params;
        console.log("Authenticated User:", req.user);
        // 1. Find order first
        const order = await prisma.sold.findUnique({
            where: { id: Number(orderId) }
        });

        if (!order) {
            return next(new AppError("Order not found", 404));
        }

        // 2. Check permissions before deleting
        if (req.user.role !=='admin' && order.user_id !== req.user.id) {
            return next(new AppError("You are not authorized to delete this order", 403));
        }

        // 3. Now delete safely
        await prisma.sold.delete({
            where: { id: Number(orderId) }
        });

        res.status(200).json({ message: "Order deleted successfully" });

    } catch (error) {
        console.error(error);
        return next(new AppError("Failed to delete order", 500));
    }
};
