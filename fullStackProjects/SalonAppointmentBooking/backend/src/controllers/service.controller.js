"use strict";

// Import service layer functions
const {
  getServiceById,
  listCategories,
  listServices,
} = require("../services/service.service");

// Import custom API error class
const ApiError = require("../utils/ApiError");

/**
 * GET /services
 * Fetch services with filtering, sorting and pagination.
 */
const listServicesController = async (req, res, next) => {
  try {
    // Pass query parameters to service layer
    const result = await listServices(req.validatedQuery);

    return res.status(200).json({
      success: true,
      message: "Services fetched successfully",
      data: result,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /services/:id
 * Fetch a single service by ID.
 */
const getServiceByIdController = async (req, res, next) => {
  try {
    // Convert URL parameter into a number
    const id = Number(req.params.id);

    // Validate service ID
    if (!Number.isInteger(id) || id < 1) {
      throw new ApiError(400, "VALIDATION_ERROR", "Invalid service ID");
    }

    // Fetch service from service layer
    const result = await getServiceById(id);

    return res.status(200).json({
      success: true,
      message: "Service fetched successfully",
      data: result,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /services/categories
 * Fetch all unique active service categories.
 */
const listCategoriesController = async (req, res, next) => {
  try {
    const result = await listCategories();

    return res.status(200).json({
      success: true,
      message: "Categories fetched successfully",
      data: result,
    });
  } catch (err) {
    next(err);
  }
};

// Export controllers
module.exports = {
  listCategoriesController,
  getServiceByIdController,
  listServicesController,
};
