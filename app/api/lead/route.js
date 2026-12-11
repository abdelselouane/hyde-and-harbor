// Lead intake. TODAY: logs to the server console so nothing is lost in dev.
// LAUNCH: forward to your CRM/email — e.g. a Resend email, a HubSpot form API
// call, or a Google Sheet webhook. Keep the shape: { name, phone, email, zip, notes, source, at }.
export async function POST(request) {
  const lead = await request.json();
  console.log('LEAD', JSON.stringify(lead));
  return Response.json({ ok: true });
}
