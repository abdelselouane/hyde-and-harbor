# Hyde & Harbor — website

Next.js 15 (App Router, React 19, plain JavaScript, SCSS) site for Hyde & Harbor, an interior design and finish studio serving the greater Tampa Bay area. Content comes from a Strapi CMS (`cms/`, run with Docker from `infra/`) or, with `CONTENT_SOURCE=files`, from the files in `content/`.

## Quick start

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build (also the pre-deploy check)
npm run check      # validate content/*.js against the Zod schemas
npm start          # serve the production build
```

Node 20 or newer. No environment variables are required to run the site today; `.env*` is git-ignored for when the lead route and CMS are wired up.

## Documentation

| Doc | What it covers |
|---|---|
| [docs/architecture.md](docs/architecture.md) | How the app is put together: routing, data layer, rendering, SEO, theming |
| [docs/content.md](docs/content.md) | Editing services, projects and Insights posts; adding photos; the block format |
| [docs/brand.md](docs/brand.md) | Colors, fonts, logos and CSS tokens, and how to change them |
| [docs/styles.md](docs/styles.md) | The SCSS library: tokens, mixins, partial layout, adding page styles |
| [docs/validation.md](docs/validation.md) | Forms with React Hook Form + Zod; content schemas that the admin will reuse |
| [docs/cms.md](docs/cms.md) | How the site reads from the Strapi CMS, publish → revalidate, migrating content |
| [cms/README.md](cms/README.md) | The Strapi project: content model, roles, API/admin container roles |
| [infra/README.md](infra/README.md) | Docker compose for dev / qa / staging / prod, env files, day-one steps |
| [docs/estimator.md](docs/estimator.md) | The tile estimator: config, engine, pricing math, how to add a category |
| [docs/deployment.md](docs/deployment.md) | GitHub → Vercel deploys, domains, the daily publish cron, launch checklist |
| [docs/contributing.md](docs/contributing.md) | Day-to-day workflow: branches, commits, previews, conventions |

## Folder map

```
app/                 Routes (one folder per page) — see docs/architecture.md
  api/lead/          POST endpoint the contact form submits to
  estimate/          Pre-launch estimator (noindex, out of nav)
components/          Header, footer, hero carousel, theme toggle
content/             services.js · projects.js · posts.js — the site's words
lib/content.js       Data-access layer; the only file to change for a CMS
lib/validation/      Zod schemas: lead form + content records (post/project/service)
lib/strapi.js        Strapi API client + mappers (CONTENT_SOURCE=strapi)
cms/                 Strapi 5 project (admin + API) — see cms/README.md
infra/               docker compose + per-environment env files — see infra/README.md
styles/              SCSS library — see docs/styles.md
lib/tileConfig.js    Pricing matrix for the tile estimator
lib/tileEngine.js    Estimator logic (framework-free DOM code)
public/images/       Photography: hero/, projects/<slug>/, insights/<slug>/, services/, strip/, brand/
public/fonts/        Drop Garet font files here (see docs/brand.md)
sanity/              CMS schemas mirroring the content files, for later
```

## Status at a glance

- Pages live: home, services (+6 service pages), gallery (+4 project stories), insights (+20 posts), about, contact.
- `/estimate/tile` works but is `noindex` and hidden from navigation until pricing is validated.
- Contact form posts to `/api/lead`, which stores a Lead in the CMS (`strapi` mode) or logs it (`files` mode).
- Garet font files are not in the repo; the site falls back to Montserrat until they are added.

## Related material

Marketing assets (100-day content calendar, Facebook Marketplace banners, WhatsApp catalog copy, photo pipeline) live outside this repo in `~/Downloads/HYDE & HARBOR/Marketing/`.
