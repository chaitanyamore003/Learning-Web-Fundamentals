const express = require("express");
const authController = require("../controllers/auth.controller");
const requireAuth = require("../middlewares/auth.middleware");
const requireRole = require("../middlewares/role.middleware");

const router = express.Router();

router.post("/register", authController.registerUser);

router.post("/login", authController.loginUser);

router.post("/refresh-token", authController.refreshTokenRotate);

router.post("/logout", authController.logoutUser);

router.get("/me", requireAuth, (req, res) => {
  res.status(200).json({
    success: true,
    message: "You are authenticated",
    data: req.user,
  });
});

router.get("/me/admin", requireAuth, requireRole("ADMIN"), (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome Admin",
    data: req.user,
  });
});

router.get(
  "/me/staff-or-admin",
  requireAuth,
  requireRole("ADMIN", "STAFF"),
  (req, res) => {
    res.status(200).json({
      success: true,
      message: "welcome, Staff Member",
      data: req.user,
    });
  },
);

module.exports = router;
