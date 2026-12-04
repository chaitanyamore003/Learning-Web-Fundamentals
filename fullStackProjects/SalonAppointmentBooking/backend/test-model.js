require("dotenv").config();
const { RefreshToken, sequelize } = require("./src/models");

(async () => {
  try {
    await sequelize.authenticate();
    const count = await RefreshToken.count();
    console.log("RefreshToken count:", count);
    console.log("Model loaded successfully");
  } catch (err) {
    console.error(err);
  } finally {
    await sequelize.close();
  }
})();
