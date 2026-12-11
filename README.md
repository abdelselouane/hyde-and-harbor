# Hyde & Harbor

The website for **Hyde & Harbor**, an interior design and finish studio serving the greater Tampa Bay area. It is a Next.js site backed by a Strapi CMS, and the whole stack runs locally with one command.

| | |
|---|---|
| **Site** | Next.js 15 (App Router), React 19, plain JavaScript, SCSS, React Hook Form + Zod |
| **Content** | Strapi 5 CMS on PostgreSQL, or plain files in `content/` (no CMS needed) |
| **Run it** | `npm run dev` (site only) or `make -C infra dev` (site + CMS + database, in Docker) |
| **Deploy** | Docker images on one host, or the site on Vercel with the CMS in Docker elsewhere |

New here? Start with [Your first hour](#your-first-hour), then use [Where to find things](#where-to-find-things).

## Contents

1. [What the site contains](#what-the-site-contains)
2. [How it works](#how-it-works)
3. [Your first hour](#your-first-hour)
4. [Everyday commands](#everyday-commands)
5. [Environments](#environments)
6. [Configuration](#configuration)
7. [Project layout](#project-layout)
8. [Where to find things](#where-to-find-things)
9. [Working on the project](#working-on-the-project)
10. [Status and known limits](#status-and-known-limits)

## What the site contains

| Route | What it is | Content comes from |
|---|---|---|
| `/` | Home: hero carousel, featured projects, services, latest Insights, stats, call to action | `projects`, `services`, `posts` |
| `/services`, `/services/[slug]` | Services overview and 6 service pages | `services` |
| `/gallery`, `/gallery/[slug]` | Project gallery and 4 project stories | `projects` |
| `/insights`, `/insights/[slug]` | The blog: 20 posts | `posts` |
| `/about`, `/contact` | About page; contact page with the lead form | page files |
| `/estimate`, `/estimate/tile` | Tile cost estimator (hidden: `noindex`, not in the navigation) | `lib/tileConfig.js` |
| `/sitemap.xml`, `/robots.txt` | SEO files, generated | all content |
| `/api/lead` | Receives the contact form and stores a Lead in the CMS | |
| `/api/revalidate` | Refreshes cached pages when content is published, and once a day | |
| `/api/health` | Health probe for uptime monitors (200 or 503) | |

"Content comes from" means the `content/*.js` file in files mode, or the matching content type in the CMS.

## How it works

```
  visitors ──► site (Next.js :3000) ── REST + site token ──► cms-api (Strapi :1337) ──┐
                  ▲                                                                    ├──► PostgreSQL
                  │ publish webhook: POST /api/revalidate                              │    + uploads (volume, or R2)
  editors ──► cms-admin (Strapi, private) ─────────────────────────────────────────────┘
```

- **Two ways to source content.** `CONTENT_SOURCE=files` reads `content/*.js` (the default, needs nothing else). `CONTENT_SOURCE=strapi` reads the CMS over REST. Pages never fetch directly: they call `lib/content.js`, so both sources return identical record shapes.
- **One Strapi image, two roles.** `cms-api` runs it with the admin panel off (the public API). `cms-admin` runs it with the panel on (the private editing UI). In dev, `cms-admin` alone serves both.
- **Publishing needs no deploy.** An editor presses Publish, Strapi calls the site's `/api/revalidate` webhook, and the affected pages refresh within seconds. A daily call to the same route is a safety net.
- **The site never touches the database.** It holds one API token that can read content and create Leads.
- **Monitoring.** Uptime Kuma runs next to the stack and checks `/api/health`.

Full detail: [docs/architecture.md](docs/architecture.md). A one-page diagram and a comparison with the original design are in [docs/architecture-diagram.pdf](docs/architecture-diagram.pdf) (the original board is [docs/architecture-diagram-v1.png](docs/architecture-diagram-v1.png)).

## Your first hour

**You need:** Node 20 or newer and Git. For the full stack also Docker (Docker Desktop, OrbStack, or Colima with the `docker` and `docker-compose` CLIs) and `make`.

**1. Run the site on its own (5 minutes, no Docker, no setup).**

```bash
git clone git@github.com:abdelselouane/hyde-and-harbor.git
cd hyde-and-harbor
npm install
npm run dev          # http://localhost:3000
```

This reads content from `content/*.js`. Click through the pages, then change a word in `content/services.js` and watch it update.

**2. Run the full stack (CMS, database, site) in Docker.**

```bash
colima start         # only if you use Colima and it is not running
make -C infra dev
```

| | URL |
|---|---|
| Site | http://localhost:3000 |
| CMS admin | http://localhost:1337/admin (seeded dev login: see [infra/README.md](infra/README.md#day-one)) |
| Uptime Kuma | http://localhost:3001 |

The first build takes a few minutes. Two one-time steps follow, because every fresh database starts empty:

1. **Create the site token.** In the admin, Settings → API Tokens → `site`, then paste it into `infra/env/.env.dev` as `STRAPI_API_TOKEN=` and run `make -C infra dev` again. Steps: [docs/cms.md](docs/cms.md#the-site-api-token-strapi_api_token).
2. **Load the content.** `npm run migrate:content` copies `content/*.js` and the photos into the CMS. Until then the home page shows an error.

**3. Check that it works.** Open the site, submit the contact form, and find the entry in the admin under Content Manager → Lead. Publish an entry and watch its page refresh.

**4. Stop for the day.** `make -C infra down` (your data is kept in Docker volumes).

## Everyday commands

Run from the repository root.

| Command | What it does |
|---|---|
| `npm run dev` | Site dev server on :3000, hot reload |
| `npm run build` | Production build. Also the pre-merge check |
| `npm start` | Serve the production build |
| `npm run check` | Validate `content/*.js` against the Zod schemas |
| `npm run migrate:content` | Load `content/*.js` and photos into the CMS |
| `make -C infra dev` | Start postgres, `cms-admin`, the site and Uptime Kuma |
| `make -C infra ps` | List the running containers |
| `make -C infra logs S=site` | Follow one service's logs (`cms-admin`, `postgres`) |
| `make -C infra down` | Stop and remove the containers (volumes are kept) |
| `make -C infra psql` | Open a database shell |
| `make -C infra build S=site` | Rebuild an image after changing dependencies or a Dockerfile |
| `make -C infra secrets` | Print fresh random values for a new environment's secrets |

Do not run Compose with `down -v` unless you want an empty database: it deletes the data volumes.

## Environments

`make -C infra <env>` starts the same stack in four configurations. `APP_ENV` is the single switch, and each environment reads its own file, `infra/env/.env.<env>`.

| | dev | qa | staging | prod |
|---|---|---|---|---|
| Containers | postgres, cms-admin (also the API), site, Kuma | adds cms-api | same | same |
| Images | built from source, hot reload | built, `qa-latest` | `staging-latest` | pinned release tag |
| Admin users | seeded dev users | seeded | created by a super admin | created by a super admin |
| Admin reachable at | localhost:1337/admin | host:8080 | 127.0.0.1:8080 (SSH tunnel) | 127.0.0.1:8080 (SSH tunnel), off when idle |
| Uploads | Docker volume | R2 folder `qa/` | R2 folder `staging/` | R2 folder `prod/` |

Ports, domains and the reverse proxy are in [infra/README.md](infra/README.md). Deploying is in [docs/deployment.md](docs/deployment.md).

## Configuration

Site variables (set by the env files in Docker; copy the same names into `.env.local` to run the site on its own against a CMS):

| Variable | Purpose |
|---|---|
| `CONTENT_SOURCE` | `files` (default) or `strapi` |
| `STRAPI_URL` | CMS address the server uses (a Docker service name inside the stack) |
| `STRAPI_PUBLIC_URL` | CMS address browsers use for media files |
| `STRAPI_API_TOKEN` | The "site" token: read content, create Leads. Never commit it |
| `STRAPI_PREVIEW` | `true` on qa and staging to render drafts |
| `REVALIDATE_SECRET` | Shared secret for the publish webhook and the daily refresh |

The CMS and database variables live in `infra/env/`. `.env.dev` is committed with a blank token; the other environment files stay out of git. Details: [docs/cms.md](docs/cms.md).

## Project layout

```
app/                 Routes, one folder per page; api/ holds lead, revalidate, health
components/          Header, footer, hero carousel, theme toggle
content/             services.js, projects.js, posts.js: the site's words in files mode, and the CMS seed
lib/
  content.js         Data layer: files or Strapi, chosen by CONTENT_SOURCE
  strapi.js          Strapi REST client and mappers
  validation/        Zod schemas: the lead form and the content records
  tileConfig.js      Estimator pricing matrix
  tileEngine.js      Estimator logic
styles/              SCSS library: tokens, mixins, partials
public/              images/ (photography, brand) and fonts/
scripts/             check-content.mjs, migrate-content.mjs
cms/                 Strapi 5 project: content types, roles, bootstrap code
infra/               docker-compose files, per-environment env files, Makefile
docs/                Guides (see below) and the architecture diagrams
Dockerfile           Site image: dev (hot reload) and production (standalone)
vercel.json          Daily revalidate cron for Vercel deployments
sanity/              Unused legacy schemas, kept for reference; safe to delete
```

## Where to find things

| I want to… | Read |
|---|---|
| Understand how the app is built (routing, data, caching, SEO, theming) | [docs/architecture.md](docs/architecture.md) |
| Edit a service, project or post; add photos; schedule posts | [docs/content.md](docs/content.md) |
| Run or administer the CMS; publish → refresh; load content; the site token | [docs/cms.md](docs/cms.md), [cms/README.md](cms/README.md) |
| Run the Docker stack; ports; env files; troubleshoot | [infra/README.md](infra/README.md) |
| Deploy, set up domains, the daily cron, launch checklist | [docs/deployment.md](docs/deployment.md) |
| Change colors, fonts or logos | [docs/brand.md](docs/brand.md) |
| Add or change styles | [docs/styles.md](docs/styles.md) |
| Add a form field or validate content | [docs/validation.md](docs/validation.md) |
| Change estimator prices or add a category | [docs/estimator.md](docs/estimator.md) |
| Branch, commit and review | [docs/contributing.md](docs/contributing.md) |

## Working on the project

- **Branches and commits.** Work on a branch, open a pull request, merge to `main`. One logical change per commit, with a short imperative subject and a body that explains why.
- **Before you merge.** `npm run check` and `npm run build` pass, and the change looks right in both themes and at phone width. For CMS, form or infra changes, `make -C infra dev` comes up cleanly and a contact-form submission appears as a Lead.
- **Content versus code.** Content entered in the admin lives in the database. Only content-model changes (`cms/src`) go through git.
- **Never commit** `.env.qa`, `.env.staging`, `.env.prod`, API tokens, or `node_modules/`. Keep your own `STRAPI_API_TOKEN` in `.env.dev` out of git ([how](docs/cms.md#the-site-api-token-strapi_api_token)).
- **Server components first.** Add `'use client'` only to the smallest piece that needs it. Style only through the theme tokens, and check both themes.

The full conventions are in [docs/contributing.md](docs/contributing.md).

## Status and known limits

- All pages in the table above are live. `/estimate/tile` works but stays hidden until pricing is validated.
- The contact form stores a Lead in the CMS (or logs it in files mode). **Nothing emails the studio yet**: someone has to watch the Lead list in the admin.
- A new, empty CMS makes the home page error, because it features the first three projects. Load content first.
- The `home`, `about` and `contact` content types exist in the CMS, but those pages still read their copy from the page files.
- The Garet font files are not in the repo, so headings fall back to Montserrat until they are added to `public/fonts/` ([docs/brand.md](docs/brand.md)).
- Strapi warns that `admin.secrets.encryptionKey` is not set. Set it before any shared environment ([infra/README.md](infra/README.md#known-gaps)).

Marketing assets (content calendar, banners, WhatsApp catalog copy, photo pipeline) are kept outside this repository.
