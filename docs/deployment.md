# Deployment

Two things get deployed: the **site** (Next.js) and the **CMS** (Strapi + PostgreSQL + uploads). Both ship as Docker images built from `infra/`. The site can alternatively run on Vercel with the CMS hosted elsewhere (Option B).

| Environment | Command | Notes |
|---|---|---|
| dev | `make -C infra dev` | localhost, hot reload, seeded admin |
| qa | `make -C infra qa` | production images, seeded test users |
| staging | `make -C infra staging` | identical to prod, no seeded users, admin via SSH tunnel |
| prod | `make -C infra prod` | pinned `IMAGE_TAG`, everything bound to localhost behind a TLS proxy |

Ports, images, uploads and domains per environment are in `infra/README.md`.

## Option A: everything in Docker

1. On the host, install Docker and copy the env file: `cp infra/env/.env.prod.example infra/env/.env.prod` (never commit it).
2. Fill it in. `make -C infra secrets` prints fresh random values for the secret lines. Set the URLs (`STRAPI_PUBLIC_URL`, `STRAPI_ADMIN_PUBLIC_URL`, `SITE_URL`, `CORS_ORIGINS`), point uploads at Cloudflare R2 (`UPLOAD_PROVIDER=s3`, `S3_*`, `UPLOAD_PUBLIC_URL`, `UPLOAD_PUBLIC_HOST`) and keep `SEED_ADMIN=false`.
3. Build once and run everywhere: `make -C infra build ENV=staging IMAGE_TAG=2026.12.1`, push the two images (`hydeandharbor/site`, `hydeandharbor/cms`) to your registry, set the same `IMAGE_TAG` in the env file, then `make -C infra prod`.
4. Put a reverse proxy with TLS in front: the site on `127.0.0.1:3000`, the API on `:1337`, and the admin on `:8080` reachable only through a VPN or SSH tunnel. When nobody is editing, scale the admin to zero (see the comment in `docker-compose.prod.yml`).
5. Open the admin and create the first administrator (staging and prod never seed users).
6. Load content with `npm run migrate:content` against the new CMS using a temporary Full access token, or copy it from staging with Strapi's transfer tokens (`docs/cms.md`, `infra/README.md`).
7. Create the site API token (`docs/cms.md` → "The site API token"), put it in `.env.prod`, and run `make -C infra prod` again so the site picks it up.
8. Check that the `site-revalidate` webhook exists (admin → Settings → Webhooks). The CMS creates it on start from `SITE_REVALIDATE_URL`.

**Order matters for model changes.** A new field in `cms/src/api/*` ships with the CMS image. Deploy the CMS first, then the site that reads the field.

## Option B: site on Vercel, CMS in Docker elsewhere

The site is a standard Next.js app, so GitHub → Vercel works: every push to `main` deploys and every pull request gets a preview URL.

1. Push the repo to GitHub, then at vercel.com → **Add New… → Project** import `abdelselouane/hyde-and-harbor`. Framework is detected as Next.js; leave the build settings at their defaults.
2. Add the environment variables below in **Settings → Environment Variables**.
3. Host the CMS (Option A, steps 1-8, only the `postgres`, `cms-api` and `cms-admin` services) on a public API URL such as `https://api.hydeandharbor.com`. Set its `SITE_REVALIDATE_URL` to `https://hydeandharbor.com/api/revalidate` and include the site origin in `CORS_ORIGINS`.

| Variable | Value |
|---|---|
| `CONTENT_SOURCE` | `strapi` |
| `STRAPI_URL` | the CMS API URL the site can reach, e.g. `https://api.hydeandharbor.com` |
| `STRAPI_PUBLIC_URL` | base URL browsers use for CMS media (defaults to `STRAPI_URL`) |
| `STRAPI_API_TOKEN` | the "site" token (read content, create leads) |
| `REVALIDATE_SECRET` | shared with the CMS webhook |
| `CRON_SECRET` | the same value as `REVALIDATE_SECRET` (see the cron section) |
| `STRAPI_PREVIEW` | `true` on preview/staging deployments only, to show drafts |

Pages are pre-rendered at build time from whichever source is set, so with `CONTENT_SOURCE=strapi` the CMS must be reachable from Vercel's build.

**Domain.** In **Settings → Domains** add `hydeandharbor.com` and `www.hydeandharbor.com`, then set the DNS records Vercel shows at your registrar (an `A` record for the apex and a `CNAME` for `www`). Vercel issues the TLS certificate. Redirect `www` to the apex (or the reverse; pick one): the site's `metadataBase`, sitemap and JSON-LD all use `https://hydeandharbor.com`.

## Daily revalidate cron

`vercel.json` asks Vercel to call the revalidate route every morning:

```json
{ "crons": [{ "path": "/api/revalidate", "schedule": "0 10 * * *" }] }
```

(`0 10 * * *` is 10:00 UTC, which is 6:00 AM Eastern during EDT; use `0 11 * * *` for EST.) The route accepts either an `x-revalidate-secret` header or `Authorization: Bearer <secret>` matching `REVALIDATE_SECRET`. Vercel sends `Authorization: Bearer $CRON_SECRET`, so set `CRON_SECRET` to the same value.

What it does depends on the content source. In `files` mode it is what makes future-dated posts appear on their day without a deploy. In `strapi` mode there is no date gate: an editor publishes on the day and the webhook refreshes the page within seconds, so the cron is only a safety net.

On a Docker host, schedule the same call from the host's cron:

```bash
curl -fsS -H "x-revalidate-secret: $REVALIDATE_SECRET" https://hydeandharbor.com/api/revalidate
```

## Contact form at launch

`app/api/lead/route.js` validates the lead, logs it, and saves it to the CMS as a **Lead** (status `new`, then contacted → booked → closed). Nothing emails the studio yet, so someone must watch the Lead list in the admin. The lead shape is `{ name, phone, email, zip, notes, source, at }`. The smallest notification is an email via Resend, sent after the CMS call succeeds:

```js
import { Resend } from 'resend';
const resend = new Resend(process.env.RESEND_API_KEY);
await resend.emails.send({ from: 'site@hydeandharbor.com', to: process.env.LEAD_TO_EMAIL,
  subject: `New lead: ${lead.name} (${lead.zip})`, text: JSON.stringify(lead, null, 2) });
```

That needs `npm install resend` and the two variables `RESEND_API_KEY` and `LEAD_TO_EMAIL` on the site. Keep the `console.log` too; it is a free backup in the function or container logs.

## Launch checklist

- [ ] Production secrets generated with `make -C infra secrets`; `SEED_ADMIN=false`; no `admin/admin` account anywhere reachable.
- [ ] Admin reachable only through a VPN or SSH tunnel; scaled to zero when idle.
- [ ] Uploads on R2 (`UPLOAD_PROVIDER=s3`) with `UPLOAD_PUBLIC_URL` set; media loads on the live site.
- [ ] Site API token created with only the permissions the site needs; the Full access token used for migration is deleted.
- [ ] The `site-revalidate` webhook exists; publish a test post and watch the page refresh.
- [ ] Content loaded and the home page renders (it needs at least three projects).
- [ ] Contact form tested on the live page: a Lead appears in the CMS (and a notification arrives, if you added one).
- [ ] Backups for PostgreSQL (the `pg-data` volume) and the R2 bucket. Not automated here.
- [ ] Garet font files in `public/fonts/` (headings currently fall back to Montserrat).
- [ ] Replace `neighborhood: 'Tampa Bay'` and empty `year` on projects with real values.
- [ ] Real photos in `public/images/strip/` and a real Instagram URL in `app/page.js`.
- [ ] `hello@hydeandharbor.com` (in the JSON-LD) exists and is monitored.
- [ ] Google Search Console: add the property, submit `https://hydeandharbor.com/sitemap.xml`.
- [ ] Google Business Profile created as a service-area business; website field set.
- [ ] Favicon: export `public/images/brand/logo-mark.png` to `app/icon.png` (Next picks it up automatically).
- [ ] `npm run build` passes locally with no warnings you don't understand.
- [ ] Decide whether `/estimate` stays hidden; if so, leave `app/estimate/layout.js` in place.

## Rollbacks

**Docker:** set `IMAGE_TAG` in the env file back to the previous release and run `make -C infra prod` again. Images roll back; the database does not, so restore from a backup if a release changed the content model destructively.

**Vercel:** every deploy is kept. In **Deployments**, open an earlier one and choose **Promote to Production**; fix forward on `main` afterwards.
