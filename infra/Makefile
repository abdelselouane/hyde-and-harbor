# Hyde & Harbor stack. Usage: make dev | qa | staging | prod · down · logs · build · psql · secrets
#   make logs S=cms-admin        follow one service
#   make down ENV=qa             stop another environment
#   make build ENV=staging IMAGE_TAG=2026.12.1
ENV ?= dev
S   ?=

ENV_FILE = env/.env.$(ENV)
ifeq ($(ENV),dev)
PROFILES = --profile admin --profile site --profile monitor
else
PROFILES = --profile api --profile admin --profile site --profile monitor
endif
TAG_OVERRIDE = $(if $(IMAGE_TAG),IMAGE_TAG=$(IMAGE_TAG),)
COMPOSE = $(TAG_OVERRIDE) docker compose --env-file $(ENV_FILE) -f docker-compose.yml -f docker-compose.$(ENV).yml $(PROFILES)

.PHONY: dev qa staging prod up down logs build ps psql secrets check-env

dev:     ; @$(MAKE) --no-print-directory up ENV=dev
qa:      ; @$(MAKE) --no-print-directory up ENV=qa
staging: ; @$(MAKE) --no-print-directory up ENV=staging
prod:    ; @$(MAKE) --no-print-directory up ENV=prod

check-env:
	@command -v docker >/dev/null || { echo "docker not found — install Docker Desktop, OrbStack or Colima"; exit 1; }
	@test -f $(ENV_FILE) || { echo "$(ENV_FILE) missing — cp env/.env.$(ENV).example $(ENV_FILE), then run 'make secrets'"; exit 1; }

up: check-env
ifeq ($(ENV),dev)
	$(COMPOSE) up -d --build
else
	$(COMPOSE) up -d
endif
	@$(COMPOSE) ps

down: check-env ; $(COMPOSE) down
logs: check-env ; $(COMPOSE) logs -f --tail=200 $(S)
ps:   check-env ; $(COMPOSE) ps
build: check-env ; $(COMPOSE) build $(S)

psql: check-env
	$(COMPOSE) exec postgres sh -c 'psql -U "$$POSTGRES_USER" -d "$$POSTGRES_DB"'

# Prints fresh random values for the secret lines of an env file.
secrets:
	@r() { openssl rand -base64 32 | tr -d '\n=+/'; }; \
	echo "POSTGRES_PASSWORD=$$(r)"; \
	echo "APP_KEYS=$$(r),$$(r),$$(r),$$(r)"; \
	echo "ADMIN_JWT_SECRET=$$(r)"; \
	echo "API_TOKEN_SALT=$$(r)"; \
	echo "TRANSFER_TOKEN_SALT=$$(r)"; \
	echo "JWT_SECRET=$$(r)"; \
	echo "REVALIDATE_SECRET=$$(r)"
