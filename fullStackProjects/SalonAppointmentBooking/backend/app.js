//external imports
const express = require("express");
const morgan = require("morgan");

//routes
const healthRoutes = require("./routes/health.routes");

const app = express();
app.use(morgan("dev"));
app.use(express.json());

app.use("/api/v1/health", healthRoutes);

module.exports = app;
