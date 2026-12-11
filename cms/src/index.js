'use strict';

/**
 * Lifecycle hooks. `bootstrap` runs on every start and is idempotent:
 *  1. Public API role → read access to content types (the site reads without a token).
 *  2. Dev/QA only (SEED_ADMIN=true): super-admin admin/admin, an Editor and an Author.
 *  3. Dev/QA only: a "site" API token (lead create + read) printed ONCE to the log.
 *  4. Publish webhook → the public site's /api/revalidate, when SITE_REVALIDATE_URL is set.
 * Strapi's three built-in admin roles (Super Admin, Editor, Author) cover the studio's needs.
 */

const CONTENT = ['post', 'project', 'service', 'home', 'about', 'contact'];

async function grantPublicRead(strapi) {
  const role = await strapi.db.query('plugin::users-permissions.role').findOne({ where: { type: 'public' } });
  if (!role) return;
  const wanted = CONTENT.flatMap((t) => (
    ['home', 'about', 'contact'].includes(t) ? [`api::${t}.${t}.find`] : [`api::${t}.${t}.find`, `api::${t}.${t}.findOne`]
  ));
  for (const action of wanted) {
    const exists = await strapi.db.query('plugin::users-permissions.permission').findOne({ where: { action, role: role.id } });
    if (!exists) await strapi.db.query('plugin::users-permissions.permission').create({ data: { action, role: role.id } });
  }
}

async function seedAdmins(strapi) {
  const userService = strapi.service('admin::user');
  const roleService = strapi.service('admin::role');
  const count = await strapi.db.query('admin::user').count();
  if (count > 0) return;
  const roles = await roleService.find();
  const byCode = Object.fromEntries(roles.map((r) => [r.code, r.id]));
  const seed = [
    { email: 'admin@hydeandharbor.local', password: 'admin', firstname: 'Admin', lastname: 'H&H', roles: [byCode['strapi-super-admin']] },
    { email: 'editor@hydeandharbor.local', password: 'editor', firstname: 'Editor', lastname: 'H&H', roles: [byCode['strapi-editor']] },
    { email: 'author@hydeandharbor.local', password: 'author', firstname: 'Author', lastname: 'H&H', roles: [byCode['strapi-author']] },
  ];
  for (const u of seed) {
    await userService.create({ ...u, isActive: true, username: u.email.split('@')[0] });
  }
  strapi.log.warn('Seeded admin users: admin/admin (super admin), editor/editor, author/author — DEV ONLY. Log in with the e-mail address, e.g. admin@hydeandharbor.local');
}

async function seedSiteToken(strapi) {
  const tokenService = strapi.service('admin::api-token');
  const existing = await strapi.db.query('admin::api-token').findOne({ where: { name: 'site' } });
  if (existing) return;
  const token = await tokenService.create({
    name: 'site',
    description: 'Public site: reads content, creates leads',
    type: 'custom',
    lifespan: null,
    permissions: [
      'api::lead.lead.create',
      ...CONTENT.flatMap((t) => (['home', 'about', 'contact'].includes(t) ? [`api::${t}.${t}.find`] : [`api::${t}.${t}.find`, `api::${t}.${t}.findOne`])),
    ],
  });
  strapi.log.warn(`\n==============================================================\n SITE API TOKEN (copy into the site's STRAPI_API_TOKEN, shown once):\n ${token.accessKey}\n==============================================================\n`);
}

async function ensureWebhook(strapi) {
  const url = process.env.SITE_REVALIDATE_URL;
  if (!url) return;
  const hooks = await strapi.get('webhookStore').findWebhooks();
  if (hooks.some((h) => h.name === 'site-revalidate')) return;
  await strapi.get('webhookStore').createWebhook({
    name: 'site-revalidate',
    url,
    headers: { 'x-revalidate-secret': process.env.REVALIDATE_SECRET || '' },
    events: ['entry.publish', 'entry.unpublish', 'entry.update', 'entry.delete', 'media.create', 'media.update', 'media.delete'],
    isEnabled: true,
  });
  strapi.log.info(`Webhook 'site-revalidate' → ${url}`);
}

module.exports = {
  register() {},

  async bootstrap({ strapi }) {
    await grantPublicRead(strapi);
    if (process.env.SEED_ADMIN === 'true') {
      await seedAdmins(strapi);
      await seedSiteToken(strapi);
    }
    await ensureWebhook(strapi);
    strapi.log.info(`Hyde & Harbor CMS up — APP_ENV=${process.env.APP_ENV || 'dev'} admin=${process.env.SERVE_ADMIN !== 'false' ? 'on' : 'off'}`);
  },
};
