// Lead intake. Validates with the same Zod schema the form uses, then stores the lead in the CMS
// (CONTENT_SOURCE=strapi) or logs it (files mode). Honeypot submissions are dropped silently.
import { leadRecordSchema } from '@/lib/validation/lead';
import { createLead } from '@/lib/strapi';

export async function POST(request) {
  let body;
  try { body = await request.json(); } catch { return Response.json({ ok: false, error: 'Invalid JSON' }, { status: 400 }); }
  if (body && typeof body.hp_field === 'string' && body.hp_field.length > 0) {
    console.warn('LEAD dropped by honeypot', JSON.stringify({ email: body.email, hp_field: body.hp_field }));
    return Response.json({ ok: true });
  }

  const parsed = leadRecordSchema.safeParse({ ...body, at: body?.at ?? new Date().toISOString() });
  if (!parsed.success) {
    return Response.json({ ok: false, error: 'Validation failed', issues: parsed.error.flatten().fieldErrors }, { status: 422 });
  }
  const { at, ...lead } = parsed.data;
  console.log('LEAD', JSON.stringify({ ...lead, at }));
  if (process.env.CONTENT_SOURCE === 'strapi') {
    try { await createLead(lead); }
    catch (e) { console.error('lead → strapi failed', e.message); return Response.json({ ok: false, error: 'Could not save your request — please email us.' }, { status: 502 }); }
  }
  return Response.json({ ok: true });
}
