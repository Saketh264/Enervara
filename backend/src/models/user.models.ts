import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: false, // ✅ FIX
  },

  phone: {
    type: String,
    unique: true, 
  },

  password: {
    type: String,
  },

  name: {
    type: String,
  },

  isVerified: {
    type: Boolean,
    default: false,
  },

  otp: {
    type: String,
  },

  otpExpiry: {
    type: Date,
  },

  provider: {
    type: String,
    enum: ["email", "google", "phone"], // ✅ add phone
    default: "email",
  },
});

const User = mongoose.model("User", userSchema);

export default User;