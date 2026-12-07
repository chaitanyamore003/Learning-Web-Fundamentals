"use strict";

const { z } = require("zod");

const listServicesQuerySchema = z.object({
  category: z.string().trim().optional(),

  sort: z
    .enum(["price", "-price", "duration", "-duration", "name", "-name"])
    .catch("default"),

  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});

module.exports = { listServicesQuerySchema };
