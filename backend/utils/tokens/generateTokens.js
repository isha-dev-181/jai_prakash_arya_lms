import jwt from "jsonwebtoken";
import crypto from "crypto";
import UserRefreshToken from "../../models/UserRefreshToken.js";
import { ServerConfig } from "../../config/server.config.js";
import {
  storeAccessTokenForUser,
  getAllAccessTokensForUser,
  cleanupExpiredAccessTokensForUser,
  clearAccessTokensForUser,
  blacklistAccessToken,
  isAccessTokenBlacklisted,
} from "./accessTokenStore.js";

const getTokenExp = (token) => {
  try {
    const decoded = jwt.decode(token);
    return decoded?.exp ? decoded.exp * 1000 : null;
  } catch {
    return null;
  }
};

const generateTokens = async (
  user,
  platform = "web",
  deviceId = null,
  isRefresh = false,
  preserveExistingSessions = false
) => {
  try {
    if (!user || !user._id) {
      throw new Error("User object is missing or invalid");
    }

    const payload = { _id: user._id, roles: user.role || user.roles, platform, deviceId };

    const accessSecret = process.env.JWT_ACCESS_TOKEN_SECRET_KEY || process.env.JWT_ACCESS_SECRET;
    const refreshSecret = process.env.JWT_REFRESH_TOKEN_SECRET_KEY;

    if (!accessSecret || !refreshSecret) {
      throw new Error("JWT secrets are not defined in environment variables");
    }

    const jti = crypto.randomUUID();
    const accessToken = jwt.sign({ ...payload, jti }, accessSecret, { expiresIn: '10y' });
    const refreshToken = jwt.sign({ ...payload, jti: crypto.randomUUID() }, refreshSecret, { expiresIn: '10y' });

    const decodedAccess = jwt.decode(accessToken);
    const decodedRefresh = jwt.decode(refreshToken);

    const accessTokenExp = decodedAccess?.exp ? decodedAccess.exp * 1000 : Date.now() + 1000 * 60 * 60 * 24 * 365 * 10;
    const refreshTokenExp = decodedRefresh?.exp ? decodedRefresh.exp * 1000 : Date.now() + 1000 * 60 * 60 * 24 * 365 * 10;

    await UserRefreshToken.findOneAndUpdate(
      { token: refreshToken },
      {
        userId: user._id,
        token: refreshToken,
        expiresAt: new Date(refreshTokenExp),
        platform: platform,
        deviceId: deviceId,
        blacklisted: false,
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    const isAdmin = user?.role === "admin" || (Array.isArray(user?.roles) && user?.roles.includes("admin")) || user?.roles === "admin";
    if (!isRefresh && !preserveExistingSessions) {
      await UserRefreshToken.deleteMany({ 
        userId: user._id, 
        token: { $ne: refreshToken },
        platform: platform === "web" ? "web" : { $in: ["app", "android", "ios"] }
      });

      if (!isAdmin) {
        await cleanupExpiredAccessTokensForUser(user._id, platform);
        const previousTokens = await getAllAccessTokensForUser(user._id, platform);

        if (previousTokens.length > 0) {
          const now = Date.now();
          const blacklistPromise = previousTokens.map((prevToken) => {
            const exp = getTokenExp(prevToken) || (now + 1000 * 60 * 60);
            return blacklistAccessToken(prevToken, exp);
          });
          await Promise.all(blacklistPromise);
          await clearAccessTokensForUser(user._id, platform);
        }
      }
    }

    await storeAccessTokenForUser(user._id, accessToken, accessTokenExp, platform);

    return {
      accessToken,
      refreshToken,
      accessTokenExp,
      refreshTokenExp
    };
  } catch (error) {
    console.error('❌ Error in generateTokens:', error);
    throw new Error(`Token generation failed: ${error.message}`);
  }
};

const generateTokenForResetPassword = async (user) => {
  try {
    const secret = ServerConfig.JWT_EMAIL_RESET_SECRET;
    const token = jwt.sign({ userID: user._id }, secret, { expiresIn: "15m" });
    return token;
  } catch (error) {
    console.error('❌ Error in generateTokenForResetPassword:', error);
    throw new Error(`Reset token generation failed: ${error.message}`);
  }
};

export {
  generateTokens,
  generateTokenForResetPassword,
  isAccessTokenBlacklisted,
  blacklistAccessToken,
  cleanupExpiredAccessTokensForUser,
  getAllAccessTokensForUser,
};