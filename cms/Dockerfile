# Hyde & Harbor CMS — Strapi 5
# One image for both roles: SERVE_ADMIN=true (admin container) / SERVE_ADMIN=false (API container).
FROM node:20-alpine AS base
RUN apk add --no-cache libc6-compat vips-dev build-base python3
WORKDIR /app
ENV NODE_ENV=production

FROM base AS deps
COPY package.json package-lock.json* ./
RUN npm ci --omit=dev || npm install --omit=dev

FROM base AS build
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# The admin panel is built once into the image; ADMIN_URL/PUBLIC_URL are runtime env.
RUN npm run build

FROM base AS runner
RUN addgroup -S strapi && adduser -S strapi -G strapi
COPY --from=build --chown=strapi:strapi /app ./
USER strapi
EXPOSE 1337
HEALTHCHECK --interval=30s --timeout=5s --start-period=40s CMD wget -qO- http://127.0.0.1:1337/_health || exit 1
CMD ["npm", "run", "start"]
