// Server config. APP_ENV (dev | qa | staging | prod) is set by docker compose per environment;
// NODE_ENV stays "production" in every deployed container so Strapi runs its optimized build.
module.exports = ({ env }) => ({
  host: env('HOST', '0.0.0.0'),
  port: env.int('PORT', 1337),
  url: env('PUBLIC_URL', 'http://localhost:1337'),
  app: { keys: env.array('APP_KEYS') },
  webhooks: { populateRelations: env.bool('WEBHOOKS_POPULATE_RELATIONS', false) },
  logger: { level: env('LOG_LEVEL', env('APP_ENV') === 'prod' ? 'info' : 'debug') },
});
