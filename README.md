# NovaDash

Built: 2026

NovaDash is an analytics dashboard built as an Angular portfolio project. It shows users, posts, todos, products and shopping carts pulled from two public demo APIs, with charts, search, filters, sorting, pagination and a detail page for each record.

There is no backend. Every figure is computed in the browser from API responses.

Live URL: https://novadash-ahmed.vercel.app/ (this is the link the portfolio uses; it was serving an older build when this README was written, so it may not match this source until it is redeployed).

## Stack

- Angular 22.3 (standalone components, signals, lazy-loaded routes)
- Jasmine 7 and Karma 6 for unit tests, run in headless Chrome
- TypeScript 6.0
- RxJS 7.8 and Angular HttpClient
- Plain CSS in `src/styles.css`, no UI library, no chart library (charts are inline SVG)
- Node.js 22 or newer, npm 10 or newer

## Install and run

```
npm ci
npm start
```

The dev server runs at http://localhost:4200.

## Build

```
npm run build
```

Output goes to `dist/novadash/browser`: `index.html`, one JS bundle, one stylesheet, `favicon.ico` and the lazy route chunks.

## Deploy

It is a single-page app, so the host must serve `index.html` for any path that is not a file. Otherwise a refresh on `/users/3` returns 404.

- Vercel: build command `npm run build`, output directory `dist/novadash/browser`, and a rewrite of all paths to `/index.html`.
- Any other static host: upload `dist/novadash/browser` and add the same fallback.

No environment variables or secrets are needed.

## Testing

```
npm test
```

Runs the unit tests once in headless Chrome (Jasmine + Karma, via `ng test`). Chrome or Chromium must be installed; set `CHROME_BIN` if it is not on the default path. Use `npx ng test` without `--watch=false` for watch mode.

75 specs cover:
- `query()` and `withState`: loading, data, error, retry with `reload()`, refresh via `api.refresh()`, and ignoring a late response from a superseded request.
- `Api`: request URLs, response unwrapping, request sharing and caching, failed requests not cached, cache reset on refresh. HTTP is mocked with `HttpTestingController`, so the tests never touch the network.
- Chart components (`LineChart`, `Donut`, `Bars`, `Columns`): signal inputs, derived values, rendered DOM, empty and zero data, narrow-screen viewBox.
- `Pager`, `Avatar`, `ErrorBox`, `Icon`, `Skel`.
- Stats helpers: age and price bands, revenue and growth, completion, formatters, including empty-input cases.
- Routes: redirect, list and detail routes, wildcard last, titles, lazy loaders, and real navigation to the 404 page.

Page components are not unit tested; they were checked in a real browser.

## Folder structure

```
src/
  index.html          page shell, font links, meta tags
  main.ts             bootstrap
  styles.css          design tokens and all styles
  app/
    app.ts            shell: sidebar, top bar, global search, refresh button
    app.config.ts     router and HttpClient providers
    app.routes.ts     routes (all lazy-loaded)
    core/
      api.ts          API client, caching, loading/error state helper
      stats.ts        functions that compute figures from raw data
      charts.ts       SVG line, donut, bar and column chart components
      ui.ts           icons, skeleton, error box, avatar, pager
    **/*.spec.ts      unit tests, next to the code they cover
    pages/            dashboard, analytics, reports, users, posts, todos,
                      products, settings, not-found, and the detail pages
public/               favicon
karma.conf.js         Karma config (headless Chrome)
```

## Routes

`/dashboard`, `/analytics`, `/reports`, `/users`, `/users/:id`, `/posts`, `/posts/:id`, `/todos`, `/todos/:id`, `/products`, `/products/:id`, `/settings`. Any other path shows a 404 page.

## Where the data comes from

Real public APIs, fetched live on every visit (nothing is mocked locally):

- [DummyJSON](https://dummyjson.com): users, posts, todos, products (with reviews) and carts.
- [JSONPlaceholder](https://jsonplaceholder.typicode.com): a second set of todos, its users, and post comments.

Both are demo APIs with fake records. Neither is real business data. If either is down, pages show an error box with a retry button. The refresh button in the top bar clears the cache and refetches everything.

## What is real vs demo

Real data from a live API: user, post, todo, product and review records, counts of each, product ratings and prices.

Derived in the browser from API data (labelled "derived" where it matters in the UI):
- Revenue: the sum of `discountedTotal` over all carts. The API does not report revenue.
- Average rating: the mean of product ratings.
- All charts: they group real attributes (age bands, price bands, post tags, stock per category, users per state). The APIs have no timestamps for records, so there are no time-series or growth charts.

Static, sample or stored only in the browser:
- The signed-in name and role in the sidebar ("Ahmed Sobhi", "Full stack developer") and the "AS" avatar are hard-coded. There is no login or account.
- Settings toggles are saved in the browser's `localStorage` only and change nothing else.
- JSONPlaceholder has comments for posts 1-100 only, so later posts show an empty comments section.
- "Top regions" is a bar list of US states from user addresses, not a map.

## Notes

- Fonts (Bricolage Grotesque, Archivo) load from Google Fonts. Without network access the app falls back to system fonts.
- Press `/` anywhere to focus the search box. Enter in it opens the Users, Posts, Todos or Products list filtered by your text.
