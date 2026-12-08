import jwt from "jsonwebtoken";
import DeviceApproval from "../models/DeviceApproval.js";

// Platforms that the mobile app uses and are therefore subject to device approval.
const APP_PLATFORMS = new Set(["app", "android", "ios"]);

// The token is verified upstream by accessTokenAutoRefresh + passport.
const getTokenClaims = (req) => {
  try {
    const authHeader = req.headers?.authorization;
    const bearer = authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : null;
    const token = bearer || req.cookies?.accessToken || null;
    if (!token) return undefined;
    return jwt.decode(token);
  } catch {
    return undefined;
  }
};

const checkDeviceApproval = async (req, res, next, { includeWeb = false, allowAnonymous = false } = {}) => {
  try {
    if (!req.user?._id) {
      if (allowAnonymous) return next();
      return res.status(401).json({
        success: false,
        message: "Authentication required",
        data: {},
        err: { message: "Missing authenticated user" },
      });
    }

    // Users explicitly exempted from device approval.
    if (req.user.skipDeviceApproval === true) return next();

    const roles = [
      req.user.role,
      ...(Array.isArray(req.user.roles) ? req.user.roles : [req.user.roles]),
    ];
    if (includeWeb && roles.some((role) => ["admin", "super_admin", "instructor"].includes(role))) {
      return next();
    }

    const tokenClaims = getTokenClaims(req);
    const platform = tokenClaims?.platform;

    // Keep existing web routes ungated unless they explicitly protect course access.
    if (platform === "web" && !includeWeb) return next();

    const requestDeviceId =
      req.query.deviceId || req.headers["x-device-id"] || req.body?.deviceId;
    const deviceId = includeWeb && !APP_PLATFORMS.has(platform)
      ? requestDeviceId
      : tokenClaims?.deviceId || requestDeviceId;

    const isAppClient = APP_PLATFORMS.has(platform);
    const isEnforcedWebClient = includeWeb && !isAppClient;

    // Preserve fail-open behavior for legacy/unknown platforms while enforcing
    // device identity for mobile apps and web course access.
    if (!isAppClient && !isEnforcedWebClient && !deviceId) return next();

    if (!deviceId) {
      return res.status(400).json({
        success: false,
        message: "Device ID is required to access this resource",
        data: {},
        err: { message: "Missing deviceId" },
      });
    }

    if (
      includeWeb &&
      !isAppClient &&
      tokenClaims?.deviceId &&
      tokenClaims.deviceId !== deviceId
    ) {
      return res.status(403).json({
        success: false,
        message: "This browser does not match the current session. Please sign in again.",
        data: {},
        err: { message: "Browser does not match authenticated session" },
      });
    }

    const deviceApproval = await DeviceApproval.findOne({
      userId: req.user._id,
      deviceId,
    }).sort({ requestedAt: -1 });

    const approved =
      deviceApproval?.status === "approved" && deviceApproval?.isActive === true;

    if (!approved) {
      let message = "Device approval required to access courses";
      if (deviceApproval) {
        if (deviceApproval.status === "pending") {
          message = "Device approval pending";
        } else if (deviceApproval.status === "rejected") {
          message = "Device rejected by admin";
        } else if (deviceApproval.status === "approved" && !deviceApproval.isActive) {
          message = "Device deactivated. Please request approval again.";
          // Auto-transition back to pending so it shows on the Admin panel
          deviceApproval.status = "pending";
          deviceApproval.approvedBy = undefined;
          deviceApproval.rejectionReason = undefined;
          deviceApproval.requestedAt = new Date();
          await deviceApproval.save();
        }
      }

      return res.status(403).json({
        success: false,
        message,
        data: {
          deviceStatus: deviceApproval?.status || "no_device",
          deviceApproval: deviceApproval
            ? {
              id: deviceApproval._id,
              status: deviceApproval.status,
              isActive: deviceApproval.isActive,
            }
            : null,
        },
        err: { message: "Device not approved", requiresApproval: true },
      });
    }

    next();
  } catch (err) {
    console.error("Device approval middleware error:", err);
    return res.status(500).json({
      success: false,
      message: "Error checking device approval",
      data: {},
      err: err.message,
    });
  }
};

const requireDeviceApproval = (req, res, next) => checkDeviceApproval(req, res, next);

export const requireCourseDeviceApproval = (req, res, next) =>
  checkDeviceApproval(req, res, next, { includeWeb: true, allowAnonymous: true });

export default requireDeviceApproval;
