import User from "../../models/user.js";
import UserRefreshToken from "../../models/UserRefreshToken.js";
import { generateTokens } from "./generateTokens.js";
import { verifyRefreshToken } from "./verifyToken.js";

// In-flight refresh deduplication and grace-period cache to prevent race conditions during concurrent API calls
const inFlightRefreshes = new Map(); // token -> Promise
const recentRotations = new Map();   // token -> { result, timestamp }

// Periodic cleanup of recent rotations cache (keeps memory lean)
setInterval(() => {
  const now = Date.now();
  for (const [token, data] of recentRotations.entries()) {
    if (now - data.timestamp > 60 * 1000) {
      recentRotations.delete(token);
    }
  }
}, 30 * 1000).unref?.();

const refreshAccessToken = async (req, res) => {
  // Read refresh token — prioritize headers over cookies to isolate student/admin sessions
  let oldRefreshToken = req.headers["x-refresh-token"] || req.cookies?.refreshToken;

  // Handle JSON parsing for headers if needed
  if (typeof oldRefreshToken === 'string' && oldRefreshToken.startsWith('{')) {
    try {
      oldRefreshToken = JSON.parse(oldRefreshToken);
    } catch (e) {
      // If parsing fails, use the string as is
    }
  }

  if (!oldRefreshToken) {
    throw new Error("No refresh token provided");
  }

  // Grace Period Check: If this exact refresh token was rotated within the last 45 seconds,
  // return the cached fresh tokens instead of failing or throwing "already blacklisted/rotated"
  const recent = recentRotations.get(oldRefreshToken);
  if (recent && (Date.now() - recent.timestamp < 45 * 1000)) {
    return recent.result;
  }

  // Deduplication Check: If a refresh is already in-flight for this token, join that promise
  if (inFlightRefreshes.has(oldRefreshToken)) {
    return await inFlightRefreshes.get(oldRefreshToken);
  }

  const refreshPromise = (async () => {
    try {
      // Verify Refresh Token is valid or not
      const { tokenDetails, error } = await verifyRefreshToken(oldRefreshToken);

      if (error) {
        throw new Error(`Invalid refresh token: ${error.message || 'Unknown error'}`);
      }

      // Find User based on Refresh Token detail id
      const user = await User.findById(tokenDetails._id);

      if (!user) {
        throw new Error("User not found");
      }

      // Reject refresh token if issued before last password change
      if (user.passwordChangedAt && tokenDetails.iat) {
        const passwordChangedTime = Math.floor(user.passwordChangedAt.getTime() / 1000);
        if (tokenDetails.iat < passwordChangedTime) {
          throw new Error("Refresh token was issued before the last password change");
        }
      }

      // Additional verification: check if token still exists and is not blacklisted
      const userRefreshToken = await UserRefreshToken.findOne({
        userId: tokenDetails._id,
        token: oldRefreshToken,
        blacklisted: false
      });

      if (!userRefreshToken) {
        throw new Error("Refresh token not found in database or is blacklisted");
      }

      // Generate new access and refresh tokens with isRefresh=true to avoid killing other active in-flight tokens
      const { accessToken, refreshToken, accessTokenExp, refreshTokenExp } = await generateTokens(
        user,
        userRefreshToken.platform || "web",
        userRefreshToken.deviceId,
        true // isRefresh
      );

      const result = {
        newAccessToken: accessToken,
        newRefreshToken: refreshToken,
        newAccessTokenExp: accessTokenExp,
        newRefreshTokenExp: refreshTokenExp
      };

      // Store in grace-period cache
      recentRotations.set(oldRefreshToken, {
        result,
        timestamp: Date.now()
      });

      return result;
    } finally {
      inFlightRefreshes.delete(oldRefreshToken);
    }
  })();

  inFlightRefreshes.set(oldRefreshToken, refreshPromise);
  return await refreshPromise;
};

export { refreshAccessToken };