// Health probe for uptime monitors (Uptime Kuma, Better Stack, a load balancer).
// Public on purpose, so it reports only booleans: no URLs, versions or error text.
//   200 → the site is up and, in strapi mode, the CMS answered
//   503 → the site is up but the CMS did not answer within 3 seconds
export const dynamic = 'force-dynamic';

// null = not applicable (files mode has no CMS), true/false = CMS reachable or not.
async function cmsUp() {
  if (process.env.CONTENT_SOURCE !== 'strapi') return null;
  const base = process.env.STRAPI_URL || 'http://localhost:1337';
  try {
    const res = await fetch(new URL('/_health', base), { cache: 'no-store', signal: AbortSignal.timeout(3000) });
    return res.ok;           // Strapi answers 204 when healthy
  } catch {
    return false;
  }
}

export async function GET() {
  const cms = await cmsUp();
  const ok = cms !== false;
  return Response.json(
    { ok, site: true, cms: cms === null ? 'n/a' : cms, at: new Date().toISOString() },
    { status: ok ? 200 : 503, headers: { 'Cache-Control': 'no-store' } },
  );
}
