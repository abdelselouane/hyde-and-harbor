// Called by Strapi's "site-revalidate" webhook on publish/unpublish/update/delete and media changes.
// Also usable from a daily cron (GET with the secret) to surface date-gated posts.
import { revalidateTag, revalidatePath } from 'next/cache';

const MODEL_TAG = { post: 'posts', project: 'projects', service: 'services' };

function authorized(request) {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret) return false;
  const h = request.headers.get('x-revalidate-secret') || request.headers.get('authorization')?.replace(/^Bearer /, '');
  return h === secret;
}

export async function POST(request) {
  if (!authorized(request)) return Response.json({ ok: false }, { status: 401 });
  let body = {};
  try { body = await request.json(); } catch {}
  const model = body?.model;                   // "post" | "project" | "service" | "home" … (undefined for media events)
  const slug = body?.entry?.slug;
  const tags = ['strapi'];
  if (MODEL_TAG[model]) tags.push(MODEL_TAG[model]);
  if (MODEL_TAG[model] && slug) tags.push(`${model}:${slug}`);
  for (const t of tags) revalidateTag(t);
  revalidatePath('/'); revalidatePath('/sitemap.xml');
  return Response.json({ ok: true, revalidated: tags, at: new Date().toISOString() });
}

export async function GET(request) {
  if (!authorized(request)) return Response.json({ ok: false }, { status: 401 });
  revalidateTag('strapi'); revalidatePath('/'); revalidatePath('/insights'); revalidatePath('/sitemap.xml');
  return Response.json({ ok: true, at: new Date().toISOString() });
}
