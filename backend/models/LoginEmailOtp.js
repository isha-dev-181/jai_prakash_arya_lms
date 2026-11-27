import mongoose from "mongoose";

const loginEmailOtpSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    otp: {
      type: String,
      required: true,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
  },
  { timestamps: true }
);

loginEmailOtpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const LoginEmailOtp = mongoose.model("LoginEmailOtp", loginEmailOtpSchema);

export default LoginEmailOtp;