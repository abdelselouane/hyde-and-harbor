# Architecture

## Stack

- **Next.js 15.5** with the App Router; **React 19**; plain JavaScript (no TypeScript).
- Runtime dependencies: `react-hook-form`, `@hookform/resolvers` and `zod` (forms + validation, see `docs/validation.md`). `sass` compiles the stylesheet.
- `jsconfig.json` maps `@/*` to the project root, so imports read `@/lib/content`, `@/components/SiteHeader`.
- `next.config.mjs` is empty — defaults throughout.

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
| `/api/lead` | `app/api/lead/route.js` | `POST` JSON → logs, returns `{ ok: true }` |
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
getProjects() / getProjects(slug)
getPosts()    / getPost(slug)      // getPosts() sorts by date, newest first
```

Today each function reads a plain array from `content/*.js`. The functions are `async` on purpose: when the site moves to Sanity, only the bodies of these six functions change (to GROQ fetches) and no page is touched. The schemas in `sanity/schemas/` match the record shapes in `content/` one-to-one.

Dynamic routes call `generateStaticParams()` from the same functions, so every service, project and post is pre-rendered at build time.

## Rendering and caching

With file-based content there is nothing to revalidate: every route is static output from `next build`. When content comes from a CMS, add `export const revalidate = <seconds>` to the pages that read it, or use on-demand revalidation from a webhook.

The site uses plain `<img>` tags rather than `next/image`. That keeps the markup simple while photos are managed by hand; switching to `next/image` (automatic WebP/AVIF, lazy loading, sizing) is the first performance win to take once images are finalized.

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
