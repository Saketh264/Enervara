import User from "../models/user.models.js";
import bcrypt from "bcryptjs";
import { generateOTP } from "../utils/otp.js";
import { sendOTP } from "../utils/mail.js";
import { generateToken } from "../utils/jwt.js";
import type { Request, Response } from "express";
import admin from "../utils/firebaseAdmin.js";

// TYPES
interface SignupBody {
  email: string;
  password: string;
}

interface VerifyOtpBody {
  email: string;
  otp: string;
}

interface LoginBody {
  email: string;
  password: string;
}

// ================= SIGNUP =================
export const signup = async (
  req: Request<{}, {}, SignupBody>,
  res: Response
) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password required" });
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const otp = generateOTP();
    const hashedOtp = await bcrypt.hash(otp, 10);

    await User.create({
      email,
      password: hashedPassword,
      otp: hashedOtp,
      otpExpiry: new Date(Date.now() + 5 * 60 * 1000),
      isVerified: false,
      provider: "email", // ✅ important
    });

    await sendOTP(email, otp);

    res.json({ message: "OTP sent to email" });

  } catch (error) {
    console.error("Signup error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// ================= VERIFY OTP =================
export const verifyOTP = async (
  req: Request<{}, {}, VerifyOtpBody>,
  res: Response
) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({ message: "Email and OTP are required" });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({ message: "User not found" });
    }

    if (!user.otp) {
      return res.status(400).json({ message: "OTP not found" });
    }

    const isOtpValid = await bcrypt.compare(otp, user.otp);

    if (!isOtpValid) {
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
    console.error("VERIFY OTP ERROR:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// ================= LOGIN =================
export const login = async (
  req: Request<{}, {}, LoginBody>,
  res: Response
) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password required" });
    }
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({ message: "User not found" });
    }
    if (!user.password) {
      return res.status(400).json({
        message: "Please login using Google",
      });
    }

    if (!user.isVerified) {
      return res.status(400).json({
        message: "Please verify OTP first",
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

// ================= GOOGLE AUTH =================
export const googleAuth = async (req: Request, res: Response) => {
  try {
    const { token } = req.body;

    if (!token) {
      return res.status(400).json({ message: "Token missing" });
    }

    // ✅ Verify Firebase token
    const decoded = await admin.auth().verifyIdToken(token);

    const { email, name } = decoded;

    if (!email) {
      return res.status(400).json({ message: "No email from Google" });
    }

    let user = await User.findOne({ email });

    if (!user) {
      // ✅ New Google user
      user = await User.create({
        email,
        name,
        isVerified: true,
        provider: "google",
      });
    } else {
      // ✅ Existing user (merge case)
      user.isVerified = true;

      if (!user.provider) {
        user.provider = "google";
      }

      await user.save();
    }

    const jwtToken = generateToken(user._id.toString());

    res.json({ token: jwtToken });

  } catch (error) {
    console.error("GOOGLE AUTH ERROR:", error);
    res.status(401).json({ message: "Invalid Google token" });
  }
};
export const phoneAuth = async (req: Request, res: Response) => {
  try {
    const { token } = req.body;

    if (!token) {
      return res.status(400).json({ message: "Token missing" });
    }

    // ✅ Verify Firebase token
    const decoded = await admin.auth().verifyIdToken(token);

    const { phone_number } = decoded as any;

    if (!phone_number) {
      return res.status(400).json({ message: "No phone number found" });
    }

    let user = await User.findOne({ phone: phone_number });

    if (!user) {
      user = await User.create({
        phone: phone_number,
        isVerified: true,
        provider: "phone",
      });
    } else {
      user.isVerified = true;

      if (!user.provider) {
        user.provider = "phone";
      }

      await user.save();
    }

    const jwtToken = generateToken(user._id.toString());

    res.json({ token: jwtToken });

  } catch (error) {
    console.error("PHONE AUTH ERROR:", error);
    res.status(401).json({ message: "Invalid phone token" });
  }
};