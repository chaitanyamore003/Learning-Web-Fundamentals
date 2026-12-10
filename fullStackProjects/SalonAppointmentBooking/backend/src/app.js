//external imports
const express = require("express");
const morgan = require("morgan");
const cors = require("cors");

//local imports
const {
  notFoundHandler,
  errorHandler,
} = require("./middlewares/error.middleware");

//routes
const healthRoutes = require("./routes/health.routes");
const authRoutes = require("./routes/auth.routes");
const userRoutes = require("./routes/user.routes");
const serviceRoutes = require("./routes/service.routes");
const adminRoutes = require("./routes/admin.routes");
const staffRoutes = require("./routes/staff.routes");

const app = express();
if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}

app.use(cors());

app.use(express.json());

app.use("/api/v1/health", healthRoutes);
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/users", userRoutes);
app.use("/api/v1/services", serviceRoutes);
app.use("/api/v1/admin", adminRoutes);
app.use("/api/v1/staff", staffRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
