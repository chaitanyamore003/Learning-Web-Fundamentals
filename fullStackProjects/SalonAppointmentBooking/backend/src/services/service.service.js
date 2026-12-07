"use strict";

// Import Service model
const { Service } = require("../models");

// Import sorting whitelist and custom error class
const { SORT_OPTIONS } = require("../constants/service.constants");
const ApiError = require("../utils/ApiError");

/**
 * Get all active services with optional category filtering,
 * sorting and pagination.
 */

const listServices = async ({ category, sort, page = 1, limit = 10 }) => {
  page = Math.max(1, Number(page) || 1);
  limit = Math.min(100, Math.max(1, Number(limit) || 10));

  // Fetch only active services
  const where = { isActive: true };

  // Apply category filter if provided
  if (category) {
    where.category = category;
  }

  // Get sorting configuration from predefined whitelist
  const order = SORT_OPTIONS[sort] || SORT_OPTIONS.default;

  // Calculate records to skip for pagination
  const offset = (page - 1) * limit;

  // Fetch matching services and total matching record count
  const { rows, count } = await Service.findAndCountAll({
    where,
    order,
    limit,
    offset,
  });

  // Return services along with pagination metadata
  return {
    services: rows.map((s) => ({
      ...s.toJSON(),
      price: Number(s.price), // Convert DECIMAL price to number
    })),

    pagination: {
      page,
      limit,
      totalItems: count,
      totalPages: Math.ceil(count / limit),
    },
  };
};

/**
 * Get a single active service using its ID.
 */
const getServiceById = async (id) => {
  // Find service matching both ID and active status
  const service = await Service.findOne({
    where: {
      id,
      isActive: true,
    },
  });

  // Throw 404 if service doesn't exist or is inactive
  if (!service) {
    throw new ApiError(404, "SERVICE_NOT_FOUND", "Service not found");
  }

  // Convert Sequelize instance into a plain object
  // and convert price into a JavaScript number
  return {
    ...service.toJSON(),
    price: Number(service.price),
  };
};

/**
 * Get all unique categories from active services.
 */
const listCategories = async () => {
  const categories = await Service.findAll({
    attributes: ["category"],

    // Ignore inactive services
    where: {
      isActive: true,
    },

    // Group by category to get unique categories
    group: ["category"],

    // Return plain objects instead of Sequelize instances
    raw: true,
  });

  // Return only category names as a string array
  return categories.map((c) => c.category);
};

// Export all service functions
module.exports = {
  listServices,
  getServiceById,
  listCategories,
};
