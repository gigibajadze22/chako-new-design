// orderRouter.js (განახლებული)

import express from "express";
import {auth, isAdmin} from "../middleware/auth.js";
import { getmyOrders,getAllOrders,updateOrderStatus,deleteOrder } from "../Controller/orderController.js";


const orderRouter = express.Router();

orderRouter.route("/myorders").get(auth, getmyOrders);
orderRouter.route("/all").get(auth, isAdmin, getAllOrders); // ✅ შევცვალეთ /allorders -> /all
orderRouter.route("/status/:orderId").put(auth, isAdmin, updateOrderStatus); // 💡 სტატუსის განახლების PUT მეთოდს დავამატე პრეფიქსი /status, რომ არ შეეჯახოს წაშლის DELETE მეთოდს
orderRouter.route("/:orderId").delete(auth,deleteOrder);


export default orderRouter;