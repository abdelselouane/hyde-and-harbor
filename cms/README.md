# Hyde & Harbor CMS (Strapi 5)

Headless CMS for the site. Two roles from one image:

| Role | Env | What it serves |
|---|---|---|
| `cms-api` | `SERVE_ADMIN=false` | REST `/api/*`, GraphQL `/graphql`, uploads — the only container the public site talks to |
| `cms-admin` | `SERVE_ADMIN=true` | the admin panel at `/admin` (plus the same API, for its own use) — private hostname |

Both point at the same PostgreSQL and the same uploads volume/bucket. In dev, a single `cms-admin` container serves the admin and the API. How the site reads from it: `docs/cms.md`; running the stack: `infra/README.md`.

## Content model (`src/api`, `src/components`)

- **post** — Insights article: title, slug, category, date, excerpt, keyword, cover, `blocks` (dynamic zone: paragraph / heading / image), city, room, projects, seo, author
- **project** — Gallery story: name, slug, neighborhood, year, cover, photos, palette (json), materials, summary, story (rich text), facts, featured, order
- **service** — title, slug, menu, hero, image, priceLine, body (label+text), faqs (label+text), order
- **lead** — inquiries: name, phone, email, zip, notes, source, status, estimate (json). No draft/publish.
- **home / about / contact** — single types holding each page's editable copy
- components: `blocks.paragraph`, `blocks.heading`, `blocks.image`, `shared.pair`, `shared.seo`

Model changes are made in the admin's Content-Type Builder **in development** (it writes these JSON files) and shipped through git; in qa/staging/prod the builder is read-only because the container's filesystem is.

## First run (dev)

```bash
make -C infra dev        # postgres + cms-admin (+ site) with infra/env/.env.dev
```

Open http://localhost:1337/admin and log in with `admin@hydeandharbor.local` / `admin`. Then:

1. Create or regenerate the site API token and put it in `infra/env/.env.dev` as `STRAPI_API_TOKEN`; steps and permissions are in [The site API token](../docs/cms.md#the-site-api-token-strapi_api_token). The first boot may print a token to the log, but it is shown only once.
2. Load the existing posts, projects, services and photos with `npm run migrate:content` from the repo root (it needs a temporary Full access token, see [docs/cms.md](../docs/cms.md)).

## Users and roles

Strapi's built-in admin roles: **Super Admin** (everything), **Editor** (create, edit, publish all content), **Author** (create and edit own drafts; cannot publish). Add people under Settings → Administration panel → Users. The dev seed also creates `editor@…/editor` and `author@…/author`.

## Environments

`APP_ENV` = `dev | qa | staging | prod` is injected by compose and controls: log level, GraphQL playground/introspection (off in prod), upload folder in the bucket (`rootPath` = APP_ENV), and the admin seed (`SEED_ADMIN` is true only in dev and qa). All secrets come from `infra/env/.env.<env>`; nothing is hard-coded.
