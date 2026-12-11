# Hyde & Harbor — website

Next.js 15 (App Router, React 19, plain JavaScript, SCSS) site for Hyde & Harbor, an interior design and finish studio serving the greater Tampa Bay area. Content comes from a Strapi CMS (`cms/`, run with Docker from `infra/`) or, with `CONTENT_SOURCE=files`, from the files in `content/`.

## Quick start

Node 20 or newer. There are two ways to run the site, depending on where its content comes from (`CONTENT_SOURCE`, see [docs/cms.md](docs/cms.md)).

**Site only, content from `content/*.js`** (no Docker, no environment variables; this is the default):

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build (also the pre-deploy check)
npm run check      # validate content/*.js against the Zod schemas
npm start          # serve the production build
```

**Full stack, content from the Strapi CMS** (PostgreSQL + Strapi + the site, all in Docker):

```bash
make -C infra dev  # site http://localhost:3000 · CMS admin http://localhost:1337/admin
```

Needs Docker (Docker Desktop, OrbStack, or Colima with the `docker` and `docker-compose` CLIs) and `make`. The first run also needs a site API token and a content load: follow "Day one" in [infra/README.md](infra/README.md) and "The site API token" in [docs/cms.md](docs/cms.md).

## Documentation

| Doc | What it covers |
|---|---|
| [docs/architecture.md](docs/architecture.md) | How the app is put together: routing, data layer (files or Strapi), caching and revalidation, SEO, theming |
| [docs/content.md](docs/content.md) | Editing services, projects and Insights posts (in the CMS or in files); adding photos; the block format |
| [docs/brand.md](docs/brand.md) | Colors, fonts, logos and CSS tokens, and how to change them |
| [docs/styles.md](docs/styles.md) | The SCSS library: tokens, mixins, partial layout, adding page styles |
| [docs/validation.md](docs/validation.md) | Forms with React Hook Form + Zod, the honeypot, and the content-record schemas behind `npm run check` |
| [docs/cms.md](docs/cms.md) | How the site reads from the Strapi CMS, publish → revalidate, migrating content |
| [cms/README.md](cms/README.md) | The Strapi project: content model, roles, API/admin container roles |
| [infra/README.md](infra/README.md) | Docker compose for dev / qa / staging / prod, env files, day-one steps |
| [docs/estimator.md](docs/estimator.md) | The tile estimator: config, engine, pricing math, how to add a category |
| [docs/deployment.md](docs/deployment.md) | The Docker stack and Vercel options, domains, the daily revalidate cron, launch checklist |
| [docs/contributing.md](docs/contributing.md) | Day-to-day workflow: branches, commits, previews, conventions |

## Folder map

```
app/                 Routes (one folder per page) — see docs/architecture.md
  api/lead/          POST endpoint the contact form submits to (creates a Lead in the CMS)
  api/revalidate/    Strapi publish webhook (POST) and daily cron (GET): refreshes cached pages
  estimate/          Pre-launch estimator (noindex, out of nav)
components/          Header, footer, hero carousel, theme toggle
content/             services.js · projects.js · posts.js — the site's words in files mode, and the seed for the CMS
lib/content.js       Data-access layer: files or Strapi, switched by CONTENT_SOURCE
lib/validation/      Zod schemas: lead form + content records (post/project/service)
lib/strapi.js        Strapi API client + mappers (CONTENT_SOURCE=strapi)
cms/                 Strapi 5 project (admin + API) — see cms/README.md
infra/               docker compose + per-environment env files + Makefile — see infra/README.md
scripts/             check-content.mjs (npm run check) · migrate-content.mjs (npm run migrate:content)
Dockerfile           Site image: dev (hot reload) and runner (production). The CMS has its own in cms/
styles/              SCSS library — see docs/styles.md
lib/tileConfig.js    Pricing matrix for the tile estimator
lib/tileEngine.js    Estimator logic (framework-free DOM code)
public/images/       Photography: hero/, projects/<slug>/, insights/<slug>/, services/, strip/, brand/
public/fonts/        Drop Garet font files here (see docs/brand.md)
sanity/              Legacy Sanity schemas, superseded by cms/ and not used (safe to delete)
```

## Status at a glance

- Pages live: home, services (+6 service pages), gallery (+4 project stories), insights (+20 posts), about, contact.
- `/estimate/tile` works but is `noindex` and hidden from navigation until pricing is validated.
- Contact form posts to `/api/lead`, which stores a Lead in the CMS (`strapi` mode) or logs it (`files` mode). There is no email or CRM notification yet; the team reviews leads in the CMS admin.
- On a new, empty CMS the home page errors, because it features the first three projects. Load content first (`npm run migrate:content`, see docs/cms.md).
- The `home`, `about` and `contact` types exist in the CMS, but those pages still read their copy from the page files.
- Garet font files are not in the repo; the site falls back to Montserrat until they are added.

## Related material

Marketing assets (100-day content calendar, Facebook Marketplace banners, WhatsApp catalog copy, photo pipeline) live outside this repo in `~/Downloads/HYDE & HARBOR/Marketing/`.
