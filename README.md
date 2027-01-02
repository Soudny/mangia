# Mangia

A personal cookbook built around a shareable menu. Keep every dish you can
cook, share a menu with a QR code, and let your guests pick what they want.
Cook variations of a dish, compare them head to head, pick what to cook,
and plan the cheapest way to shop for it, using live Croatian store prices.

- **Cookbook**: ingredients (optionally linked to store products), dishes
  and components (pesto, dough, stock), each with versions. A version's
  ingredient list mixes plain items and tiered choices ("Cheese": Dukat
  Gouda _best_, store-brand Gouda _good_…). A component can have a
  store-bought alternative, so a recipe lists it under "Prepare ahead" and
  offers a variation that buys it instead. Dishes carry a course (antipasto,
  main, dessert…), which recipe import fills in along with staples, and it
  asks whether things you could buy or make are an ingredient or a component.
- **Ingredient names**: every ingredient has a Croatian and an English name
  besides its own, translated by Claude when it is added (or by an hourly
  sweep for older ones and failed tries) and editable on the ingredients
  page. Recipe import matches by all of them, and store searches look for
  each ("Kikiriki maslac" and "Peanut butter"), as do the ingredient filter,
  the recipe line picker and the duplicate check. Translation needs
  `ANTHROPIC_API_KEY`; without it the names stay as entered.
- **Ingredient categories**: every ingredient has the part of the store it is
  found in (fruit & vegetables, dairy & eggs, frozen…), worked out by Claude
  together with its missing name, by the same sweep for older ones, and
  changeable on the ingredients page by pressing its icon; pills there filter by it. The page also shows
  the photo of each ingredient's preferred product.
- **Timing**: a step can end with a wait (`[wait 12h]`, `[čekaj 30m]`) and a
  version can say how long before it is eaten or used it has to be ready
  (make ahead). From those and its components', every dish knows how far
  ahead to start ("Start the day before"), shown on the recipe, in the
  cookbook and on Let's cook; cooking plans turn it into a timeline. Cook day
  is the 8 hours before serving: anything earlier is the day before, and so on.
  Recipe import reads waits, and a part the recipe makes separately (a pizza's
  dough) becomes a component with its own ingredients and steps.
- **New dishes**: start from a link or from a recipe (or just notes) you
  paste; the read recipe fills in a form for you to check. This needs
  `ANTHROPIC_API_KEY`. Reading
  first asks which language to write the recipe in (Croatian or English, the
  UI's by default) and translates it when the source is in the other. A read
  recipe is metric: ounces, pounds and cups become grams or millilitres,
  °F becomes °C and inches centimetres; spoons, pinches, cloves and cans stay.
  Before reading, the cook can also say what they would do differently ("skip
  the cream, half the sugar"), which is worked into the ingredients and steps. The method
  stays plain text, with tools for it: Enter continues the numbered steps, and
  buttons add a step, number the lines, put a pause or a photo on the step the
  cursor is in, and preview it as the recipe page shows it. A dish read from
  a link keeps it as its starting point. Deleting a dish asks why (optional);
  reading the same link again later shows what you deleted and why, and reads
  it only if you choose "Read it anyway". Links count as the same without
  `www.`, tracking parameters or a trailing slash, and a YouTube video counts
  as the same however its link is written.
- **Editing by asking**: when editing a recipe, the cook can say what to change
  ("coconut milk instead of cream, for 6") and Claude changes the ingredients,
  method, servings and timing together, in the form, for them to check, undo or
  ask again. Nothing is saved, and no new ingredient created, until they save.
  Needs `ANTHROPIC_API_KEY`, like recipe import.
- **Variations**: trying a variation asks what will be different, and creates
  a copy with that worked into the ingredients and steps, named after the change
  (or a plain copy to edit by hand). A version copied from another highlights
  what differs from it: ingredients and steps added, changed (amount, note, options, wording or
  wait) or taken out (struck through). Hovering one, or tapping its tag, shows
  what the original has. Differences can be hidden.
- **Store products**: an ingredient links to products by barcode, whichever
  store sells them: the one you prefer, then alternatives. The link dialog
  shows which of your stores have each one. When a cooking plan's stores
  don't have the preferred product, the shopping plan buys the first
  alternative they do have and says so.
- **Lab** (from a dish's Lab button): the dish's reviews from its cooking
  plans, grouped by version, the most recently cooked first. Each version
  shows its average rating (to the quarter star), the latest word on each
  store product used in it per ingredient (works well, okay or avoid), and
  every review with its date, plan, rating and notes. The recipe marks each
  ingredient whose products were judged; hovering or tapping the mark lists
  them.
- **Sharing a recipe** (a dish's Share button): make it public and it gets a
  link `/r/<slug>` anyone can read without an account: the main version, and
  each homemade component it uses with its own recipe. A signed-in cook can
  save a copy to their cookbook: ingredients and components they already have
  by name are reused, the rest are added, photos are copied, and a name they
  already use gets a number. Turning sharing off stops the link; turning it on
  again brings back the same one.
- **Menus**: dishes grouped by course, a public link `/m/<slug>` with QR code, a
  mobile-first guest menu, and an orders inbox.
- **Photos**: a photo per dish and per step, uploaded from a phone or taken
  from the recipe page or video a dish is read from. They show on the dish,
  in the cookbook and on guest menus.
- **Let's cook**: dishes by course, with or without a menu, and a menu
  suggester. Pick dishes, portions and, for a dish with variations, which
  version to cook (its main one unless you pick another) to make a cooking
  plan.
- **Cooking plans**: everything between picking dishes and the meal, in three
  tabs. The list shows a row per plan, newest first: its dishes, servings, how
  many days it takes and how much is ticked off, with archive and delete.
  Archived plans are kept out of the list until you show them.
  - **Freezer**: a component can be marked as one to make in advance and
    freeze (its Edit button). A plan that uses it asks whether it is already in
    the freezer; if so, the plan skips making it, and what it needs (its own
    components' ingredients too) comes off the shopping list and the prices.
  - **Timeline**: what to do and when, counted back from serving and grouped
    by day (days before, cook day). Each recipe's method is split where it
    waits ("mix and knead, then leave it for 1 day"); components come before
    the dishes that use them, a component two dishes share is made once, and
    the shopping goes before the first recipe that needs something bought.
    Tick off what's done; the ticks are saved with the plan.
  - **Shopping**: amounts scaled to the portions, staples ticked as at home
    (untick what ran out), everything else to buy (tick what you have),
    grouped by where it is in the store in the order you walk it,
    product options per item, and prices compared live across the plan's
    stores. A product you said to avoid in one of the plan's dishes is
    flagged on the item, and the shopping plan buys an alternative instead
    (saying why), or warns when nothing else is sold there. A product you
    said works well in one of the plan's dishes is hinted on the item,
    without changing what you buy.
  - **Review**: each dish on its own, as the version cooked: a rating from 1
    to 5 stars in quarters, notes, and for each ingredient the store product
    actually used (a linked one or any found by search) and whether it works
    well in this dish, is okay, or should be avoided.
- Croatian and English UI. Each cook's choice is kept with their account and
  applied whenever they sign in, on any device.

One Node 24 process serves the NestJS API under `/api` and the built React
app for every other route. Postgres is the only other moving part. No Docker.

## Requirements

- **Node.js 22 or newer** (`node -v`)
- **pnpm**, through Corepack, which ships with Node: `corepack enable` once
  (or prefix the commands below with `corepack`)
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
pnpm install
pnpm db:migrate   # applies the migrations in apps/api/drizzle
pnpm dev
```

Open <http://localhost:5173> and continue with Google: accounts are created
only that way (set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`). The sign-in
form takes an email and password for an account that already has one.

In development, migrations are not applied automatically: run
`pnpm db:migrate` after pulling changes that add files to `apps/api/drizzle`
(it skips migrations that are already applied). In production the server
applies them itself on startup (see `MIGRATE_ON_START`).

`pnpm dev` runs every package's dev script together: the contracts compiler
in watch mode, the API compiler in watch mode with the Nest server on :3000
(restarted on change), and the Vite dev server on :5173, which proxies `/api`
to :3000. Always use the :5173 URL in
development: auth cookies and `BETTER_AUTH_URL` are set up for it.

### Store prices without an API key

Without `CIJENE_API_KEY`, prices come from the free daily archives that
cijene.dev publishes (a zip of every chain's price lists, about 300 MB). A
worker imports the newest one into the database and keeps only what the app
uses: for each chain and barcode, the lowest, highest and average price
across the chain's stores. Each import replaces the previous prices.

- In production the worker runs inside the server: shortly after startup and
  then every `PRICE_IMPORT_INTERVAL_HOURS` (default 6), it imports the newest
  archive if it isn't imported yet. An import takes about two minutes and the
  app keeps serving meanwhile.
- In development the worker is off by default. Import once by hand (after
  `pnpm build` or while `pnpm dev` runs):

```sh
pnpm prices:import                  # newest archive, unless already imported
pnpm prices:import --force          # import it again
pnpm prices:import --file 2026-11-30.zip --date 2026-11-30   # a zip on disk
```

`pnpm prices:import` also suits a cron job if you'd rather turn the
in-process worker off. Two imports never run at once (a Postgres advisory
lock), and the server notices an import done by another process within five
minutes. Until the first import finishes, price features say prices are not
loaded yet.

The imported data takes about 350 MB in Postgres (some 700,000 chain prices
for 385,000 products). Products whose barcode isn't a valid EAN/GTIN are
skipped, since they can't be matched across chains. A chain missing from a
day's archive keeps its previous prices; each price shows its date.

To try the API path locally without a key, run the bundled mock API, which
serves a handful of Croatian products at a few chains:

```sh
node apps/api/scripts/mock-cijene.mjs 4010
# in .env:
CIJENE_API_URL=http://localhost:4010
CIJENE_API_KEY=dev
```

## Environment variables

| Variable                                   | Required          | Default                                 | What it does                                                                                                                                                                                                            |
| ------------------------------------------ | ----------------- | --------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `DATABASE_URL`                             | yes               |                                         | Postgres connection URL.                                                                                                                                                                                                |
| `BETTER_AUTH_SECRET`                       | yes               |                                         | Secret for signing sessions, at least 32 characters. Changing it signs everyone out.                                                                                                                                    |
| `BETTER_AUTH_URL`                          | yes in production | `http://localhost:5173`                 | The public URL the browser uses. In development, the Vite server; in production, your site (e.g. `https://mangia.eat`). Cookies are `Secure` when it starts with `https://`.                                            |
| `PORT`                                     | no                | `3000`                                  | Port the Node server listens on.                                                                                                                                                                                        |
| `NODE_ENV`                                 | no                | `development`                           | `production` in production.                                                                                                                                                                                             |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | no                |                                         | Enable "Continue with Google" when both are set. Redirect URI: `<BETTER_AUTH_URL>/api/auth/callback/google` (in development `http://localhost:5173/api/auth/callback/google`). Accounts with the same email are linked. |
| `CIJENE_API_KEY`                           | no                |                                         | Key for the [Cijene API](https://cijene.dev). Without it, prices come from the daily archives (see above).                                                                                                              |
| `CIJENE_API_URL`                           | no                | `https://api.cijene.dev`                | Base URL of the Cijene API (or the mock).                                                                                                                                                                               |
| `PRICE_SOURCE`                             | no                | `auto`                                  | `api`, `archive`, or `auto`: the API when `CIJENE_API_KEY` is set, otherwise the archives.                                                                                                                              |
| `PRICE_IMPORT_INTERVAL_HOURS`              | no                | `6` in production, `0` otherwise        | How often the in-process worker looks for a newer archive. `0` turns it off.                                                                                                                                            |
| `PRICE_ARCHIVE_LIST_URL`                   | no                | `https://api.cijene.dev/v0/list`        | List of daily archives.                                                                                                                                                                                                 |
| `MIGRATE_ON_START`                         | no                | `true` in production, `false` otherwise | Apply pending migrations from `./drizzle` before the server starts listening. If a migration fails, the server exits without starting.                                                                                  |
| `TRUST_PROXY`                              | no                | `loopback`                              | Express `trust proxy`. Behind a reverse proxy on another host, set it (e.g. `1` for one hop) so guest-order throttling sees real client IPs.                                                                            |
| `CLIENT_IP_HEADER`                         | no                | —                                       | A header your edge sets to the client's address and clients cannot forge (`cf-connecting-ip` behind Cloudflare). Sign-in and guest-order rate limits use it instead of `X-Forwarded-For`.                               |

`.env` is read by `npm run dev`, `npm start` and `npm run db:migrate`
(through Node's `--env-file-if-exists`). In production you can also set real
environment variables instead.

### About store prices

Croatian retailers must publish their price lists; the open-source
[cijene-api](https://github.com/senko/cijene-api) project collects them,
runs a hosted API and publishes a daily archive of the raw data. Mangia uses
either:

- **the hosted API** (with `CIJENE_API_KEY`), called on demand. Nothing is
  stored; responses are cached in memory for an hour. Free for
  non-commercial use; commercial use needs a paid subscription.
- **the daily archives** (no key), imported into the `price_chain_products`
  and `price_products` tables, which hold only the latest prices.

Either way, the rest of the app only stores which product (EAN) an
ingredient is linked to.

## Deploy to AWS Lightsail (production)

One Lightsail instance (`micro_3_0`: 1 GB, about $7/month, IPv4 included) runs
everything: the Node server, Postgres, Caddy for HTTPS, and systemd timers for
the price import and a nightly database backup. GitHub Actions builds and deploys
it. The files are in `deploy/lightsail/`.

1. Create an Ubuntu 24.04 instance with a static IP, ports 22, 80 and 443 open.
2. Copy `deploy/lightsail/` to it and run
   `sudo ./setup.sh <site address> "<public deploy key>"`:
   a domain pointing at the static IP, or `<ip-with-dashes>.sslip.io` until
   there is one. It creates the database and `/etc/mangia/env` with generated
   secrets.
3. Fill in the keys in `/etc/mangia/env` (S3, Google, Anthropic, Supadata), then
   `sudo systemctl restart mangia`. Add `<site>/api/auth/callback/google` to the
   Google OAuth client's redirect URIs.

- **Deploys:** a push to master runs the CI workflow on GitHub; when its checks
  pass, it packs the build and sends it to the server, where `mangia-release`
  unpacks it into `/srv/mangia/releases/`, switches `/srv/mangia/current` and
  restarts; when the new release fails `/api/health` it goes back to the
  previous one and the workflow fails. The steps and their output are in the
  run's `deploy` job. Deploy again by re-running it, or with "Run workflow".
- **Deploy access:** the workflow's `production` environment (master only) has the
  secret `DEPLOY_SSH_KEY` and the variables `DEPLOY_HOST` and
  `DEPLOY_KNOWN_HOSTS` (from `ssh-keyscan -t ed25519 <host>`). The key's public half
  is `setup.sh`'s second argument; on the server it can only run `mangia-release`.
- **Prices:** `mangia-prices.timer`, at 15:00 and 21:00 UTC.
- **Backups:** `mangia-backup.timer` dumps the database nightly to
  `s3://$S3_BUCKET/backups/`, kept 14 days by a bucket lifecycle rule. Restore
  with `gunzip -c <file> | psql "$DATABASE_URL"`.
- **Photos:** kept in the private S3 bucket and served by the API. The S3 keys
  come from an IAM user allowed `s3:PutObject`, `s3:GetObject` and
  `s3:DeleteObject` on the bucket's objects and `s3:ListBucket` on the bucket;
  backups use the same keys. In development, photos go to `.data/images`.
- **Changing the address:** run `setup.sh` again with the new one; it updates
  Mangia's Caddy file and `BETTER_AUTH_URL` and keeps the rest. Caddy also redirects `www.`
  to the bare address.
- **Other apps on the server:** each has its own Caddy file in
  `/etc/caddy/sites/`; Mangia's is `mangia.caddy`, and its scripts touch no
  other. Point the app's domain at the static IP, run it on a free port on
  127.0.0.1 (Mangia has 3000) and add `/etc/caddy/sites/<app>.caddy`:

  ```
  app.example.com {
  	encode zstd gzip
  	reverse_proxy 127.0.0.1:3001
  }
  ```

  Then check and load it:
  `sudo caddy validate --adapter caddyfile --config /etc/caddy/Caddyfile && sudo systemctl reload caddy`.
  Always check first: one broken file stops Caddy from starting for every app.
  Give each app its own system user, and its own Postgres role and database.
  A server set up before this needs
  `sudo /srv/mangia/current/deploy/lightsail/setup-caddy.sh <site address>` once.

## Deploy as one Node process

```sh
pnpm install --frozen-lockfile   # dev dependencies are needed to build
pnpm build                       # contracts, then the API and the web app
NODE_ENV=production pnpm start   # applies pending migrations, then starts
```

`pnpm start` runs `node apps/api/dist/main.js`, which serves the API under
`/api` and the built web app (`apps/web/dist`) for every other path (client
routes fall back to `index.html`). On startup in production it first applies
any pending migrations from `apps/api/drizzle`, so deploy the repository
with its build output rather than `dist/` alone.

Production checklist:

- Set `BETTER_AUTH_URL` to the public `https://` URL, and register
  `<BETTER_AUTH_URL>/api/auth/callback/google` with Google if you use it.
- Put the app behind HTTPS (a reverse proxy such as Caddy or nginx, or your
  platform's TLS) and set `TRUST_PROXY` accordingly.
- Run a single instance: guest-order throttling and the price cache live in
  memory.
- Without an API key, give Postgres room for about 350 MB of price data and
  the server a few hundred MB of free disk in the temp directory while an
  archive downloads.

A minimal systemd unit:

```ini
[Unit]
Description=Mangia
After=network.target postgresql.service

[Service]
WorkingDirectory=/srv/mangia/apps/api
EnvironmentFile=/srv/mangia/.env
Environment=NODE_ENV=production
ExecStart=/usr/bin/node --enable-source-maps dist/main.js
Restart=on-failure
User=mangia

[Install]
WantedBy=multi-user.target
```

Platforms that run a Node app from a repository (Render, Railway, Fly.io…)
work the same way: build command
`corepack enable && pnpm install --frozen-lockfile && pnpm build`, start
command `pnpm start`.

## Scripts

Run from the repository root.

| Script                              |                                                                                       |
| ----------------------------------- | ------------------------------------------------------------------------------------- |
| `pnpm dev`                          | Development: contracts and API compilers in watch mode, Nest on :3000, Vite on :5173. |
| `pnpm build`                        | Production build of every package (`packages/contracts`, `apps/api`, `apps/web`).     |
| `pnpm start`                        | Run the production build (one process).                                               |
| `pnpm check`                        | Everything CI runs: format check, lint, type check and tests.                         |
| `pnpm lint` / `pnpm lint:fix`       | ESLint over the whole repository (fails on any warning).                              |
| `pnpm format` / `pnpm format:check` | Prettier.                                                                             |
| `pnpm typecheck`                    | Type-check every package.                                                             |
| `pnpm test`                         | Unit, handler, route and hook tests (Vitest).                                         |
| `pnpm db:generate`                  | Generate a migration from `apps/api/src/shared/db/schema.ts` changes.                 |
| `pnpm db:migrate`                   | Apply migrations to `DATABASE_URL` (manual; production also does this on startup).    |
| `pnpm prices:import`                | Import the newest daily price archive once (needs a build).                           |

A pre-commit hook (installed by `pnpm install`) lints and formats the staged
files; CI (`.github/workflows/ci.yml`) runs `pnpm check` and a build on every
push and pull request.

## Project layout

The code follows `coding-styleguide.md`: features first, commands and
queries kept apart, one use case per file, thin components.

```
packages/
  contracts/src/<area>/        Zod schemas + inferred types shared by API and web
                               (one schema per command, query and response)
apps/
  api/                         NestJS + @nestjs/cqrs
    drizzle/                   SQL migrations
    scripts/                   migrate, mock Cijene API
    src/
      app/                     composition root (AppModule)
      features/<feature>/
        commands/<use-case>/   <use-case>.handler.ts (+ .test.ts)
        queries/<use-case>/    <use-case>.handler.ts
        domain/                pure business rules with unit tests
        <feature>.repository.ts
        <feature>.controller.ts  HTTP adapter: parse, dispatch one handler, return
        <feature>.module.ts
      shared/                  db, errors, auth, config, http, cookbook graph,
                               ownership checks, price sources, test helpers
  web/                         React + Vite + TanStack Query + React Hook Form
    src/
      app/                     router, providers, shell, home page
      features/<feature>/
        api/                   one hook per query or command
        hooks/                 UI logic (forms, filters, toggles)
        model/                 pure helpers with unit tests
        components/            presentational: props in, JSX out
        routes/                containers: call data hooks, handle loading/error/empty
        index.ts               the feature's public API
      shared/                  api client, query keys, shared read hooks, i18n,
                               errors, formatting, UI kit, product search
```

Features: `auth`, `health`, `ingredients`, `dishes`, `lab`, `menus`, `plan`
and `prices`.

Conventions (most are enforced by `eslint.config.js`):

- **Commands and queries**: a command changes state and returns nothing or
  `{ id }`; a query is a `GET` and never writes. Each has its own handler
  and contract schema. Handlers never call each other.
- **Boundaries**: features never import each other; code used by two or more
  features lives in `shared/`. Dependencies flow `shared` → `features` →
  `app`. The API and the web app share code only through
  `@mangia/contracts`.
- **Thin components**: presentational components never fetch or catch
  errors. Command hooks own cache invalidation and surface error codes.
- **Errors**: handlers throw `AppError` subclasses with a stable `code`
  (`shared/errors/app-error.ts`); one filter maps them to
  `{ code, message, params? }`. Postgres foreign-key and unique violations
  become `still_used` and `already_exists`. The web app maps codes to text.
- **Ownership**: every query is scoped to the signed-in user, and every id
  that arrives from the client is checked.
- **Money** is integer euro cents; prices from the API are parsed from
  decimal strings without floating point.
- **Size**: at most 150 lines per file and 80 per function.

## Design

The design system lives in code:

- **Tokens and rules** (colour, type, radius, the one shadow): the top of
  `apps/web/src/shared/ui/styles.css`. Tailwind classes use the token names directly
  (`bg-paper`, `text-muted`, `bg-basil`, `border-line-strong`, …).
- **Logo:** `apps/web/src/shared/ui/logo-lockup.tsx` (drawn from the brand
  SVGs), `apps/web/public/favicon.svg` and `app-icon.svg`. Never retype
  the wordmark in a font, straighten the tag, or recolour it.
- **Home-screen icons:** `apple-touch-icon.png` (180 px, for iOS, which takes
  no SVG) and `icon-192.png` / `icon-512.png` (for the web manifest), all
  rendered from `app-icon.svg` drawn square: the phone rounds the corners. Render
  them again if the icon changes.
- **Tag yellow** has two jobs only: the logo and the cheapest price
  (`.price-tag`). Badges, banners and warnings use basil.

Voice:

- **Warm, short and plain.** Talk like a host, not a system: "Tap what you'd
  like", "You have everything you need."
- **Croatian and English, equally.** Write each string natively in both;
  never translate word for word. Croatian uses _ti_ with the cook and _Vi_
  with guests.
- **Name the food, not the feature.** "Buy mozzarella and you can make pizza
  and caprese", not "2 dishes unlocked".
- **Numbers are honest.** Prices say where they come from and when.
- **Sentence case everywhere,** never all caps. Food is described in words,
  never with emoji or dish illustrations.
