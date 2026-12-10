"use strict";

const express = require("express");

// Import authentication and authorization middleware
const requireAuth = require("../middlewares/auth.middleware");
const requireRole = require("../middlewares/role.middleware");

// Import validation middleware
const {
  validateBody,
  validateParams,
} = require("../middlewares/validate.middleware");

// Import service controller
const serviceController = require("../controllers/service.controller");
const staffController = require("../controllers/staff.controller");

// Import validation schemas
const {
  serviceIdSchema,
  createServiceSchema,
  updateServiceSchema,
  toggleStatusSchema,
} = require("../validators/service.validator");
const {
  createStaffSchema,
  updateStaffSchema,
  staffIdSchema,
  assignStaffServicesSchema,
} = require("../validators/staff.validator");

const router = express.Router();

// All routes below require authentication and ADMIN role
router.use(requireAuth);
router.use(requireRole("ADMIN"));

// Create a new service
router.post(
  "/services",
  validateBody(createServiceSchema),
  serviceController.createServiceController,
);

// Update an existing service
router.patch(
  "/services/:id",
  validateParams(serviceIdSchema),
  validateBody(updateServiceSchema),
  serviceController.updateServiceController,
);

// Deactivate a service
router.delete(
  "/services/:id",
  validateParams(serviceIdSchema),
  serviceController.deactivateServiceController,
);

// Activate or deactivate a service
router.patch(
  "/services/:id/status",
  validateParams(serviceIdSchema),
  validateBody(toggleStatusSchema),
  serviceController.setServiceStatusController,
);

// Create staff
router.post(
  "/staff",
  validateBody(createStaffSchema),
  staffController.createStaffController,
);

// Update staff
router.patch(
  "/staff/:id",
  validateParams(staffIdSchema),
  validateBody(updateStaffSchema),
  staffController.updateStaffController,
);

// Soft delete staff
router.delete(
  "/staff/:id",
  validateParams(staffIdSchema),
  staffController.deleteStaffController,
);

// Assign staff services
router.put(
  "/staff/:id/services",
  validateParams(staffIdSchema),
  validateBody(assignStaffServicesSchema),
  staffController.assignStaffServicesController,
);

module.exports = router;
