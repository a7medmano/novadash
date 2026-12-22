# NovaDash

Built: 2026

NovaDash is an analytics dashboard: an Angular app on top of a .NET API it owns. The API serves users, posts, todos, products, carts and the figures the dashboard shows, all read from PostgreSQL with EF Core.

- App: https://novadash-ng.vercel.app/
- API: https://novadash-api.onrender.com
- API reference (Swagger): https://novadash-api.onrender.com/swagger/index.html

## Screenshots

<p>
  <img src="docs/screenshots/desktop.webp" alt="novadash on desktop" width="68%" />
  <img src="docs/screenshots/mobile.webp" alt="novadash on a phone" width="22%" />
</p>

## Stack

Web app
- Angular 22.3 (standalone components, signals, lazy-loaded routes)
- Angular Material and CDK 22 (select, button toggles, slide toggle, tooltip, focus trap, live announcer)
- Apache ECharts 6 for the line, donut and column charts (lazy-loaded, SVG renderer)
- NgRx 22 (store and effects) for settings and shell UI state
- TypeScript 6.0, RxJS 7.8 and Angular HttpClient
- Sass: `src/styles.scss` compiles to the app stylesheet, with every colour, radius, spacing, type size and breakpoint named in `src/styles/_tokens.scss`, plus a Material theme in `src/material-theme.scss`

API
- ASP.NET Core 11 (minimal APIs, Swagger UI)
- EF Core 11 with Npgsql, migrations checked in
- PostgreSQL 18
- xUnit-free by design: the API is covered by the web app's end-to-end suite against a live instance

Tooling
- Jasmine 7 and Karma 6 for unit tests, run in headless Chrome
- Playwright with axe-core for end-to-end and accessibility tests
- Node.js 22 or newer, npm 10 or newer; .NET SDK 11 to build the API

## Repository layout

```
src/                     Angular app
  styles.scss            app styles, compiled from Sass
  styles/_tokens.scss    design tokens: colour, radii, spacing, type, breakpoints
  material-theme.scss    Angular Material theme
  app/core/api.ts        API client: paging, caching, loading/error state
api/
  Dockerfile             multi-stage build for Render
  NovaDash.Api/
    Program.cs           host, CORS, Swagger, endpoint mapping
    Domain/              EF entities
    Contracts/           response DTOs and mapping
    Endpoints/           users, posts, todos, products, carts, stats
    Data/                DbContext, migrations, seed
    Infrastructure/      connection string, schema guard, query helpers
e2e/                     Playwright tests, API mocks, static server
```

## Run it locally

Web app (expects the API below):

```
npm ci
npm start
```

The dev server runs at http://localhost:4200. The API base URL is the constant `API` in `src/app/core/api.ts`.

API:

```
cd api/NovaDash.Api
export ConnectionStrings__Default="Host=localhost;Database=novadash;Username=postgres;Password=postgres"
export NOVADASH_SCHEMA=novadash
dotnet run
```

It listens on `$PORT` (8080 by default), applies migrations, seeds an empty database and serves Swagger at `/swagger`.

## The API

Every list endpoint takes `page` (1-based, default 1) and `pageSize` (default 20, max 100) and answers with:

```json
{ "items": [], "page": 1, "pageSize": 20, "total": 0, "totalPages": 0 }
```

| Endpoint | Filters and sorting |
| --- | --- |
| `GET /api/users` | `search` (name, email, username, city, state, company), `gender`, `role`, `state`, `city`, `minAge`, `maxAge`, `sort` = id, name, age, email, city, state, created, `order` = asc, desc |
| `GET /api/users/{id}` | one user |
| `GET /api/users/{id}/posts` | that user's posts |
| `GET /api/users/{id}/todos` | that user's todos |
| `GET /api/posts` | `search` (title, body, tags), `tag`, `userId`, `minViews`, `sort` = id, title, views, likes, created |
| `GET /api/posts/{id}` | one post |
| `GET /api/posts/{id}/comments` | comments on that post |
| `GET /api/todos` | `search`, `completed`, `userId`, `sort` = id, task, user, created |
| `GET /api/todos/{id}` | one todo |
| `GET /api/products` | `search` (title, description, brand, sku, tags), `category`, `brand`, `minPrice`, `maxPrice`, `minRating`, `inStock`, `sort` = id, title, price, rating, stock, discount, created |
| `GET /api/products/categories` | product count per category |
| `GET /api/products/{id}` | one product with its reviews |
| `GET /api/carts` | `search` (customer, product title), `userId`, `minTotal`, `maxTotal`, `sort` = id, total, discounted, items, user, created |
| `GET /api/carts/{id}` | one cart with its line items |
| `GET /api/stats/dashboard` | counts, categories, regions, best rated products and a 30-day timeline, aggregated in SQL |
| `GET /api/stats/timeline?days=30` | posts, carts and revenue per day |
| `GET /api/health` | liveness, plus the schema the service is pinned to |

The dashboard reads its figures from `/api/stats/dashboard`; the list pages load the full collections and filter, sort and page them in the browser, which keeps the UI instant.

## Database

The API owns one PostgreSQL schema, `novadash`, and nothing else:

- `Infrastructure/Database.cs` sets `Search Path=novadash` on every connection and creates the schema if it is missing.
- On start it reads `SELECT current_schema()` and refuses to boot unless it returns `novadash`. Migrations and seeding therefore cannot reach another schema.
- Migrations live in `api/NovaDash.Api/Migrations` and run on start unless `MIGRATE_ON_STARTUP=false`.
- `Data/SeedData.cs` writes a fixed data set once, only when the users table is empty: 36 people, 120 posts, 210 comments, 160 todos, 72 products with 198 reviews, and 45 carts built from real line items. Timestamps are spread over the last few months so the timeline has something to show.

## Deploy

API on Render (Docker):

- Service `novadash-api`, region Oregon, Docker, root directory `api`, Dockerfile `./Dockerfile`, free plan.
- Environment: `DATABASE_URL` (Render PostgreSQL), `NOVADASH_SCHEMA=novadash`, `CORS_ORIGINS=https://novadash-ng.vercel.app,http://localhost:4200`.
- Health check path `/api/health`. The Docker image publishes on `$PORT`.

Web app on Vercel (project `novadash-ahmed`, domain `novadash-ng.vercel.app`):

```
npx vercel deploy --prod
```

`vercel.json` is not needed: the Angular preset builds `dist/novadash/browser` and rewrites unknown paths to `index.html`.

## Testing

```
npm test
```

Runs the unit tests once in headless Chrome (Jasmine + Karma, via `ng test`). Chrome or Chromium must be installed; set `CHROME_BIN` if it is not on the default path.

The specs cover `query()` and `withState` (loading, data, error, retry, refresh, late responses), the `Api` client (URLs, paging across several pages, response unwrapping, request sharing, cache reset), NgRx settings and UI state, the chart option builders and chart components, and the shared UI pieces (`Pager`, `Avatar`, `ErrorBox`, `Icon`, `Skel`).

```
npm run e2e
```

Builds the app, serves `dist/novadash/browser` on port 4310 and runs the Playwright suite on two projects, `desktop-1440` and `mobile-390`, against the system Chrome (`/usr/bin/google-chrome`; edit `playwright.config.ts` for another path). `e2e/fixtures.ts` mocks the NovaDash API, so runs are offline and deterministic.

- `e2e/app.spec.ts`: navigation, filters, sorting, pagination, detail pages, settings persistence, refresh, 404, no horizontal overflow on mobile.
- `e2e/a11y.spec.ts`: axe-core WCAG 2 A/AA scan of 13 routes, the open Material select panel, and reduced motion.

Page components are covered by the e2e suite rather than unit tests.

## Accessibility

- Every page has a `main` landmark with `id="content"`; focus moves there on route change and the new page is announced to screen readers.
- The open mobile sidebar traps focus and closes with Escape.
- Charts have an `aria-label` and the line and column charts include a visually hidden data table.
- Decorative images use empty `alt`; icon-only buttons have names; text meets AA contrast; `prefers-reduced-motion` is respected.
- Checked with axe-core against WCAG 2 A and AA. Automated checks do not replace a manual screen reader pass.

## Routes

`/dashboard`, `/analytics`, `/reports`, `/users`, `/users/:id`, `/posts`, `/posts/:id`, `/todos`, `/todos/:id`, `/products`, `/products/:id`, `/settings`. Any other path shows a 404 page.

## Where the data comes from

The NovaDash API in `api/`, read live on every visit. Its records are generated by the seed described above: realistic names, cities, products and carts, but not real business data. If the API is down, pages show an error box with a retry button. The refresh button in the top bar clears the cache and refetches everything.

## What is real vs generated

From the database, through the API: user, post, todo, product, review and cart records, their counts, product ratings and prices, revenue and cart averages, the category and region breakdowns, and the 30-day timeline.

Computed in the browser from API records: the age-band, price-band, tag and stock charts, and the reports table.

Static or stored only in the browser:
- The signed-in name and role in the sidebar ("Ahmed Sobhi", "Angular frontend developer") and the "AS" avatar are hard-coded. There is no login or account.
- Settings toggles are kept in the NgRx store, saved in `localStorage`, and change nothing else.
- Product photos are seeded Picsum images and avatars come from DiceBear; they are not product photography.
- "Top regions" is a bar list of US states from user addresses, not a map.

## Notes

- Fonts (Bricolage Grotesque, Archivo) load from Google Fonts. Without network access the app falls back to system fonts.
- Press `/` anywhere to focus the search box. Enter in it opens the Users, Posts, Todos or Products list filtered by your text.
