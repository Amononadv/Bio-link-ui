require("dotenv").config();
const { sequelize, Page, Social, Link } = require("./models");

async function seed() {
  // force: true drops and recreates tables — fine for first setup / a demo
  // reset, but DO NOT run this against a database with real client pages.
  await sequelize.sync({ force: true });

  const page = await Page.create({
    slug: "demo",
    name: "Maya Rios",
    tagline: "Strength coach & trail runner",
    bio: "Free workout plans, my running log, and where I coach 1:1.",
    avatarUrl: "https://i.pravatar.cc/300?img=47",
    themeBg: "#132019",
    themeSurface: "#1B2A21",
    themeText: "#F3ECDD",
    themeMuted: "#A9B7A6",
    themeAccent: "#D9A441",
    themeAccent2: "#E1603E",
    adminKey: "demo123",
  });

  await Social.bulkCreate([
    { pageId: page.id, platform: "instagram", url: "https://instagram.com", position: 0 },
    { pageId: page.id, platform: "youtube", url: "https://youtube.com", position: 1 },
    { pageId: page.id, platform: "tiktok", url: "https://tiktok.com", position: 2 },
    { pageId: page.id, platform: "mail", url: "mailto:hello@example.com", position: 3 },
  ]);

  await Link.bulkCreate([
    { pageId: page.id, label: "Free 4-week strength plan (PDF)", url: "https://example.com/plan", position: 0 },
    { pageId: page.id, label: "Book a 1:1 coaching call", url: "https://example.com/book", position: 1 },
    { pageId: page.id, label: "Latest trail run — Strava log", url: "https://example.com/strava", position: 2 },
    { pageId: page.id, label: "My gear list", url: "https://example.com/gear", position: 3 },
    { pageId: page.id, label: "Join the weekly newsletter", url: "https://example.com/newsletter", position: 4 },
  ]);

  console.log("Tables created. Demo page ready at /demo (admin key: demo123)");
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err.message);
  process.exit(1);
});
