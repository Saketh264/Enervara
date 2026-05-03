import User from "../models/user.models.js";
import bcrypt from "bcryptjs";
import { generateOTP } from "../utils/otp.js";
import { sendOTP } from "../utils/mail.js";
import type { Request, Response } from "express";
import admin from "../utils/firebaseAdmin.js";
import { generateToken } from "../utils/jwt.js";

// ================= SIGNUP =================
export const signup = async (req: Request, res: Response) => {
  try {
    const { email, phone, firstName, lastName, password } = req.body;

    if (!email || !phone) {
      return res.status(400).json({ message: "Email and phone required" });
    }

    const existingUser = await User.findOne({
      $or: [{ email }, { phone }],
    });

    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    const otp = generateOTP();
    if (!password) {
        return res.status(400).json({ message: "Password required" });
}
    const hashedPassword = await bcrypt.hash(password, 10);
    const hashedOtp = await bcrypt.hash(otp, 10);

    await User.create({
      email,
      phone,
      firstName,
      lastName,
      password: hashedPassword,
      otp: hashedOtp,
      otpExpiry: new Date(Date.now() + 5 * 60 * 1000),
      isVerified: false,
    });

    await sendOTP(email, otp);

    res.json({ message: "OTP sent" });

  } catch (error) {
    console.error("Signup error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// ================= VERIFY SIGNUP OTP =================
export const verifySignupOTP = async (req: Request, res: Response) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({ message: "Email and OTP required" });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({ message: "User not found" });
    }

    if (!user.otp) {
      return res.status(400).json({ message: "OTP not found" });
    }

    const isValid = await bcrypt.compare(otp, user.otp);

    if (!isValid) {
      return res.status(400).json({ message: "Invalid OTP" });
    }

    if (!user.otpExpiry || user.otpExpiry < new Date()) {
      return res.status(400).json({ message: "OTP expired" });
    }

    user.isVerified = true;
    user.otp = "";
    user.otpExpiry = null;

    await user.save();

    const token = generateToken(user._id.toString());

    res.json({ token });

  } catch (error) {
    console.error("VERIFY SIGNUP OTP ERROR:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// ================= LOGIN =================
export const login = async (req: Request, res: Response) => {
  try {
    const { identifier, password } = req.body;

    if (!identifier || !password) {
      return res.status(400).json({ message: "Identifier and password required" });
    }

    const user = await User.findOne({
      $or: [{ email: identifier }, { phone: identifier }],
    });

    if (!user) {
      return res.status(400).json({ message: "User not found" });
    }

    if (!user.password) {
      return res.status(400).json({
        message: "Please login using OTP",
      });
    }

    const match = await bcrypt.compare(password, user.password);

    if (!match) {
      return res.status(400).json({ message: "Wrong password" });
    }

    const token = generateToken(user._id.toString());

    res.json({ token });

  } catch (error) {
    console.error("LOGIN ERROR:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// ================= SEND LOGIN OTP =================
export const sendLoginOTP = async (req: Request, res: Response) => {
  try {
    const { phone } = req.body;

    if (!phone) {
      return res.status(400).json({ message: "Phone required" });
    }

    const user = await User.findOne({ phone });

    if (!user) {
      return res.status(400).json({ message: "User not found" });
    }

    if (!user.email) {
      return res.status(400).json({ message: "Email not found" });
    }

    const otp = generateOTP();

    user.otp = await bcrypt.hash(otp, 10);
    user.otpExpiry = new Date(Date.now() + 5 * 60 * 1000);

    await user.save();

    await sendOTP(user.email, otp);

    res.json({ message: "OTP sent" });

  } catch (error) {
    console.error("SEND LOGIN OTP ERROR:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// ================= VERIFY LOGIN OTP =================
export const verifyLoginOTP = async (req: Request, res: Response) => {
  try {
    const { phone, otp } = req.body;

    if (!phone || !otp) {
      return res.status(400).json({ message: "Phone and OTP required" });
    }

    const user = await User.findOne({ phone });

    if (!user) {
      return res.status(400).json({ message: "User not found" });
    }

    if (!user.otp) {
      return res.status(400).json({ message: "OTP not found" });
    }

    const isValid = await bcrypt.compare(otp, user.otp);

    if (!isValid) {
      return res.status(400).json({ message: "Invalid OTP" });
    }

    const token = generateToken(user._id.toString());

    res.json({ token });

  } catch (error) {
    console.error("VERIFY LOGIN OTP ERROR:", error);
    res.status(500).json({ message: "Server error" });
  }
};
export const googleAuth = async (req: Request, res: Response) => {
  try {
    const { token } = req.body;

    if (!token) {
      return res.status(400).json({ message: "Token missing" });
    }

    const decoded = await admin.auth().verifyIdToken(token);

    const { email, name, uid } = decoded;

    if (!email) {
      return res.status(400).json({ message: "Email not found" });
    }

    let user = await User.findOne({ email });

    if (!user) {
      user = await User.create({
        email,
        firstName: name || "User",
        firebaseUID: uid,
        isVerified: true,
      });
    }

    const jwt = generateToken(user._id.toString());

    res.json({ token: jwt });

  } catch (err) {
    console.error("Google Auth Error:", err);
    res.status(500).json({ message: "Google authentication failed" });
  }
};