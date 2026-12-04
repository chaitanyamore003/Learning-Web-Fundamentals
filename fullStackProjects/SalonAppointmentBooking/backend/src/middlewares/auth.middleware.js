const ApiError = require("../utils/ApiError");
const { verifyAccessToken } = require("../utils/token");

const requireAuth = (req, res, next) => {
  const authHeader = req.headers.authorization;

  // 1. No Authorization header at all
  if (!authHeader) {
    return next(new ApiError(401, "UNAUTHORIZED", "Authentication required"));
  }

  // 2. Header present, but not "Bearer <token>" format
  const parts = authHeader.split(" ");
  if (parts[0] !== "Bearer" || !parts[1]) {
    return next(
      new ApiError(
        401,
        "UNAUTHORIZED",
        "Invalid authorization format. Expected: Bearer <token>",
      ),
    );
  }

  const token = parts[1];

  // 3. Verify token
  try {
    const decoded = verifyAccessToken(token);
    req.user = decoded;
    return next();
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      return next(
        new ApiError(
          401,
          "TOKEN_EXPIRED",
          "Your session has expired. Please log in again.",
        ),
      );
    }

    return next(
      new ApiError(401, "INVALID_TOKEN", "Invalid authentication token"),
    );
  }
};

module.exports = requireAuth;
