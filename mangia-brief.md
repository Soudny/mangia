# Mangia: build brief

You are building **Mangia** (domain: mangia.eat) from an empty folder. Work
milestone by milestone (see the end), commit after each one with a clear
message, and keep the app runnable at every commit. Ask me before deviating
from a hard constraint.

## What the app is

A personal cookbook built around a shareable menu. I keep every dish I can
cook, share a menu with a QR code, and my wife or friends pick what they
want. It also helps me improve as a cook: I cook variations of a dish,
compare them head to head, and the app tells me what I can make with what's
at home and the cheapest way to shop for the rest, using live Croatian store
prices. Croatia first, but built so it can become a product for many
independent users.

## Hard constraints

- **One Node monolith.** A single repository with a single `package.json`.
  No npm workspaces, no shared packages, no separate frontend repo, no
  Docker or docker-compose.
- **Single process in production.** The Node server serves the API under
  `/api` and the built frontend for every other route.
- **TypeScript everywhere**, strict mode, Node 22.
- **Backend:** NestJS with `@nestjs/cqrs`, using CQRS from day one.
- **Frontend:** React with Tailwind CSS, built with Vite.
- **Database:** Postgres through `DATABASE_URL`, either installed locally or
  hosted. Use Drizzle ORM and drizzle-kit migrations.
- **No price database.** Store prices are fetched on demand from the Cijene
  API (details below). Do not crawl, import, mirror, or store price lists.
  The only price-related data we store is which store product (EAN) an
  ingredient is linked to.

## Suggested layout

```
src/
  server/            NestJS app (modules per feature)
  client/            React app (Vite root)
  shared/            zod schemas and types used by both, imported by relative path
drizzle/             migrations
package.json         one package; scripts: dev, build, start, test, db:generate, db:migrate
```

- **Development:** `npm run dev` runs the Nest server on :3000 and the Vite dev
  server on :5173 together (e.g. with `concurrently`). Vite proxies `/api` to
  :3000.
- **Production:** `npm run build` builds the client into `dist/client` and the
  server into `dist/server`. `npm start` runs one Node process that serves
  both, e.g. with `@nestjs/serve-static`, falling back to `index.html` for
  client routes.
- Use separate tsconfigs for server and client inside the same package.

## Coding standards

- **CQRS:** every write is a Command with a handler, and every read is a
  Query with a handler. Controllers only validate input and dispatch to the
  command or query bus. Group a feature's commands in `<feature>.commands.ts`
  and its queries in `<feature>.queries.ts`.
- **Validation:** validate all input with zod schemas from `src/shared`, and
  use the same schemas in the client forms.
- **Pure domain logic:** the planning logic (described below) lives in pure
  functions with no database or framework imports, with unit tests.
- **Money:** always integer euro cents.
- **Errors:** map Postgres errors to readable HTTP responses. A foreign-key
  violation (23503) becomes 409 "still used by…"; a unique violation (23505)
  becomes 409 "already exists".
- **Ownership:** every query is scoped to the signed-in user, and every
  referenced id is checked for ownership.

## Authentication

- Use **Better Auth** with email/password and Google sign-in. Google is
  enabled only when `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are set.
- Use account linking with Google as a trusted provider.
- Store sessions in Postgres via the Drizzle adapter, sent as an HTTP-only
  cookie.
- Add a global Nest guard requiring a session, with a `@Public()` decorator
  for public routes.
- Expose `GET /api/auth-config` returning `{ googleEnabled }` so the login
  page knows which options to show.
- Password-reset emails: log the link in development, and put the sending
  behind an interface so a mail provider can be plugged in later.

## Features

### Ingredients

Each ingredient belongs to one user and has:

- name, and an optional category
- `isStaple`: salt, oil and the like, which always count as at home
- an optional linked store product: `productEan` plus a `productLabel`
  (brand, name and size)

Brand matters, because quality varies. Comparing brands works by making
"Dukat Gouda" and "store-brand Gouda" separate ingredients and putting both
as options in a recipe choice.

### Dishes, components and versions

- A **dish** goes on menus. A **component** (pesto, dough, stock) is a recipe
  used inside other recipes.
- Each has one or more **versions** with: name, instructions, servings,
  status (`experimental`, `active` or `retired`), and a parent version (the
  version it was copied from).
- One version is the **main version** (champion). Menus and suggestions use
  it. It must stay active, and it can't be deleted while it is the main
  version. A recipe always keeps at least one version.
- "Try a variation" copies a version into a new experimental one.
- A version's ingredient list is made of ordered lines. Each line is either:
  - an **item**: one ingredient or one component, with optional quantity,
    unit and note; or
  - a **choice** (slot): a name such as "Cheese", plus options. Each option
    is an ingredient or component with a tier for this dish: `best`, `good`,
    `fallback` or `no` (doesn't work).
- **Loop protection:** reject saving lines that would make a recipe contain
  itself, directly or through components. Check every version of each
  component, not just the main one.

### Lab (iterating on a dish)

- **Cook log:** which version was cooked, the date, an optional 1–5 rating,
  notes, and which option was used for each choice. Store the choices as a
  snapshot of `[{ slotName, ref }]` so history survives later recipe edits.
- **Matchup:** two cook logs of the same dish, a winner (`a`, `b` or `draw`),
  criteria (taste, effort, cost, guests preferred it) and notes.
- **Option records:** a win/loss/draw count per choice option, derived from
  matchups. A matchup only counts for a choice when the two cooks used
  different options in it (match choices by name, case-insensitive).
- I set tiers myself. The records are evidence shown next to them, not an
  automatic ranking.

### Menus and guests

- A user can have many menus. Each menu has a name, a note for guests,
  ordered sections such as "Starters" and "Mains" (dishes can also sit
  outside any section), and a visibility switch.
- Each menu has an unguessable public link `/m/<slug>`: 10 random characters
  from an alphabet without confusable characters. "Make a new link" replaces
  the slug, which retires old QR codes.
- Show a QR code for the link, with buttons to copy the link and download the
  QR code as SVG.
- The **public menu** needs no login and is mobile-first. Guests see dish
  names and descriptions only, never recipes. They tap dishes, enter their
  name and an optional note, and send an order.
- Throttle orders per IP. Store each ordered dish's name as a snapshot.
- The **orders inbox** shows statuses `new` → `seen` → `done`, with a count of
  new orders in the navigation.
- Only dishes can go on menus, not components.

### What to cook (pantry, suggestions, shopping)

- **Pantry:** "what's at home" is a set of ingredient ids and component ids
  (already-made components such as a jar of pesto). It is replaced as a whole
  when saved. Don't track quantities.
- **Resolving a dish against the pantry** (pure function), done through its
  main version:
  - An item needs its ingredient. Staples always count as present.
  - A component counts as present if it's in the pantry. Otherwise, resolve
    the component's own main version recursively, guarding against loops.
  - A choice tries its options from best tier to worst, skipping `no`, and
    uses the first option that needs nothing bought. If every option needs
    something, it uses the option needing the fewest purchases; on a tie,
    the better tier wins.
  - The result is: the set of missing ingredients; a quality (the worst tier
    used); the choices made; and a problem message if the dish can't be
    resolved (no main version, a loop, or a choice with no usable options).
- **Suggestions:** dishes ranked with cookable ones first, then by fewest
  missing, then by best quality, then by name. Include "buy X to unlock A, B"
  hints: ingredients that alone make one or more dishes cookable.
  Suggestions can be limited to one menu.
- **Suggest a menu of N dishes:** pick greedily, each step adding the dish
  that brings the fewest new ingredients to buy, with better quality winning
  ties. Return the picks and the combined list of what to buy.
- **Shopping plan** for selected dishes:
  1. Take the union of their missing ingredients.
  2. Price each ingredient that has a linked EAN, live, at the user's chosen
     chains.
  3. Try every combination of up to `maxStores` chains (1–3). In each
     combination, buy each item where it's cheapest.
  4. Drop any combination containing a chain that ends up unused.
  5. Each store beyond the first adds a "visit cost" (default €2), meaning
     "an extra stop is only worth it if it saves at least this much".
  6. Rank plans by fewest uncovered items, then lowest total, then fewest
     stores. Return the top 3, plus the best single-store plan if it isn't
     already among them.
  7. List the ingredients with no linked product separately, as unpriced.

  If prices can't be fetched at all, return a clear note instead of failing.

### Stores

- Users pick the chains they shop at. Searches and shopping plans use only
  those chains, or all known chains if the user hasn't picked any (and the
  UI says so).

### Language

- The UI is in Croatian and English from the start, with all strings in
  message files and a language switch.
- The public menu follows the guest's browser language.
- Format money and dates with `hr-HR` conventions and EUR.

## Store prices: the Cijene API, on demand

Croatian retailers are legally required to publish their price lists. The
open-source project https://github.com/senko/cijene-api collects and cleans
them, and runs a hosted HTTP API. **We only call that hosted API.** We never
run the crawler or store prices.

### Access

- Base URL: `https://api.cijene.dev`, configurable as `CIJENE_API_URL`.
- Authentication: the header `Authorization: Bearer <CIJENE_API_KEY>`. Keys
  come from https://cijene.dev.
- The API is free for non-commercial use; commercial use needs a paid
  subscription.
- The app must run without a key. In that case, price features respond with
  "price lookup is not set up".
- The service is FastAPI, so check its OpenAPI docs (usually at `/docs`) to
  confirm the details below before relying on them.

### Endpoints we use (v1)

**`GET /v1/chains/`**

Returns `{ "chains": ["konzum", "lidl", ...] }`.

**`GET /v1/products/?q=<text>&chains=<comma-separated codes>&limit=<n>&fuzzy=true`**

Searches products by name and brand. Returns:

```json
{ "products": [ {
    "ean": "385...",
    "brand": "Dukat",
    "name": "Gouda 400 g",
    "quantity": "400",
    "unit": "g",
    "chains": [ {
        "chain": "konzum",
        "code": "...",
        "name": "...",
        "brand": "...",
        "category": "...",
        "unit": "g",
        "quantity": "400",
        "min_price": "4.99",
        "max_price": "5.49",
        "avg_price": "5.12",
        "price_date": "2026-11-27"
    } ]
} ] }
```

**`GET /v1/products/<ean>/?chains=<codes>`**

Returns one product, in the same shape as an item of `products` above.
Returns 404 if the barcode is unknown.

**`GET /v1/prices/?eans=<comma-separated>&chains=<codes>&city=<city>&lat=<lat>&lon=<lon>&d=<km>`**

Latest prices per individual store. Returns:

```json
{ "store_prices": [ {
    "chain": "lidl",
    "ean": "385...",
    "price_date": "2026-11-27",
    "regular_price": "1.29",
    "special_price": null,
    "unit_price": "3.23",
    "best_price_30": "1.19",
    "anchor_price": null,
    "store": {
        "code": "...",
        "address": "...",
        "city": "Zagreb",
        "lat": 45.8,
        "lon": 15.9
    }
} ] }
```

Not needed for the first version; keep it in the client for later
per-location comparisons.

### Rules for using it

- Prices arrive as **decimal strings**. Convert them to integer cents by
  parsing the string (no floating-point math), and accept numbers too.
- Wrap the API in one typed client (`CijeneClient`):
  - Validate every response with zod and map it to our own camelCase shapes.
    The rest of the app never sees the raw API format.
  - Use a 10-second timeout, and retry once on 502, 503, 504 or network
    errors.
  - Cache responses in memory for 1 hour, with a size cap of about 500
    entries. Prices are published daily, so an hour costs no freshness.
  - Make a 404 on a product lookup return `null`.
- **Linking an ingredient to a product:** on the ingredient screen, "Link
  product" opens a search pre-filled with the ingredient's name. Results are
  debounced and limited to the user's chains. Each result shows brand, name,
  size and the cheapest chain price. Picking one saves its EAN and label on
  the ingredient. That's the only thing persisted.
- **Shopping plans** look up each linked EAN with
  `GET /v1/products/<ean>/?chains=...`, at most 5 at a time, and use each
  chain's `min_price`.
- Also provide a standalone "Check a price" search page. On each chain's
  price, show its `price_date`, as "prices as of …".

### Hardcoded chain list

Users pick from this list. The codes match the API's.

- **Major chains:** konzum (Konzum), lidl (Lidl), kaufland (Kaufland),
  spar (Spar), plodine (Plodine), tommy (Tommy), studenac (Studenac),
  eurospin (Eurospin), ktc (KTC), metro (Metro).
- **Smaller and regional chains:** trgocentar (Trgocentar), zabac (Žabac),
  vrutak (Vrutak), ribola (Ribola), ntl (NTL), boso (Boso),
  brodokomerc (Brodokomerc), lorenco (Lorenco), trgovina-krk (Trgovina Krk),
  roto (Roto), jadranka_trgovina (Jadranka Trgovina), gavranovic (Gavranović),
  branka (Branka), djelo_vodice (Djelo Vodice), bure (Bure), dukat (Dukat),
  stanic (Diskont Stanić), stridon (Stridon), pivac (Pivac).
- **Drugstores:** dm (dm), bipa (Bipa).

Deliberately excluded: zoocity and petcentar (pet shops) and inovine
(newsstands). On startup, if a key is set, call `/v1/chains/` in the
background and log any difference from this list. Never block startup on it.

## Data model (Drizzle, Postgres)

- **Better Auth tables:** `user` (text id), `session`, `account`,
  `verification`.
- `ingredients`: id, user_id, name (unique per user), category, is_staple,
  product_ean, product_label.
- `dishes`: id, user_id, name, description, kind (`dish` or `component`),
  champion_variant_id (nullable, FK to variants, ON DELETE SET NULL).
- `variants`: id, dish_id (cascade), parent_variant_id (set null), name,
  instructions, status, servings.
- `variant_lines`: id, variant_id (cascade), position, kind (`item` or
  `slot`), ingredient_id or component_dish_id (both RESTRICT), slot_name,
  quantity, unit, note.
- `slot_options`: id, line_id (cascade), position, ingredient_id or
  component_dish_id (RESTRICT), tier, note.
- `cook_logs`: id, user_id, variant_id (cascade), cooked_at, rating, notes,
  choices (jsonb).
- `matchups`: id, user_id, dish_id, cook_log_a_id, cook_log_b_id, winner,
  criteria (text[]), notes.
- `menus`: id, user_id, name, description, public_slug (unique), is_public.
- `menu_sections`: id, menu_id, name, position.
- `menu_items`: menu_id, section_id (nullable), dish_id, position; unique on
  (menu, dish).
- `guest_orders`: id, menu_id, guest_name, note, status.
- `guest_order_items`: order_id, dish_id (set null), dish_name.
- `pantry_items`: user_id, item_type (`ingredient` or `component`), item_id.
- `user_preferred_chains`: user_id, chain_code.

Load a user's whole cookbook into an in-memory graph for planning. At
home-cook scale (hundreds of recipes) that's fine.

## Pitfalls already found (avoid repeating them)

- **Better Auth and Nest modules:** Better Auth ships ESM while Nest compiles
  to CommonJS. Use TypeScript ≥ 5.8 with `"module": "NodeNext"` and
  `"moduleResolution": "NodeNext"` in the server tsconfig. Node 22 can then
  `require()` the ESM package.
- **Better Auth and body parsing:** create the Nest app with
  `bodyParser: false`. Mount `toNodeHandler(auth)` on the Express instance at
  `/api/auth/{*path}` (Express 5 syntax), then call
  `app.useBodyParser('json')`.
- **Dependency versions:** Better Auth needs `drizzle-orm` ≥ 0.45 and
  `drizzle-kit` ≥ 0.31.
- **Auth URLs in development:** the browser reaches the API through the Vite
  proxy, so set `BETTER_AUTH_URL=http://localhost:5173`. The Google redirect
  URI is then `http://localhost:5173/api/auth/callback/google`.
- **Drizzle subqueries:** column references inside `sql` subqueries can lose
  their table qualifier and count the wrong rows. Use grouped queries for
  counts instead.
- **Deleting a dish:** dishes and variants reference each other. Set
  `champion_variant_id` to null before deleting a dish.
- **Code splitting:** split client pages so guests opening `/m/<slug>` don't
  download the whole app.

## Look and feel

- **Palette:** sage-tinted off-white background (#f3f5f2), deep green-grey
  text (#22302a), basil green for actions (#3d6b4f), and shelf-label yellow
  (#f5c518) reserved for marking the cheapest price, drawn like a slightly
  rotated price tag.
- **Dark mode:** support it, with color tokens redefined under
  `prefers-color-scheme`.
- **Fonts:** Figtree for text; Barlow Condensed for prices and numbers.
- **Style:** a calm, practical interface with no gradients or decorative
  clutter. The public menu should feel like a nice restaurant menu on a
  phone.

## Testing

- Unit tests for:
  - dish resolution: tiers, staples, components, missing main version, loops
  - ranking and unlock hints
  - greedy menu picking
  - loop detection
  - option records
  - shopping plans: visit cost, maxStores, uncovered items, best single store
  - money parsing
  - the Cijene client, with mocked fetch: auth header, query params, cents
    mapping, caching, 404 returning null, retry once, shape validation,
    missing key
- Before finishing each milestone, run the server against a real Postgres
  and exercise its endpoints. Use a mock HTTP server in place of the Cijene
  API.

## Milestones (commit after each)

1. **Scaffold:** single package, Nest + Vite dev setup, production build that
   serves both from one process, Drizzle, config validated with zod, error
   filter.
2. **Auth:** email/password and Google, session guard, login page, app shell
   with navigation.
3. **Prices:** `CijeneClient`, hardcoded chains, the user's chain choice,
   "Check a price" page.
4. **Cookbook:** ingredients (including product linking), dishes and
   components, the version editor with items and tiered choices, main
   version, variations, loop protection.
5. **Lab:** cook logs, matchups, option records.
6. **Menus:** sections, QR code and link controls, public menu, guest orders,
   orders inbox.
7. **What to cook:** pantry, suggestions, unlock hints, menu suggester,
   shopping plans.
8. **Croatian/English translation** across the whole UI.
9. **README:** setup without Docker (local or hosted Postgres), environment
   variables, and how to deploy as one Node process.

## Out of scope for now

Photos, allergens, importing recipes from links, price-drop alerts, manual
prices for shops outside the price data, custom vanity menu links, and
per-store-location prices.
