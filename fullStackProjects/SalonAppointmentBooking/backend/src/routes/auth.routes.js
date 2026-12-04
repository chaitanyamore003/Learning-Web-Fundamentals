const express = require("express");

// Import authentication controllers and validation middleware
const authController = require("../controllers/auth.controller");
const validate = require("../middlewares/validate.middleware");

// Import Zod validation schemas
const {
  refreshTokenSchema,
  registerSchema,
  loginSchema,
  logoutSchema,
} = require("../validators/auth.validator");

const router = express.Router();

// Register a new user after validating registration data
router.post("/register", validate(registerSchema), authController.registerUser);

// Authenticate user and generate access and refresh tokens
router.post("/login", validate(loginSchema), authController.loginUser);

// Verify the refresh token and generate new tokens
router.post(
  "/refresh",
  validate(refreshTokenSchema),
  authController.refreshTokenRotate,
);

// Revoke the refresh token and log out the user
router.post("/logout", validate(logoutSchema), authController.logoutUser);

module.exports = router;
