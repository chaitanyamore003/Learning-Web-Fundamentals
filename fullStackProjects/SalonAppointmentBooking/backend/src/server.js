require("dotenv").config();

const app = require("./app");
const db = require("./config/database");

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await db.sync();
    console.log("Database synced successfully!");
    app.listen(PORT, () => {
      console.log(
        `Server is running on port ${PORT} and http://localhost:${PORT}`,
      );
    });
  } catch (error) {
    console.error("Error syncing database:", error.message);
    process.exit(1);
  }
};

startServer();
