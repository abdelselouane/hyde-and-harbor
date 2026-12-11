// Lead intake. Validates with the same Zod schema the form uses, so a bad or bot
// request never reaches your inbox/CRM. TODAY: logs to the server console.
// LAUNCH: forward `lead` to email/CRM (see docs/deployment.md) — keep the shape.
import { leadRecordSchema } from '@/lib/validation/lead';

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: 'Invalid JSON' }, { status: 400 });
  }

  // Honeypot filled → pretend success, drop silently.
  if (body && typeof body.company === 'string' && body.company.length > 0) {
    return Response.json({ ok: true });
  }

  const parsed = leadRecordSchema.safeParse({ ...body, at: body?.at ?? new Date().toISOString() });
  if (!parsed.success) {
    return Response.json({ ok: false, error: 'Validation failed', issues: parsed.error.flatten().fieldErrors }, { status: 422 });
  }

  const lead = parsed.data;
  console.log('LEAD', JSON.stringify(lead));
  return Response.json({ ok: true });
}
