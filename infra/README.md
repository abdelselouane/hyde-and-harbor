# infra — running the stack

```
infra/
  docker-compose.yml          base: postgres, cms-api, cms-admin, site (profiles: api, admin, site)
  docker-compose.dev.yml      hot reload, admin seeded, everything on localhost
  docker-compose.qa.yml       prod images on one host, seeded test users, ports open for a proxy
  docker-compose.staging.yml  prod-identical, admin bound to localhost (reach via SSH tunnel)
  docker-compose.prod.yml     release images, everything bound to localhost behind a TLS proxy
  env/.env.example            every variable, documented
  env/.env.dev                committed dev values (admin/admin etc.); STRAPI_API_TOKEN is blank, add your own
  env/.env.{qa,staging,prod}.example   copy to .env.<env>, run `make secrets`, fill URLs/R2 keys
  Makefile                    make dev | qa | staging | prod · down · logs · build · psql · secrets (each env also starts Uptime Kuma)
```

## Prerequisites

- **Docker** with Compose: Docker Desktop, OrbStack, or Colima plus the `docker` and `docker-compose` CLIs (Homebrew). On Colima, start the VM first with `colima start --cpu 4 --memory 6`. It does not start on boot; `brew services start colima` makes it start at login.
- **make**.
- Ports 3000 (site), 1337 (CMS), 3001 (Uptime Kuma) and 5432 (PostgreSQL, dev only) free.

## Environments at a glance

| | dev | qa | staging | prod |
|---|---|---|---|---|
| Containers | postgres, cms-admin (serves API too), site | postgres, cms-api, cms-admin, site | same | same |
| Images | built from source, hot reload | built, `IMAGE_TAG=qa-latest` | `staging-latest` | pinned release tag |
| Admin users | seeded: admin/admin, editor/editor, author/author | seeded | created by a super admin | created by a super admin |
| Admin reachable | localhost:1337/admin | host:8080 (proxy/tunnel) | 127.0.0.1:8080 via SSH tunnel | 127.0.0.1:8080 via SSH tunnel; scale to 0 when idle |
| Uploads | docker volume | R2 folder `qa/` | R2 folder `staging/` | R2 folder `prod/` |
| GraphQL playground | on | on | on | off |
| Domains | localhost | qa.hydeandharbor.com, api-qa., admin-qa. | staging.*, api-staging.*, admin-staging.* | www., api., admin. |

`APP_ENV` is the single switch: it is passed into every container and read by Strapi config, the admin badge, the site, and the upload `rootPath`.

## Day one

```bash
make -C infra dev          # from the repo root (or: cd infra && make dev); the first build takes a few minutes
```

Admin: http://localhost:1337/admin with `admin@hydeandharbor.local` / `admin`. Site: http://localhost:3000.

1. **Site token.** Create or regenerate it in the admin, paste it into `env/.env.dev` as `STRAPI_API_TOKEN=…`, then run `make -C infra dev` again to recreate the site container. Steps, permissions and how to keep it out of git: `docs/cms.md` → "The site API token".
2. **Content.** The home page errors on an empty CMS, so run `npm run migrate:content` from the repo root first (`docs/cms.md`).
3. **Check.** Open the site, submit the contact form, and find the entry under Content Manager → Lead.

## Daily commands

Run these from the repo root. Docker must be running first (on Colima: `colima start`).

```bash
# start of day
colima start                  # only if Colima isn't running
make -C infra dev             # postgres + cms-admin + site; safe to re-run, it recreates only what changed

# during the day
make -C infra ps              # what is running
make -C infra logs S=site     # follow one service (S=cms-admin, S=postgres)
make -C infra psql            # database shell

# end of day
make -C infra down            # stop and remove the containers; data is kept
colima stop                   # optional: frees the VM's memory and CPU
```

Content, Leads and uploads live in Docker volumes, so they survive `down`. Never run Compose with `down -v` unless you want an empty database: it deletes the volumes, and you would have to re-run `npm run migrate:content` and recreate the site token.

Code changes hot-reload without a restart. Re-run `make -C infra dev` after editing `env/.env.dev`, and rebuild with `make -C infra build S=site` only after changing dependencies or a Dockerfile.

## Monitoring

`make dev|qa|staging|prod` also starts **Uptime Kuma** (profile `monitor`), with its data in the `kuma-data` volume.

| Environment | Uptime Kuma UI |
|---|---|
| dev, qa | http://localhost:3001 (qa: the host's port 3001) |
| staging, prod | `127.0.0.1:3001` on the host, via SSH tunnel or VPN |

First visit: create the admin user, then add these monitors (Kuma reaches the services by name on the internal network):

| Monitor | Type | URL | Expect |
|---|---|---|---|
| Site and CMS | HTTP(s) | `http://site:3000/api/health` | 200 (503 means the site is up but the CMS is not) |
| CMS API | HTTP(s) | `http://cms-api:1337/_health` (dev: `http://cms-admin:1337/_health`) | 204 |
| Public site | HTTP(s) | the live URL, e.g. `https://hydeandharbor.com` | 200, certificate expiry notice on |

Add a notification channel (email, Slack or Telegram) under Settings → Notifications and attach it to each monitor. A monitor running on the same host cannot tell you the host is down, so for prod also add one external check (Better Stack or UptimeRobot) on the public URL.

`/api/health` is public and reports only `ok`, `site` and `cms` (`true`, `false` or `n/a` in `files` mode).

## Promoting an environment

Build once, run everywhere: `make build ENV=staging IMAGE_TAG=2026.12.1`, push the two images to your registry, set the same `IMAGE_TAG` in `env/.env.prod`, `make prod`. Content does not travel with images — use Strapi's transfer tokens (Settings → Transfer tokens, then `npx strapi transfer`) to copy content from staging to prod when needed, or let editors work directly in prod.

## Reverse proxy

Not included on purpose (hosts differ). Any of Caddy, Traefik or nginx in front of `127.0.0.1:3000` (site), `:1337` (API) and `:8080` (admin, allow-listed IPs or VPN only) with TLS is enough. On Railway/Fly, each service gets its own domain and the ports map directly.

## Troubleshooting

| Symptom | Cause and fix |
|---|---|
| `make: *** No rule to make target 'logs'` | The Makefile lives in `infra/`. Run `make -C infra logs S=cms-admin` from the repo root, or `cd infra` first. |
| Edits to the site don't show up in dev (Colima) | File-change events don't cross the mount. `docker-compose.dev.yml` sets `WATCHPACK_POLLING=true` for the site; run `make -C infra dev` to recreate the container with it. |
| A token or URL looks like a comment | A trailing comment after an empty value in an env file is read as the value. Put comments on their own line. |
| `/` returns 500 on a new database | The CMS has no content yet. Load it with `npm run migrate:content`. |
| Contact form saves no Lead | The site token is missing or lacks `create` on Lead. Check it reached the container (`docker exec hh-dev-site-1 sh -c 'echo ${STRAPI_API_TOKEN:0:8}'`) and the token's permissions in the admin. |
| Admin login fails | Log in with the e-mail address (`admin@hydeandharbor.local`), not just `admin`. |

## Known gaps

- `admin.secrets.encryptionKey` is not set, so Strapi warns on every start. Set it before any shared environment.
- The CMS has no `favicon.png`, so `/favicon.ico` returns 500 in its log. Harmless.
- Docker prints a "buildx plugin not found" warning and falls back to the classic builder; install `docker-buildx` to silence it.
- The `NEXT_PUBLIC_SITE_URL` build argument is passed to the dev image, which doesn't use it (warning only).
