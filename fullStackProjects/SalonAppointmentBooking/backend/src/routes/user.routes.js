const express = require("express");
const userController = require("../controllers/user.controller");
const requireAuth = require("../middlewares/auth.middleware");

const router = express.Router();

router.use(requireAuth); // ← whole router is protected

router.get("/me", userController.getMe);
router.patch("/me", userController.updateMe);
router.patch("/me/password", userController.changePassword);

module.exports = router;
