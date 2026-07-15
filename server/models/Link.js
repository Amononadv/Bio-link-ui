const { DataTypes } = require("sequelize");
const sequelize = require("../db");

// One row per link button shown on a page. Many Links -> one Page.
const Link = sequelize.define("Link", {
  label: { type: DataTypes.STRING, allowNull: false },
  url: { type: DataTypes.STRING, allowNull: false },
  position: { type: DataTypes.INTEGER, defaultValue: 0 }, // display order
});

module.exports = Link;
