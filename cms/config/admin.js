// Admin panel. SERVE_ADMIN=false turns this process into an API-only container (the public one);
// the admin container runs the same image with SERVE_ADMIN=true and a private hostname.
module.exports = ({ env }) => ({
  serveAdminPanel: env.bool('SERVE_ADMIN', true),
  url: env('ADMIN_URL', '/admin'),
  auth: { secret: env('ADMIN_JWT_SECRET') },
  apiToken: { salt: env('API_TOKEN_SALT') },
  transfer: { token: { salt: env('TRANSFER_TOKEN_SALT') } },
  flags: { nps: false, promoteEE: false },
  // Visible environment badge so nobody edits prod thinking it is staging.
  preview: { enabled: false },
});
