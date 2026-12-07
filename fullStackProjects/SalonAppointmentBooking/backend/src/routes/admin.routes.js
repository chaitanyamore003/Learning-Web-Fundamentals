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

// Import validation schemas
const {
  serviceIdSchema,
  createServiceSchema,
  updateServiceSchema,
  toggleStatusSchema,
} = require("../validators/service.validator");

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

module.exports = router;
