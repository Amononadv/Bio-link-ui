require("dotenv").config();
const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const { sequelize, Page, Social, Link } = require("./models");

const app = express();
const PORT = process.env.PORT || 3001;

// Used only when creating a brand new client page — think of this as your
// own reseller password, separate from each client's individual admin key.
const MASTER_KEY = process.env.MASTER_KEY || "master123";

app.use(cors());
app.use(express.json());

function toApiShape(page) {
  const data = page.toJSON();
  data.avatar = data.avatarUrl;
  data.theme = {
    bg: data.themeBg,
    surface: data.themeSurface,
    text: data.themeText,
    muted: data.themeMuted,
    accent: data.themeAccent,
    accent2: data.themeAccent2,
  };
  data.socials = (data.socials || []).sort((a, b) => a.position - b.position);
  data.links = (data.links || []).sort((a, b) => a.position - b.position);

  delete data.adminKey; // never expose this in a public response
  delete data.avatarUrl;
  delete data.themeBg;
  delete data.themeSurface;
  delete data.themeText;
  delete data.themeMuted;
  delete data.themeAccent;
  delete data.themeAccent2;
  return data;
}

// --- Public: read one page by its slug ---
app.get("/api/pages/:slug", async (req, res) => {
  try {
    const page = await Page.findOne({
      where: { slug: req.params.slug },
      include: [
        { model: Social, as: "socials" },
        { model: Link, as: "links" },
      ],
    });
    if (!page) return res.status(404).json({ error: "No page with that link" });
    res.json(toApiShape(page));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not load page" });
  }
});

// --- Protected: update a page (needs THAT page's own admin key) ---
app.put("/api/pages/:slug", async (req, res) => {
  try {
    const page = await Page.findOne({ where: { slug: req.params.slug } });
    if (!page) return res.status(404).json({ error: "No page with that link" });

    if (req.headers["x-admin-key"] !== page.adminKey) {
      return res.status(401).json({ error: "Wrong admin key" });
    }

    const { name, tagline, bio, avatar, theme, socials, links } = req.body;

    await page.update({
      name,
      tagline,
      bio,
      avatarUrl: avatar,
      themeBg: theme?.bg,
      themeSurface: theme?.surface,
      themeText: theme?.text,
      themeMuted: theme?.muted,
      themeAccent: theme?.accent,
      themeAccent2: theme?.accent2,
    });

    // Simplest correct way to handle a small editable list: replace wholesale.
    await Social.destroy({ where: { pageId: page.id } });
    await Link.destroy({ where: { pageId: page.id } });

    if (Array.isArray(socials) && socials.length) {
      await Social.bulkCreate(
        socials.map((s, i) => ({ platform: s.platform, url: s.url, position: i, pageId: page.id }))
      );
    }
    if (Array.isArray(links) && links.length) {
      await Link.bulkCreate(
        links.map((l, i) => ({ label: l.label, url: l.url, position: i, pageId: page.id }))
      );
    }

    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not save page" });
  }
});

// --- Protected: create a brand new client page (this is YOUR tool, needs MASTER_KEY) ---
app.post("/api/pages", async (req, res) => {
  try {
    if (req.headers["x-master-key"] !== MASTER_KEY) {
      return res.status(401).json({ error: "Wrong master key" });
    }

    const { slug, name, adminKey } = req.body;
    if (!slug || !name || !adminKey) {
      return res.status(400).json({ error: "slug, name, and adminKey are required" });
    }

    const page = await Page.create({ slug, name, adminKey });
    res.json({ ok: true, slug: page.slug });
  } catch (err) {
    if (err.name === "SequelizeUniqueConstraintError") {
      return res.status(409).json({ error: "That link is already taken" });
    }
    console.error(err);
    res.status(500).json({ error: "Could not create page" });
  }
});

// --- Serve the built React app in production ---
const CLIENT_DIST = path.join(__dirname, "..", "client", "dist");
if (fs.existsSync(CLIENT_DIST)) {
  app.use(express.static(CLIENT_DIST));
  app.get("*", (req, res) => {
    res.sendFile(path.join(CLIENT_DIST, "index.html"));
  });
}

sequelize
  .authenticate()
  .then(() => console.log("Connected to MySQL"))
  .catch((err) => console.error("MySQL connection failed:", err.message));

app.listen(PORT, () => {
  console.log(`Bio-link server running on http://localhost:${PORT}`);
});
