import { PrismaClient } from "@prisma/client";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { AppError } from "../utils/errorhandler.js"; // დავუშვათ, რომ ეს ფაილი არსებობს
import dotenv from "dotenv";
import nodemailer from "nodemailer";

dotenv.config();
const prisma = new PrismaClient();

export const signup = async (req, res, next) => {
  const { username, email, password } = req.body;

  try {
    // 1. შემოწმება უკვე არსებულ მომხმარებელზე
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return next(new AppError("User with this email already exists!", 409)); // 409 Conflict
    }

    const hashPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        username: username,
        email: email,
        password: hashPassword,
        role: "user",
      },
    });

    res.status(201).json({
      message: "User created successfully",
      user,
    });

  } catch (error) {
    console.log(error);
    return next(new AppError("Failed to create user!", 500));
  }
};

export const login = async (req, res, next) => {
  const { email, password } = req.body;
console.log("--- LOGIN ATTEMPT ---");
  console.log("Incoming email:", email);
  console.log("Incoming password (raw):", password);
  try {

    console.log("Attempting database query...");

    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return next(new AppError("User not found", 404));
    }

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      return next(new AppError("Invalid password", 401));
    }

    const token = jwt.sign(
      { id: user.user_id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "30d" }
    );

    // ✅ შესწორება: Role-ის დამატება პასუხში
    res.status(200).json({
      message: "Login successful",
      token,
      role: user.role, 
      username: user.username,
      email: user.email,
    });

  } catch (error) {
    console.log(error);
    return next(new AppError("Failed to login", 500));
  }
};

export const forgotPassword = async (req, res, next) => {
  const { email } = req.body;
  try {
    const user = await prisma.user.findUnique({
      where: { email },
    });
    if (!user) {
      return next(new AppError("User not found", 404));
    }

    // OTP შექმნა
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpiry = new Date(Date.now() + 15 * 60 * 1000);

    // HTML შაბლონი ელ.ფოსტისთვის
    const htmlContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; border: 1px solid #ddd; padding: 20px; border-radius: 10px;">
        <div style="background-color: #2b00ff; color: white; padding: 10px; text-align: center; border-radius: 8px 8px 0 0;">
          <h1 style="margin: 0; font-size: 24px;">CHAKO - პაროლის აღდგენა</h1>
        </div>
        <div style="padding: 20px; text-align: center;">
          <p style="font-size: 16px; color: #333;">გამარჯობა!</p>
          <p style="font-size: 16px; color: #333;">თქვენ მოითხოვეთ პაროლის აღდგენა.</p>
          <p style="font-size: 18px; color: #555; margin: 25px 0;">თქვენი ერთჯერადი კოდი (OTP) არის:</p>
          <div style="background-color: #f0f0f0; border: 2px dashed #2b00ff; padding: 15px; display: inline-block; border-radius: 5px;">
            <strong style="font-size: 32px; color: #333; letter-spacing: 5px;">${otpCode}</strong>
          </div>
          <p style="font-size: 14px; color: #777; margin-top: 25px;">ეს კოდი მოქმედებს 15 წუთის განმავლობაში. გთხოვთ, არავის გაუზიაროთ იგი.</p>
        </div>
        <div style="text-align: center; margin-top: 30px; padding-top: 10px; border-top: 1px solid #eee; font-size: 12px; color: #999;">
          <p>&copy; ${new Date().getFullYear()} CHAKO. ყველა უფლება დაცულია.</p>
        </div>
      </div>
    `;

    // ელ.ფოსტის გაგზავნა
    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: "CHAKO - პაროლის აღდგენის OTP",
      text: `Your OTP code for password reset is: ${otpCode}. It is valid for 15 minutes.`,
      html: htmlContent, // დამატებულია HTML შაბლონი
    };
    await transporter.sendMail(mailOptions);

    // მონაცემთა ბაზის განახლება
    await prisma.user.update({
      where: { email },
      data: {
        otpCode: otpCode,
        otpexpiry: otpExpiry,
      },
    });

    res.status(200).json({
      message: "Password reset OTP has been sent to your email",
    });
  } catch (error) {
    console.log(error);
    return next(new AppError("Failed to process forgot password", 500));
  }
};
export const resetPassword = async (req, res, next) => {
  const { email, otpCode, newPassword } = req.body;
  try {
    const user = await prisma.user.findUnique({
      where: { email },
    });
    if (!user) {
      return next(new AppError("User not found", 404));
    }
    if (user.otpCode !== otpCode || new Date() > user.otpexpiry) {
      return next(new AppError("Invalid or expired OTP", 400));
    }
    const hashPassword = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({
      where: { email },
      data: {
        password: hashPassword,
        otpCode: null,
        otpexpiry: null,
      },
    });
    res.status(200).json({
      message: "Password has been reset successfully",
    });
  } catch (error) {
    console.log(error);
    return next(new AppError("Failed to reset password", 500));
  }
};

