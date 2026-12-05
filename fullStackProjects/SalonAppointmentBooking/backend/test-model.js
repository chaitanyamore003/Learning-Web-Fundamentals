require("dotenv").config();

const { Service, sequelize } = require("./src/models");

(async () => {
  try {
    await sequelize.authenticate();

    console.log("Service count:", await Service.count());
    console.log("Model loaded successfully");
  } catch (err) {
    console.error(err);
  } finally {
    await sequelize.close();
  }
})();
