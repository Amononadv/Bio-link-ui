const sequelize = require("../db");
const Page = require("./Page");
const Social = require("./Social");
const Link = require("./Link");

// Relationships:
// A Page has many Socials and many Links.
// Deleting a Page deletes its Socials/Links with it (onDelete: CASCADE).
Page.hasMany(Social, { as: "socials", foreignKey: "pageId", onDelete: "CASCADE" });
Social.belongsTo(Page, { foreignKey: "pageId" });

Page.hasMany(Link, { as: "links", foreignKey: "pageId", onDelete: "CASCADE" });
Link.belongsTo(Page, { foreignKey: "pageId" });

module.exports = { sequelize, Page, Social, Link };
