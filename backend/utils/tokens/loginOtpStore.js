import LoginEmailOtp from "../../models/LoginEmailOtp.js";

const OTP_TTL_SECONDS = 600;

export const saveLoginOtp = async (email, otp) => {
  const normalized = email.toLowerCase().trim();
  const expiresAt = new Date(Date.now() + OTP_TTL_SECONDS * 1000);
  await LoginEmailOtp.findOneAndUpdate(
    { email: normalized },
    { email: normalized, otp: otp.toString(), expiresAt },
    { upsert: true, new: true }
  );
};

export const getLoginOtp = async (email) => {
  const normalized = email.toLowerCase().trim();
  const now = new Date();
  const doc = await LoginEmailOtp.findOne({
    email: normalized,
    expiresAt: { $gt: now },
  });
  return doc?.otp ?? null;
};

export const deleteLoginOtp = async (email) => {
  const normalized = email.toLowerCase().trim();
  await LoginEmailOtp.deleteOne({ email: normalized });
};