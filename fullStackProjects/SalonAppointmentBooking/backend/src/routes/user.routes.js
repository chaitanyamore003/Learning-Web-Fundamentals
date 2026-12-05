const express = require("express");
const userController = require("../controllers/user.controller");
const requireAuth = require("../middlewares/auth.middleware");
const validate = require("../middlewares/validate.middleware");
const {
  updateUserSchema,
  changePasswordSchema,
} = require("../validators/user.validator");

const router = express.Router();

router.use(requireAuth); // ← whole router is protected

router.get("/me", userController.getMe);
router.patch("/me", validate(updateUserSchema), userController.updateMe);
router.patch(
  "/me/password",
  validate(changePasswordSchema),
  userController.changePassword,
);

module.exports = router;
