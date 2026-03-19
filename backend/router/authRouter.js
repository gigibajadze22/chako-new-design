import express from 'express';

import { signup,login,forgotPassword ,resetPassword} from '../Controller/authController.js';

const authRouter = express.Router();

authRouter.route('/signup').post(signup);
authRouter.route('/login').post(login);
authRouter.route('/forgot-password').post(forgotPassword);
authRouter.route('/reset-password').post(resetPassword);
export default authRouter;