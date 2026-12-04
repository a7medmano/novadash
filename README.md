# NovaDash

Built: 2026

NovaDash is an analytics dashboard built as an Angular portfolio project. It shows users, posts, todos, products and shopping carts pulled from two public demo APIs, with charts, search, filters, sorting, pagination and a detail page for each record.

There is no backend. Every figure is computed in the browser from API responses.

Live URL: https://novadash-ng.vercel.app/

## Screenshots

Live demo: https://novadash-ng.vercel.app/

<p>
  <img src="docs/screenshots/desktop.webp" alt="novadash on desktop" width="68%" />
  <img src="docs/screenshots/mobile.webp" alt="novadash on a phone" width="22%" />
</p>

## Stack

- Angular 22.3 (standalone components, signals, lazy-loaded routes)
- Angular Material and CDK 22 (select, button toggles, slide toggle, tooltip, focus trap, live announcer)
- Apache ECharts 6 for the line, donut and column charts (lazy-loaded, SVG renderer)
- NgRx 22 (store and effects) for settings and shell UI state
- Jasmine 7 and Karma 6 for unit tests, run in headless Chrome
- Playwright with axe-core for end-to-end and accessibility tests
- TypeScript 6.0
- RxJS 7.8 and Angular HttpClient
- Plain CSS in `src/styles.css` plus a Material theme in `src/material-theme.scss`. The ranked bar list is plain HTML.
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

102 specs cover:
- `query()` and `withState`: loading, data, error, retry with `reload()`, refresh via `api.refresh()`, and ignoring a late response from a superseded request.
- `Api`: request URLs, response unwrapping, request sharing and caching, failed requests not cached, cache reset on refresh. HTTP is mocked with `HttpTestingController`.
- NgRx settings and UI state: reducers, selectors, localStorage persistence effect, refresh effect.
- Chart option builders (`chart-options.ts`) and the chart components: inputs, derived values, empty and zero data, accessible labels and hidden data tables.
- `Pager`, `Avatar`, `ErrorBox`, `Icon`, `Skel`, stats helpers and routes.

```
npm run e2e
```

Builds the app, serves `dist/novadash/browser` on port 4310 and runs the Playwright suite on two projects: `desktop-1440` and `mobile-390`. It uses the system Chrome (`/usr/bin/google-chrome`; edit `playwright.config.ts` for another path). DummyJSON and JSONPlaceholder are mocked in `e2e/fixtures.ts`, so runs are offline and deterministic.
- `e2e/app.spec.ts` (25 tests): navigation, filters, sorting, pagination, detail pages, settings persistence, refresh, 404, no horizontal overflow on mobile.
- `e2e/a11y.spec.ts` (15 tests per project): axe-core WCAG 2 A/AA scan of 13 routes, the open Material select panel, and reduced motion.

Page components are covered by the e2e suite rather than unit tests.

## Accessibility

- Every page has a `main` landmark with `id="content"`; focus moves there on route change and the new page is announced to screen readers.
- The open mobile sidebar traps focus and closes with Escape.
- Charts have an `aria-label` and the line and column charts include a visually hidden data table.
- Decorative images use empty `alt`; icon-only buttons have names; text meets AA contrast; `prefers-reduced-motion` is respected.
- Checked with axe-core against WCAG 2 A and AA. Automated checks do not replace a manual screen reader pass.

## Folder structure

```
src/
  index.html          page shell, font links, meta tags
  main.ts             bootstrap
  styles.css          design tokens and all styles
  app/
    app.ts            shell: sidebar, top bar, global search, refresh button
    app.config.ts     router, HttpClient and NgRx providers
    state/            NgRx settings and UI state, effects
    app.routes.ts     routes (all lazy-loaded)
    core/
      api.ts          API client, caching, loading/error state helper
      stats.ts        functions that compute figures from raw data
      charts.ts       chart components (ECharts host, plus HTML bars)
      chart-options.ts  ECharts option builders
      echarts-lib.ts  lazy ECharts setup
      ui.ts           icons, skeleton, error box, avatar, pager
    **/*.spec.ts      unit tests, next to the code they cover
    pages/            dashboard, analytics, reports, users, posts, todos,
                      products, settings, not-found, and the detail pages
public/               favicon
e2e/                  Playwright tests, API mocks, static server
playwright.config.ts  Playwright config
karma.conf.js         Karma config (headless Chrome)
src/material-theme.scss  Angular Material theme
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
- The signed-in name and role in the sidebar ("Ahmed Sobhi", "Angular frontend developer") and the "AS" avatar are hard-coded. There is no login or account.
- Settings toggles are kept in the NgRx store and saved in the browser's `localStorage` only and change nothing else.
- JSONPlaceholder has comments for posts 1-100 only, so later posts show an empty comments section.
- "Top regions" is a bar list of US states from user addresses, not a map.

## Notes

- Fonts (Bricolage Grotesque, Archivo) load from Google Fonts. Without network access the app falls back to system fonts.
- Press `/` anywhere to focus the search box. Enter in it opens the Users, Posts, Todos or Products list filtered by your text.
