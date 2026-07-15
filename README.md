# Bio-Link Tool (React + Node + Postgres)

A Linktree-style page you can spin up per client in minutes — one deployment,
many client pages, each with its own editable link at `/slug/admin`.

## What changed vs. the single-file version

- Storage is now **Postgres via Sequelize** instead of a JSON file. (Render
  has a free managed Postgres tier built in, which is why this uses Postgres
  instead of MySQL — one less account to sign up for.)
- Three tables, related properly:
  - `Pages` — one row per client (name, bio, avatar, theme colors, own admin password)
  - `Socials` — many-to-one with Page (each social icon)
  - `Links` — many-to-one with Page (each link button)
  - Deleting a Page cascades and removes its Socials/Links.
- The app is now **multi-tenant**: `yoursite.com/maya`, `yoursite.com/jake`,
  etc. all come from the same deployment — you don't redeploy per client.
- A new root page (`/`) is your own tool for creating a client page (name +
  slug + their password), protected by a `MASTER_KEY` only you know.
- **Socket.io was left out on purpose** — nothing here needs real-time
  updates (no live chat, no multi-user collaboration on the same page at
  once). Adding it would just be overhead. If you ever add something like
  "see edits update live while the client watches," that's when it'd earn
  its place.

## Structure

```
bio-link/
  server/
    db.js               Sequelize connection (reads .env)
    models/
      Page.js  Social.js  Link.js  index.js (relationships)
    seed.js             creates tables + one demo page
    index.js            Express API + serves the built frontend
    .env.example         copy to .env and fill in your MySQL credentials
  client/
    src/
      App.jsx           simple path-based routing (no router library)
      CreatePage.jsx     the "/" tool — create a new client page
      Profile.jsx        the public "/:slug" page
      AdminPanel.jsx     the "/:slug/admin" editor
      icons.js           social icon mapping (lucide-react)
      App.css            all styling + theme + animations
```

## Set up Postgres + run it locally

**Option A — free hosted Postgres (easiest, no local install):**

Two solid choices, worth knowing the real limits of before you rely on
either for a paying client's page:

- **Render Postgres (free tier):** 1GB storage, 256MB RAM — but it
  **expires 30 days after creation** (14-day grace period, then it's
  deleted), and you only get one free instance per workspace. Fine while
  you're testing this, risky to leave under a page you've sold to someone.
- **Neon (neon.tech):** free tier has no expiry — the better pick once
  you're hosting a real client's page long-term. Works identically here,
  since it's still just a `DATABASE_URL`.

Either way: create the database, copy its connection string, and in
`server/.env` set `DATABASE_URL=` to that value.

**Option B — Postgres running on your own machine:**
1. Install Postgres, then create an empty database:
   ```sql
   CREATE DATABASE biolink;
   ```
2. In `server/.env`, use the `DB_HOST`/`DB_USER`/`DB_PASSWORD` vars instead
   (leave `DATABASE_URL` unset), and set `DB_SSL=false`.

Then, either way:
```bash
cd server
npm install
cp .env.example .env     # fill in DATABASE_URL (or DB_* vars) and MASTER_KEY
npm run seed              # creates tables + a demo page at /demo
npm run dev                # http://localhost:3001
```

Frontend (separate terminal):
```bash
cd client
npm install
npm run dev                # http://localhost:5173, proxies /api to :3001
```

Open:
- `http://localhost:5173/` — your tool to create a new client page
- `http://localhost:5173/demo` — the seeded demo page
- `http://localhost:5173/demo/admin` — its editor (password: `demo123`)

**Note:** this container has no internet access, so `npm install` couldn't
be run or tested here — do that on your own machine first.

## Day-to-day: onboarding a new client

1. Get paid.
2. Go to `/` on your deployed site, enter your `MASTER_KEY`, pick a slug
   (their name), and a password for them.
3. Send them their public link (`/slug`) to put in their Instagram/TikTok
   bio, and their editor link (`/slug/admin`) + password so they can update
   it themselves.
4. Nothing to redeploy — it's already live the second you create it.

## Deploying (all on Render, free tier)

GitHub Pages can't run Node or connect to a database, so use Render for
everything — it's the simplest option since your web service and database
can live in the same place:

1. Push this repo to GitHub.
2. On Render, create a **Postgres** instance first (free tier) — grab its
   **Internal Database URL** (cheaper/faster than External when both are
   on Render).
3. Create a **Web Service** from your repo:
   - Build command: `cd client && npm install && npm run build && cd ../server && npm install`
   - Start command: `node server/index.js`
   - Env vars: `DATABASE_URL` (the Internal URL from step 2), `MASTER_KEY`
4. Once it's deployed, SSH into the Render shell (or run once locally
   pointed at that same `DATABASE_URL`) and run `npm run seed` — or skip
   seeding and just create your first real client page through the `/`
   tool once the tables exist (you'd still need `sequelize.sync()` to run
   once; `npm run seed` does that and also adds a demo page).

Free-tier reality check (checked mid-2026):
- Render's free web service spins down after 15 min idle — a client's
  first visitor after a quiet period waits ~30-60s for it to wake up.
- Render's free Postgres is deleted 30 days after creation unless you
  upgrade — don't leave a real client's data on it long-term. Use Neon
  (permanent free tier) for the database if you want to actually stay on
  the free plan, and point Render's `DATABASE_URL` at that instead.
- None of this matters for a quick demo or your first couple of test
  clients — just don't promise a paying client "always on" until you're
  on a paid tier (or Neon + a paid always-on web host) for real.

## Reselling this

- No more per-client redeploys — just visit your own `/` tool after each
  sale and create their page. Takes under a minute.
- Charge $15-20 for a static hand-off, $25-30 since they get their own
  editable `/admin` link with no coding required.
- Show the live `/demo` page as your portfolio piece when pitching in
  Reddit/Discord/DMs.
