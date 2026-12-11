# CMS (Strapi) — how the site gets its content

The content management system is a separate Strapi 5 project in `cms/`, run with Docker from `infra/`. Authors edit in Strapi's admin; the site reads the content as JSON. Nothing in `app/` knows which source is in use.

```
Authors → cms-admin (private) ─┐
                                ├─ PostgreSQL + uploads volume / R2
Site ← cms-api (REST/GraphQL) ─┘
Publish → webhook → site /api/revalidate → page refreshed
```

## The switch: `CONTENT_SOURCE`

| Value | Source | When |
|---|---|---|
| `files` (default) | `content/*.js` in the repo | local work without Docker, the production build step, emergencies |
| `strapi` | `lib/strapi.js` → `STRAPI_URL` | every Docker environment; production |

`lib/content.js` reads the flag and returns records in the same shape either way, so pages, sitemap and metadata do not change. The file source also date-gates posts (`date <= today`), which pairs with the daily `GET /api/revalidate` cron in `vercel.json` for the 100-day calendar.

## Environment variables (site)

`STRAPI_URL` (server-side; inside Docker `http://cms-api:1337`), `STRAPI_PUBLIC_URL` (browser-side base for image URLs), `STRAPI_API_TOKEN` (the "site" token: content read + lead create), `STRAPI_PREVIEW` (`true` on qa/staging to render drafts), `REVALIDATE_SECRET` (shared with the CMS webhook), `CONTENT_SOURCE`. See `.env.example`.

## How a publish reaches the page

1. Author presses Publish in the admin.
2. Strapi fires the `site-revalidate` webhook (created by the CMS bootstrap from `SITE_REVALIDATE_URL`) → `POST /api/revalidate` with `x-revalidate-secret`.
3. The route calls `revalidateTag()` for the affected collection and entry (`posts`, `post:<slug>` …) and `revalidatePath('/')`.
4. The next request renders the fresh content; everything else stays cached (`fetch` with `next: { revalidate: 3600, tags }` in `lib/strapi.js`).

## Mapping Strapi ↔ site records

`lib/strapi.js` has one mapper per type (`mapPost`, `mapProject`, `mapService`). The post dynamic zone becomes the `['p'|'h2'|'img', …]` block tuples the renderer already understands; a project's rich-text `story` is split on blank lines into paragraphs; `facts`/`body`/`faqs` component lists become `[label, text]` pairs. Add a field in the CMS → add it to the mapper → use it in the page.

## Leads

`POST /api/lead` validates with Zod, then (in `strapi` mode) creates a **Lead** entry in the CMS, where it shows up for the team with a status field (new → contacted → booked → closed). In `files` mode it logs to the server console as before.

## Migrating the existing content

Once the stack is up (`make dev` in `infra/`):

1. In the admin: Settings → API Tokens → Create new → type **Full access** (migration only; delete it afterwards).
2. `STRAPI_URL=http://localhost:1337 STRAPI_MIGRATE_TOKEN=<token> npm run migrate:content`

The script uploads every referenced image from `public/images/` (named `folder__file.jpg`, de-duplicated by name), then creates and publishes services, projects and posts, skipping anything whose slug already exists. Run it again safely; it only adds what is missing.

## Content model changes

Make them in **development** with the Content-Type Builder at http://localhost:1337/admin (it writes `cms/src/api/*/content-types/*/schema.json` and `cms/src/components/*`), commit, and deploy; qa/staging/prod containers have a read-only filesystem, so the builder is disabled there. Then extend the mapper in `lib/strapi.js` and the Zod schema in `lib/validation/content.js` if the site should validate the new field.

## GraphQL

The same content is available at `STRAPI_URL/graphql` (playground on except in prod). The site uses REST because its queries are simple; use GraphQL for anything that joins (e.g. posts with their projects' covers) or for other consumers.

## Roles

Strapi's built-in admin roles cover the studio: **Super Admin** (settings, users, tokens), **Editor** (create/edit/publish everything), **Author** (own drafts, no publish). Dev/QA seed: `admin@hydeandharbor.local`/`admin`, `editor@…`/`editor`, `author@…`/`author`. Change these before any environment is reachable from the internet; staging and prod never seed.
