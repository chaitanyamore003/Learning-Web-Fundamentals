const ApiError = require("../utils/ApiError");

const validate = (schema) => {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      const message = result.error.issues
        .map((issue) => {
          const prefix =
            issue.path.length > 0 ? `${issue.path.join(".")}: ` : "";
          return `${prefix}${issue.message}`;
        })
        .join("; ");

      return next(new ApiError(400, "VALIDATION_ERROR", message));
    }

    // Replace request body with validated and transformed data
    req.body = result.data;

    next();
  };
};

module.exports = validate;
