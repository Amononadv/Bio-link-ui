const { DataTypes } = require("sequelize");
const sequelize = require("../db");

// One row per social icon shown on a page. Many Socials -> one Page.
const Social = sequelize.define("Social", {
  platform: { type: DataTypes.STRING, allowNull: false },
  url: { type: DataTypes.STRING, allowNull: false },
  position: { type: DataTypes.INTEGER, defaultValue: 0 }, // display order
});

module.exports = Social;
