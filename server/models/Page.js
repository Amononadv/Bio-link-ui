const { DataTypes } = require("sequelize");
const sequelize = require("../db");

// A Page is one client's bio-link page — e.g. yoursite.com/maya
const Page = sequelize.define("Page", {
  slug: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true, // this is what makes the URL /:slug work
  },
  name: { type: DataTypes.STRING, allowNull: false },
  tagline: DataTypes.STRING,
  bio: DataTypes.TEXT,
  avatarUrl: DataTypes.STRING,

  // Theme colors, flattened into columns rather than a JSON blob so they're
  // easy to query/filter later if you ever want a "browse all pages" view.
  themeBg: { type: DataTypes.STRING, defaultValue: "#181818" },
  themeSurface: { type: DataTypes.STRING, defaultValue: "#242424" },
  themeText: { type: DataTypes.STRING, defaultValue: "#F5F5F5" },
  themeMuted: { type: DataTypes.STRING, defaultValue: "#999999" },
  themeAccent: { type: DataTypes.STRING, defaultValue: "#D9A441" },
  themeAccent2: { type: DataTypes.STRING, defaultValue: "#E1603E" },

  // Per-page password so each client can only edit their own page.
  adminKey: { type: DataTypes.STRING, allowNull: false },
});

module.exports = Page;
