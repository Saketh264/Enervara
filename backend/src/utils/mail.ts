import nodemailer from "nodemailer";

export const sendOTP = async (email: string, otp: string) => {
  try {
    // ✅ Debug env (remove later)
    console.log("EMAIL:", process.env.EMAIL);
    console.log("EMAIL_PASS:", process.env.EMAIL_PASS);

    // ✅ Better transporter config
    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 587,
      secure: false,
      auth: {
        user: process.env.EMAIL,
        pass: process.env.EMAIL_PASS,
      },
    });

    // ✅ Send mail
    const info = await transporter.sendMail({
      from: `"Enervara" <${process.env.EMAIL}>`,
      to: email,
      subject: "Your OTP Code",
      text: `Your OTP is ${otp}`,
    });

    // ✅ Success log
    console.log("✅ MAIL SENT:", info);

  } catch (error) {
    console.error("❌ MAIL ERROR:", error);
    throw new Error("Failed to send OTP email");
  }
};