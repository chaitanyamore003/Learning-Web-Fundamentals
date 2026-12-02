const { Sequelize } = require("sequelize");

const db = new Sequelize(process.env.DATABASE_URL, {
  dialect: "mysql",
  logging: false,

  dialectOptions: {
    ssl: {
      minVersion: "TLSv1.2",
      rejectUnauthorized: true,
    },
  },
});

(async () => {
  try {
    await db.authenticate();
    console.log("Database Connected Successfully!");
  } catch (error) {
    console.error("Database Connection Failed:", error.message);
    throw error;
  }
})();

module.exports = db;
