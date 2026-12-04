//external imports
const bcrypt = require("bcrypt");

//local imports
const ApiError = require("../utils/ApiError");
const { Users, RefreshToken } = require("../models/index");

const getCurrentUser = async (userId) => {
  // Fetch the user from the database
  const user = await Users.findByPk(userId);

  if (!user) {
    throw new ApiError(404, "USER_NOT_FOUND", "User not found");
  }

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    isActive: user.isActive,
    createdAt: user.createdAt,
  };
};

const updateUser = async (userId, payload) => {
  const user = await Users.findByPk(userId);

  if (!user) {
    throw new ApiError(404, "USER_NOT_FOUND", "User not found");
  }

  //validate the payload
  const name = payload.name;
  const phone = payload.phone;

  if (name && name.trim() < 2) {
    throw new ApiError(
      400,
      "VALIDATION_ERROR",
      "Name should atleast have 2 letters",
    );
  }

  if (name !== undefined) user.name = name;
  if (phone !== undefined) user.phone = phone;

  await user.save();

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    isActive: user.isActive,
    createdAt: user.createdAt,
  };
};

const changePassword = async (userId, { currentPassword, newPassword }) => {
  if (!currentPassword || !newPassword) {
    throw new ApiError(400, "VALIDATION_ERROR", "creadentials are invalid");
  }

  if (newPassword < 6) {
    throw new ApiError(
      400,
      "VALIDATION_ERROR",
      "password must be atleast 6 digits long",
    );
  }

  if (currentPassword === newPassword) {
    throw new ApiError(
      400,
      "VALIDATION_ERROR",
      "New password must be different from current password",
    );
  }

  //find the user
  const user = await Users.findByPk(userId);

  if (!user) {
    throw new ApiError(404, "USER_NOT_FOUND", "User not found");
  }

  const valid = await bcrypt.compare(currentPassword, user.password);

  if (!valid) {
    throw new ApiError(
      401,
      "INVALID_CREDENTIALS",
      "current password is incorrect",
    );
  }

  const newPasswordHash = await bcrypt.hash(newPassword, 10);

  //update password
  user.password = newPasswordHash;

  await user.save();

  //revoke all refresh token for that user
  await RefreshToken.update(
    {
      revokedAt: new Date(),
    },
    {
      where: {
        userId,
        revokedAt: null,
      },
    },
  );

  return {
    message: "Password changed. All other sessions have been logged out.",
  };
};

module.exports = {
  getCurrentUser,
  updateUser,
  changePassword,
};
