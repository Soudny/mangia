# Mangia

A personal cookbook built around a shareable menu. Keep every dish you can
cook, share a menu with a QR code, and let your guests pick what they want.
Cook variations of a dish, compare them head to head, and see what you can
make with what's at home and the cheapest way to shop for the rest, using
live Croatian store prices.

- **Cookbook**: ingredients (optionally linked to a store product), dishes
  and components (pesto, dough, stock), each with versions. A version's
  ingredient list mixes plain items and tiered choices ("Cheese": Dukat
  Gouda *best*, store-brand Gouda *good*…).
- **Lab**: log cooks, run matchups between two cooks, and see win/loss/draw
  records per choice option.
- **Menus**: sections, a public link `/m/<slug>` with QR code, a
  mobile-first guest menu, and an orders inbox.
- **What to cook**: what's at home, ranked suggestions with "buy X to unlock
  A, B" hints, a menu suggester, and shopping plans priced live across the
  chains you shop at.
- Croatian and English UI.

One Node 22 process serves the NestJS API under `/api` and the built React
app for every other route. Postgres is the only other moving part. No Docker.

## Requirements

- **Node.js 22 or newer** (`node -v`)
- **PostgreSQL 14 or newer**, installed locally or hosted

## Setup

### 1. Get a Postgres database

**Local**, for example:

```sh
# macOS (Homebrew)
brew install postgresql@17 && brew services start postgresql@17
createdb mangia
# DATABASE_URL=postgres://<your-user>@localhost:5432/mangia

# Debian/Ubuntu
sudo apt install postgresql
sudo -u postgres createuser --pwprompt mangia
sudo -u postgres createdb --owner=mangia mangia
# DATABASE_URL=postgres://mangia:<password>@localhost:5432/mangia
```

Postgres.app or the EDB installer work too; anything that gives you a
connection URL.

**Hosted**: create a database with any Postgres provider (Neon, Supabase,
Railway, Render, a managed cloud instance…) and copy its connection string.
Most hosted providers need TLS; add `?sslmode=require` to the URL if their
string doesn't already include it.

### 2. Configure

```sh
cp .env.example .env
```

Fill in at least `DATABASE_URL` and `BETTER_AUTH_SECRET`
(`openssl rand -base64 32`). Every variable is described below.

### 3. Install, migrate, run

```sh
npm install
npm run db:migrate   # applies the migrations in ./drizzle
npm run dev
```

Open <http://localhost:5173> and create an account.

In development, migrations are not applied automatically: run
`npm run db:migrate` after pulling changes that add files to `./drizzle`
(it skips migrations that are already applied). In production the server
applies them itself on startup (see `MIGRATE_ON_START`).

`npm run dev` runs three things together: the TypeScript compiler in watch
mode, the Nest server on :3000 (restarted on change), and the Vite dev
server on :5173, which proxies `/api` to :3000. Always use the :5173 URL in
development: auth cookies and `BETTER_AUTH_URL` are set up for it.

### Store prices without an API key

The app runs without a Cijene API key; price features then say "price lookup
is not set up". To try prices locally without a key, run the bundled mock
API, which serves a handful of Croatian products at a few chains:

```sh
node scripts/mock-cijene.mjs 4010
# in .env:
CIJENE_API_URL=http://localhost:4010
CIJENE_API_KEY=dev
```

## Environment variables

| Variable | Required | Default | What it does |
| --- | --- | --- | --- |
| `DATABASE_URL` | yes | | Postgres connection URL. |
| `BETTER_AUTH_SECRET` | yes | | Secret for signing sessions, at least 32 characters. Changing it signs everyone out. |
| `BETTER_AUTH_URL` | yes in production | `http://localhost:5173` | The public URL the browser uses. In development, the Vite server; in production, your site (e.g. `https://mangia.eat`). Cookies are `Secure` when it starts with `https://`. |
| `PORT` | no | `3000` | Port the Node server listens on. |
| `NODE_ENV` | no | `development` | `production` in production. |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | no | | Enable "Continue with Google" when both are set. Redirect URI: `<BETTER_AUTH_URL>/api/auth/callback/google` (in development `http://localhost:5173/api/auth/callback/google`). Accounts with the same email are linked. |
| `CIJENE_API_KEY` | no | | Key for the [Cijene API](https://cijene.dev). Without it, the app runs and price features answer "price lookup is not set up". |
| `CIJENE_API_URL` | no | `https://api.cijene.dev` | Base URL of the Cijene API (or the mock). |
| `MIGRATE_ON_START` | no | `true` in production, `false` otherwise | Apply pending migrations from `./drizzle` before the server starts listening. If a migration fails, the server exits without starting. |
| `TRUST_PROXY` | no | `loopback` | Express `trust proxy`. Behind a reverse proxy on another host, set it (e.g. `1` for one hop) so guest-order throttling sees real client IPs. |

`.env` is read by `npm run dev`, `npm start` and `npm run db:migrate`
(through Node's `--env-file-if-exists`). In production you can also set real
environment variables instead.

### About store prices

Croatian retailers must publish their price lists; the open-source
[cijene-api](https://github.com/senko/cijene-api) project collects them and
runs a hosted API. Mangia only calls that API, on demand. It never crawls or
stores prices: the only price-related data in the database is which product
(EAN) an ingredient is linked to. Responses are cached in memory for an hour.

The hosted API is free for non-commercial use; commercial use needs a paid
subscription from cijene.dev.

## Deploy to Render (free preview)

`render.yaml` is a [Render Blueprint](https://render.com/docs/infrastructure-as-code)
for a free web service and a free Postgres, both in Frankfurt:

1. In the Render dashboard: **New > Blueprint**, connect GitHub and pick this
   repository. Leave `BETTER_AUTH_URL`, `CIJENE_API_KEY` and the Google
   variables empty for now, or fill them in, and click **Apply**.
2. Wait for the first deploy, then open the service's `onrender.com` URL.

Every push to `master` builds and deploys; migrations run on startup.
`BETTER_AUTH_SECRET` is generated by Render, and `BETTER_AUTH_URL` defaults
to the service's `onrender.com` URL (`RENDER_EXTERNAL_URL`).

Free-plan limits: the service sleeps after about 15 minutes without traffic
and takes up to a minute to wake, and the free database expires after 30
days unless upgraded. Fine for a preview, not for real guests.

## Deploy as one Node process

```sh
npm ci                  # dev dependencies are needed to build
npm run build           # client -> dist/client, server -> dist/server
NODE_ENV=production npm start   # applies pending migrations, then starts
```

`npm start` runs `node dist/server/main.js`, which serves the API under
`/api` and the built client for every other path (client routes fall back to
`index.html`). On startup in production it first applies any pending
migrations from `./drizzle`, so keep that folder next to `dist/` when you
deploy. After building you may `npm prune --omit=dev`; the runtime only needs
production dependencies.

Production checklist:

- Set `BETTER_AUTH_URL` to the public `https://` URL, and register
  `<BETTER_AUTH_URL>/api/auth/callback/google` with Google if you use it.
- Put the app behind HTTPS (a reverse proxy such as Caddy or nginx, or your
  platform's TLS) and set `TRUST_PROXY` accordingly.
- Run a single instance: guest-order throttling and the price cache live in
  memory.

A minimal systemd unit:

```ini
[Unit]
Description=Mangia
After=network.target postgresql.service

[Service]
WorkingDirectory=/srv/mangia
EnvironmentFile=/srv/mangia/.env
Environment=NODE_ENV=production
ExecStart=/usr/bin/node --enable-source-maps dist/server/main.js
Restart=on-failure
User=mangia

[Install]
WantedBy=multi-user.target
```

Platforms that run a Node app from a repository (Render, Railway, Fly.io…)
work the same way: build command `npm ci && npm run build`, start command
`npm start`.

## Scripts

| Script | |
| --- | --- |
| `npm run dev` | Development: tsc watch + Nest on :3000 + Vite on :5173. |
| `npm run build` | Production build of server and client into `dist/`. |
| `npm start` | Run the production build (one process). |
| `npm test` | Unit tests (Vitest). |
| `npm run typecheck` | Type-check server and client. |
| `npm run db:generate` | Generate a migration from `src/server/db/schema.ts` changes. |
| `npm run db:migrate` | Apply migrations to `DATABASE_URL` (manual; production also does this on startup). |

## Project layout

```
src/
  server/            NestJS app, one module per feature
    auth/            Better Auth, session guard, @Public()
    prices/          CijeneClient, chains, price search
    cookbook/        ingredients, dishes, versions
    lab/             cook logs, matchups, option records
    menus/           menus, public menu, guest orders
    plan/            pantry, suggestions, shopping plans
    domain/          pure planning logic (no database or framework imports)
    db/              Drizzle schema and connection
  client/            React app (Vite root), pages are code-split
    i18n/messages/   en.ts, hr.ts
  shared/            zod schemas and types used by both sides
drizzle/             SQL migrations
scripts/             migrate, mock Cijene API
```

Conventions:

- **CQRS**: every write is a command and every read a query, each with a
  handler (`<feature>.commands.ts`, `<feature>.queries.ts`). Controllers only
  validate input with the shared zod schemas and dispatch.
- **Ownership**: every query is scoped to the signed-in user, and every id
  that arrives from the client is checked.
- **Money** is integer euro cents; prices from the API are parsed from
  decimal strings without floating point.
- **Errors**: Postgres foreign-key violations become `409 This is still
  used by…`, unique violations `409 That already exists`.
- The planning logic (dish resolution, ranking, unlock hints, menu
  suggestions, shopping plans, loop detection, option records) lives in
  `src/server/domain` as pure functions with unit tests.
