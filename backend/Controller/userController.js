import { PrismaClient } from "@prisma/client"
import jwt from "jsonwebtoken";
const prisma = new PrismaClient();
import {AppError} from "../utils/errorhandler.js";

export const getUsers = async (req, res,next) => {
  try {
    const users = await prisma.user.findMany({});
    res.status(200).json(users);
  }catch (error) {
    return next(new AppError("Failed to fetch users", 500));
  }};

export const myProfile = async (req, res,next) => {
  try {
    const userId = req.user.id;
    const user = await prisma.user.findUnique({
      where: { user_id: userId },
    });
    res.status(200).json(user);
  } catch (error) {
    return next(new AppError("Failed to fetch profile", 500));
  }};
