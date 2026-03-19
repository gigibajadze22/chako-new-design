import express from 'express';
import { auth } from '../middleware/auth.js';
import {addToCart, getCartItems,updateCartItem,removeCartItem,completePurchase} from '../Controller/cartController.js';
const cartRouter = express.Router();

cartRouter.route('/add').post(auth,addToCart)
cartRouter.route('/').get(auth,getCartItems);
cartRouter.route('/:id').put(auth,updateCartItem).delete(auth,removeCartItem);
cartRouter.route('/checkout').post(auth,completePurchase);


export default cartRouter;