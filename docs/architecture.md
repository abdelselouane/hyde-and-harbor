# Architecture

## Stack

- **Next.js 15.5** with the App Router; **React 19**; plain JavaScript (no TypeScript).
- Runtime dependencies: `react-hook-form`, `@hookform/resolvers` and `zod` (forms + validation, see `docs/validation.md`). `sass` compiles the stylesheet.
- Content comes from **Strapi 5** (`cms/`) on PostgreSQL, run with Docker from `infra/` (see `docs/cms.md`), or from the files in `content/`, chosen by `CONTENT_SOURCE`.
- `jsconfig.json` maps `@/*` to the project root, so imports read `@/lib/content`, `@/components/SiteHeader`.
- `next.config.mjs` sets `output: 'standalone'` (small production image, see `Dockerfile`), adds `styles/` to the Sass include paths, and allows images from the CMS and R2 hosts for a future `next/image`.

## Routing

Every folder under `app/` with a `page.js` is a URL. Dynamic segments use `[slug]`.

| Route | File | Data |
|---|---|---|
| `/` | `app/page.js` | projects, posts, services (home page composition) |
| `/services` | `app/services/page.js` | all services |
| `/services/[slug]` | `app/services/[slug]/page.js` | one service |
| `/gallery` | `app/gallery/page.js` | all projects |
| `/gallery/[slug]` | `app/gallery/[slug]/page.js` | one project story |
| `/insights` | `app/insights/page.js` | all posts, newest first |
| `/insights/[slug]` | `app/insights/[slug]/page.js` | one post |
| `/about` | `app/about/page.js` | static |
| `/contact` | `app/contact/page.js` + `LeadForm.js` | posts to `/api/lead` |
| `/estimate` | `app/estimate/page.js` | category picker (only Tile is live) |
| `/estimate/tile` | `app/estimate/tile/page.js` + `TileEngine.js` | tile estimator |
| `/api/lead` | `app/api/lead/route.js` | `POST` JSON → drops honeypot hits, validates with Zod, logs, creates a Lead in Strapi (`strapi` mode); returns `{ ok: true }` |
| `/api/health` | `app/api/health/route.js` | `GET` for uptime monitors → `200 {ok:true,…}`, or `503` when the CMS (`strapi` mode) does not answer within 3 s; no secrets, no details |
| `/api/revalidate` | `app/api/revalidate/route.js` | `POST` from Strapi's publish webhook, `GET` from the daily cron; both need `REVALIDATE_SECRET` |
| `/sitemap.xml` | `app/sitemap.js` | generated from content |
| `/robots.txt` | `app/robots.js` | allows all, disallows `/estimate` |

`app/layout.js` wraps every page: loads Montserrat via `next/font/google`, sets site-wide `metadata` (title template, description, Open Graph), injects the `HomeAndConstructionBusiness` JSON-LD with the full `areaServed` city list, and renders `SiteHeader` / `SiteFooter` around `<main>`.

`app/estimate/layout.js` adds `robots: { index: false, follow: false }` to everything under `/estimate` — remove that file when the estimator is ready to be public.

## Server vs client components

Pages are server components by default and fetch content with `await`. The handful of files marked `'use client'` are the interactive pieces:

- `components/SiteHeader.js` — floating nav (IntersectionObserver) and current-page highlighting via `usePathname`.
- `components/ThemeToggle.js` — light/dark switch (see Theming).
- `components/HeroCarousel.js` — home-page slideshow.
- `app/contact/LeadForm.js` — form state and the `fetch('/api/lead')` call.
- `app/estimate/tile/TileEngine.js` — mounts `lib/tileEngine.js` into a DOM root.

Keep new pages as server components; push interactivity down into a small client component.

## Data layer

`lib/content.js` is the single access point for content:

```js
getServices() / getService(slug)
getProjects() / getProject(slug)
getPosts()    / getPost(slug)      // newest first
```

`CONTENT_SOURCE` picks where the records come from. Unset or `files` reads the arrays in `content/*.js` (in this mode `getPosts()` hides posts dated in the future). `strapi` calls the Strapi REST API through `lib/strapi.js`, whose mappers return exactly the same record shapes. The functions are `async` for that reason: no page knows which source is in use. See `docs/cms.md`.

Dynamic routes call `generateStaticParams()` from the same functions, so every service, project and post known at build time is pre-rendered. The Docker build runs with `CONTENT_SOURCE=files`, so it does not need the CMS to be up; in `strapi` mode content is fetched at request and revalidate time.

## Rendering and caching

In `files` mode every route is static output from `next build`, and there is nothing to revalidate.

In `strapi` mode every CMS request goes through `strapiFetch()` in `lib/strapi.js`, which caches with `next: { revalidate: 3600, tags }`. Tags are `strapi` (everything), a collection tag (`posts`, `projects`, `services`) and an entry tag (`post:<slug>` …). Publishing keeps the site fresh without a deploy:

1. An author presses Publish in the CMS admin.
2. Strapi's `site-revalidate` webhook calls `POST /api/revalidate` with the `x-revalidate-secret` header (`REVALIDATE_SECRET`).
3. The route revalidates the matching tags plus `/` and `/sitemap.xml`, and the next request renders fresh content.

`GET /api/revalidate` (same secret) refreshes everything. On Vercel, `vercel.json` calls it daily at 10:00 UTC; on Docker, schedule it from the host (see `docs/deployment.md`). With `STRAPI_PREVIEW=true` (qa/staging) the site renders drafts.

The site uses plain `<img>` tags rather than `next/image`. That keeps the markup simple while photos are managed by hand; CMS media URLs are built from `STRAPI_PUBLIC_URL`. Switching to `next/image` (automatic WebP/AVIF, lazy loading, sizing) is the first performance win to take once images are finalized; `next.config.mjs` already allows the CMS and R2 hosts.

## Runtime topology

```
visitors ─► site (Next.js :3000) ── REST + site token ─► cms-api (Strapi :1337) ─┐
                                                                                  ├─► PostgreSQL + uploads (volume, or R2)
editors  ─► cms-admin (Strapi, private :8080) ───────────────────────────────────┘
            publish ─► webhook ─► site /api/revalidate
```

A one-page diagram of this, plus a table of how it differs from the original design board, is in [architecture-diagram.pdf](architecture-diagram.pdf). The original design board it grew from is kept as [architecture-diagram-v1.png](architecture-diagram-v1.png).

Four services in `infra/docker-compose.yml`: `postgres`, `cms-api` (Strapi with the admin panel off; the only CMS the public site talks to), `cms-admin` (the same Strapi image with the admin panel on, on a private hostname) and `site`. In dev a single `cms-admin` container serves both the admin and the API. The site holds a token that can read content and create leads, and has no database credentials. See `infra/README.md`.

## SEO

- Per-page `metadata` / `generateMetadata()` sets title and description; the layout's `title.template` appends "— Hyde & Harbor".
- `app/sitemap.js` lists every static page, service, project and post (posts carry `lastModified` from their `date`).
- `app/robots.js` publishes the sitemap URL and hides `/estimate`.
- JSON-LD in the root layout declares the business, its email and every served city. Add `Article` JSON-LD to `app/insights/[slug]/page.js` when the blog cadence starts; add `FAQPage` to service pages (the `faqs` array is already there).
- Posts carry a `keyword` field used for the first-sentence keyword convention described in `docs/content.md`.

## Theming

Two themes: cream (light) and brand navy (dark). All colors are CSS custom properties emitted by `styles/abstracts/_tokens.scss` (`emit-theme-tokens`):

1. `:root` holds the full light palette.
2. `@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) { … } }` re-declares the tokens for dark when the OS prefers it and the user hasn't chosen light.
3. `:root[data-theme="dark"] { … }` re-declares them again when the user explicitly chooses dark.

`ThemeToggle` stamps `data-theme` on `<html>` and stores the choice in `localStorage` under `hh-theme`. An inline script in `app/layout.js` re-applies the stored value before first paint so there is no flash. The header swaps between `logo-on-light` and `logo-on-dark` images with the same selectors.

When adding a color, add it to both `$theme-light` and `$theme-dark`; the mixin writes all three blocks. Style components only through tokens.

## Styling

A Sass library under `styles/`, imported once in `app/layout.js` as `@/styles/main.scss`; the estimator imports its own `app/estimate/tile/tile.scss`. Colors are CSS custom properties emitted from Sass maps so both themes stay in sync. Full guide: `docs/styles.md`.
