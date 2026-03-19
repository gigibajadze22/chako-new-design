import express from 'express'
import {getUsers,myProfile} from '../Controller/userController.js'
import { auth } from '../middleware/auth.js'

const userRouter = express.Router()

userRouter.route('/').get(getUsers)
userRouter.route('/myprofile').get(auth,myProfile)
export default userRouter