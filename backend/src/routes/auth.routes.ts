import express from "express";
import { signup, login, verifyOTP,googleAuth,phoneAuth } from "../controllers/auth.controller.js";

const router = express.Router();

router.post("/signup", signup);
router.post("/verify-otp", verifyOTP);
router.post("/login", login);
router.post("/google", googleAuth);
router.post("/phone", phoneAuth);
console.log("Auth routes loaded");

export default router;