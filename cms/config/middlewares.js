// CORS lists every origin that may call the API: the public site per environment, the admin container, and localhost for dev.
module.exports = ({ env }) => [
  'strapi::logger',
  'strapi::errors',
  {
    name: 'strapi::security',
    config: {
      contentSecurityPolicy: {
        useDefaults: true,
        directives: {
          'connect-src': ["'self'", 'https:'],
          'img-src': ["'self'", 'data:', 'blob:', 'market-assets.strapi.io', env('UPLOAD_PUBLIC_HOST', '')].filter(Boolean),
          'media-src': ["'self'", 'data:', 'blob:', env('UPLOAD_PUBLIC_HOST', '')].filter(Boolean),
          upgradeInsecureRequests: null,
        },
      },
    },
  },
  {
    name: 'strapi::cors',
    config: {
      origin: env.array('CORS_ORIGINS', ['http://localhost:3000', 'http://localhost:1337', 'http://localhost:8080']),
      headers: ['Content-Type', 'Authorization', 'Origin', 'Accept'],
      credentials: true,
    },
  },
  'strapi::poweredBy',
  'strapi::query',
  { name: 'strapi::body', config: { formLimit: '64mb', jsonLimit: '8mb', textLimit: '8mb', formidable: { maxFileSize: 64 * 1024 * 1024 } } },
  'strapi::session',
  'strapi::favicon',
  'strapi::public',
];
