import AccessTokenBlacklist from "../../models/AccessTokenBlacklist.js";
import UserActiveAccessToken from "../../models/UserActiveAccessToken.js";

const toPlatformKey = (platform) => (platform === "web" ? "web" : "app");

export const storeAccessTokenForUser = async (
  userId,
  token,
  expMs,
  platform = "web"
) => {
  const platformKey = toPlatformKey(platform);
  await UserActiveAccessToken.create({
    userId,
    platform: platformKey,
    token,
    expiresAt: new Date(expMs),
  });
};

export const getAllAccessTokensForUser = async (userId, platform = "web") => {
  const platformKey = toPlatformKey(platform);
  const now = new Date();
  const docs = await UserActiveAccessToken.find({
    userId,
    platform: platformKey,
    expiresAt: { $gt: now },
  }).select("token");
  return docs.map((d) => d.token);
};

export const cleanupExpiredAccessTokensForUser = async (
  userId,
  platform = "web"
) => {
  const platformKey = toPlatformKey(platform);
  const now = new Date();
  await UserActiveAccessToken.deleteMany({
    userId,
    platform: platformKey,
    expiresAt: { $lte: now },
  });
};

export const clearAccessTokensForUser = async (userId, platform = "web") => {
  const platformKey = toPlatformKey(platform);
  await UserActiveAccessToken.deleteMany({ userId, platform: platformKey });
};

export const clearAllAccessTokensForUser = async (userId) => {
  await UserActiveAccessToken.deleteMany({ userId });
};

export const blacklistAccessToken = async (token, exp) => {
  const ttl = Math.floor((exp - Date.now()) / 1000);
  if (ttl <= 0) return;

  const expiresAt = new Date(exp);
  await AccessTokenBlacklist.findOneAndUpdate(
    { token },
    { token, expiresAt },
    { upsert: true, new: true }
  );
};

export const isAccessTokenBlacklisted = async (token, _user) => {
  const now = new Date();
  const doc = await AccessTokenBlacklist.findOne({
    token,
    expiresAt: { $gt: now },
  });
  return !!doc;
};