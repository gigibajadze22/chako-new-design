import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import cors from 'cors';
import { AppError, handleError } from './utils/errorhandler.js';
import userRouter from './router/userRouter.js';
import authRouter from './router/authRouter.js';
import productRouter from './router/productRouter.js';
import cartRouter from './router/cartRouter.js';
import orderRouter from './router/orderRouter.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

app.use(cors({
    origin: "http://localhost:5173",
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
}));

app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/chako/users', userRouter);
app.use('/chako/auth', authRouter);
app.use('/chako/products', productRouter);
app.use('/chako/cart', cartRouter);
app.use('/chako/orders', orderRouter);


app.all(/.*/, (req, res, next) => {
    next(new AppError(`Can't find ${req.originalUrl} on this server!`, 404));
});

app.use(handleError);

export default app;