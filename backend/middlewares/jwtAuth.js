import passport from "passport";

/**
 * JSON-aware JWT guard (replaces bare passport.authenticate that responds with plain "Unauthorized").
 */
export const requireJwt = (req, res, next) => {
  passport.authenticate("jwt", { session: false }, (err, user) => {
    if (err) {
      return res.status(500).json({
        success: false,
        message: "Authentication error",
        err: err.message,
      });
    }
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Session expired or invalid. Please log in again.",
        error: "Unauthorized",
      });
    }
    req.user = user;
    return next();
  })(req, res, next);
};

export default requireJwt;