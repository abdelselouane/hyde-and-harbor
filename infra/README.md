# infra — running the stack

```
infra/
  docker-compose.yml          base: postgres, cms-api, cms-admin, site (profiles: api, admin, site)
  docker-compose.dev.yml      hot reload, admin seeded, everything on localhost
  docker-compose.qa.yml       prod images on one host, seeded test users, ports open for a proxy
  docker-compose.staging.yml  prod-identical, admin bound to localhost (reach via SSH tunnel)
  docker-compose.prod.yml     release images, everything bound to localhost behind a TLS proxy
  env/.env.example            every variable, documented
  env/.env.dev                committed dev values (admin/admin etc.)
  env/.env.{qa,staging,prod}.example   copy to .env.<env>, run `make secrets`, fill URLs/R2 keys
  Makefile                    make dev | qa | staging | prod · down · logs · build · psql · secrets
```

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
cd infra
make dev                       # builds and starts; first build takes a few minutes
make logs S=cms-admin          # watch for "SITE API TOKEN (copy into…)" — copy it
# paste the token into env/.env.dev → STRAPI_API_TOKEN=…   then:
make dev                       # restarts the site with the token
```

Admin: http://localhost:1337/admin — `admin@hydeandharbor.local` / `admin`. Site: http://localhost:3000.
Then load the existing content: `npm run migrate:content` from the repo root (see `docs/cms.md`).

## Promoting an environment

Build once, run everywhere: `make build ENV=staging IMAGE_TAG=2026.12.1`, push the two images to your registry, set the same `IMAGE_TAG` in `env/.env.prod`, `make prod`. Content does not travel with images — use Strapi's transfer tokens (Settings → Transfer tokens, then `npx strapi transfer`) to copy content from staging to prod when needed, or let editors work directly in prod.

## Reverse proxy

Not included on purpose (hosts differ). Any of Caddy, Traefik or nginx in front of `127.0.0.1:3000` (site), `:1337` (API) and `:8080` (admin, allow-listed IPs or VPN only) with TLS is enough. On Railway/Fly, each service gets its own domain and the ports map directly.
