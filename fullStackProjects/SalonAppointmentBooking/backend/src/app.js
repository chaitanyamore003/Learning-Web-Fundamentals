//external imports
const express = require("express");
const morgan = require("morgan");

//local imports
const {
  notFoundHandler,
  errorHandler,
} = require("./middlewares/error.middleware");

//routes
const healthRoutes = require("./routes/health.routes");

const app = express();
if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}

app.use(express.json());

app.use("/api/v1/health", healthRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
