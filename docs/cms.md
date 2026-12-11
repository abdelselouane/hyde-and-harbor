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

`STRAPI_URL` (server-side; inside Docker `http://cms-api:1337`, or `http://cms-admin:1337` in dev, which runs only the admin container), `STRAPI_PUBLIC_URL` (browser-side base for image URLs), `STRAPI_API_TOKEN` (the "site" token: content read + lead create), `STRAPI_PREVIEW` (`true` on qa/staging to render drafts), `REVALIDATE_SECRET` (shared with the CMS webhook), `CONTENT_SOURCE`. See `.env.example`; for the token, see the next section.

## The site API token (`STRAPI_API_TOKEN`)

The site reads content and creates leads through one Strapi API token named **site**. Every database issues its own token, so the value is never in git: the committed `infra/env/.env.dev` has `STRAPI_API_TOKEN=` blank, and each developer fills in their own. Without it, pages still load (public reads are open in dev) but contact-form leads fail to save.

**Create or refresh it (dev):**

1. Start the stack: `make -C infra dev`.
2. Open http://localhost:1337/admin and sign in as the dev seed admin (see [Roles](#roles)).
3. Go to **Settings → API Tokens** and open **site** ("Public site: reads content, creates leads"). The first boot may also have printed a token to the log (`make -C infra logs S=cms-admin`), but it is shown only once; if you can't find it, regenerate it.
   - If **site** is missing, create it: name `site`, type **Custom**, with **find** and **findOne** on every type the site reads (Post, Project, Service, Home, About, Contact) and **create** on **Lead**.
4. Click **Regenerate** and copy the value immediately.
5. In `infra/env/.env.dev`, set `STRAPI_API_TOKEN=<token>` on one line with nothing after it (Compose reads a trailing comment as part of the value).
6. Recreate the site container so it picks up the new value: `make -C infra dev`.

**Check it works:**

- `docker exec hh-dev-site-1 sh -c 'echo ${STRAPI_API_TOKEN:0:8}'` prints the first 8 characters of the token (no `#`).
- Submit the form at http://localhost:3000/contact; the request should appear under **Content Manager → Lead** in the admin.

**Keep it out of git.** After filling in `.env.dev`, run `git update-index --skip-worktree infra/env/.env.dev` so `git add -A` can't commit your token. Undo it with `--no-skip-worktree` when you need to change the committed defaults.

**qa / staging / prod:** create a token the same way in that environment's admin, put it in the untracked `infra/env/.env.qa`, `.env.staging` or `.env.prod` (copied from the matching `*.example`), and never commit it. Give production a token with only the permissions the site needs; delete any **Full access** token created for content migration.

## How a publish reaches the page

1. Author presses Publish in the admin.
2. Strapi fires the `site-revalidate` webhook (created by the CMS bootstrap from `SITE_REVALIDATE_URL`) → `POST /api/revalidate` with `x-revalidate-secret`.
3. The route calls `revalidateTag()` for the affected collection and entry (`posts`, `post:<slug>` …) and `revalidatePath('/')`.
4. The next request renders the fresh content; everything else stays cached (`fetch` with `next: { revalidate: 3600, tags }` in `lib/strapi.js`).

## Mapping Strapi ↔ site records

`lib/strapi.js` has one mapper per type (`mapPost`, `mapProject`, `mapService`). The `home`, `about` and `contact` single types exist in the CMS, but the site does not read them yet: those pages still use the copy in their page files. The post dynamic zone becomes the `['p'|'h2'|'img', …]` block tuples the renderer already understands; a project's rich-text `story` is split on blank lines into paragraphs; `facts`/`body`/`faqs` component lists become `[label, text]` pairs. Add a field in the CMS → add it to the mapper → use it in the page.

## Leads

`POST /api/lead` is the contact form's endpoint. It:

1. Drops any submission whose hidden `hp_field` is filled (a bot trap; logged as `LEAD dropped by honeypot`).
2. Validates the rest with the shared Zod schema (422 with `issues` on failure).
3. Logs the lead to the server console, then, in `strapi` mode, creates a **Lead** entry in the CMS, where it shows up for the team with a status field (new → contacted → booked → closed). If the CMS call fails the route answers 502 and the form shows its "email us" fallback. In `files` mode it only logs.

To test end to end, submit the form at `/contact`, then open **Content Manager → Lead** in the admin. Notification by email or CRM is not built; the team works from the admin list.

## Migrating the existing content

Once the stack is up (`make dev` in `infra/`):

1. In the admin: Settings → API Tokens → Create new → type **Full access** (migration only; delete it afterwards).
2. `STRAPI_URL=http://localhost:1337 STRAPI_MIGRATE_TOKEN=<token> npm run migrate:content`

The script uploads every referenced image from `public/images/` (named `folder__file.jpg`, de-duplicated by name), then creates and publishes services, projects and posts, skipping anything whose slug already exists. Run it again safely; it only adds what is missing.

## Fresh environments

A new database has no content, and the home page features the first three projects, so `/` errors until content exists. Run the migration above, or enter content in the admin, before opening the site.

## Content model changes

Make them in **development** with the Content-Type Builder at http://localhost:1337/admin (it writes `cms/src/api/*/content-types/*/schema.json` and `cms/src/components/*`), commit, and deploy; qa/staging/prod containers have a read-only filesystem, so the builder is disabled there. Then extend the mapper in `lib/strapi.js` and the Zod schema in `lib/validation/content.js` if the site should validate the new field.

## GraphQL

The same content is available at `STRAPI_URL/graphql` (playground on except in prod). The site uses REST because its queries are simple; use GraphQL for anything that joins (e.g. posts with their projects' covers) or for other consumers.

## Roles

Strapi's built-in admin roles cover the studio: **Super Admin** (settings, users, tokens), **Editor** (create/edit/publish everything), **Author** (own drafts, no publish). Dev/QA seed: `admin@hydeandharbor.local`/`admin`, `editor@…`/`editor`, `author@…`/`author`. Change these before any environment is reachable from the internet; staging and prod never seed.
