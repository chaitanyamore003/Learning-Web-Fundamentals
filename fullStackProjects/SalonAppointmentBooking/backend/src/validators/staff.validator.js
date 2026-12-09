const { z } = require("zod");

const staffIdSchema = z.object({
  id: z.coerce.number().int().min(1, "Invalid staff ID"),
});

const listStaffQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  sort: z.enum(["name", "-name", "experience", "-experience"]).catch("name"),
});

module.exports = { staffIdSchema, listStaffQuerySchema };
