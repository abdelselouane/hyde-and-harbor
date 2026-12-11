# Deployment

The site is a standard Next.js app with no server dependencies, so the simplest production path is **GitHub → Vercel**. Every push to `main` deploys; every pull request gets a preview URL.

## First deploy

1. Push the repo to GitHub (`git push -u origin main`).
2. At vercel.com → **Add New… → Project**, import `abdelselouane/hyde-and-harbor`. Framework is auto-detected as Next.js; leave build settings at their defaults (`npm run build`, output `.next`).
3. Click **Deploy**. The first build takes two to three minutes and gives you a `*.vercel.app` URL.

## Domain

In the Vercel project → **Settings → Domains**, add `hydeandharbor.com` and `www.hydeandharbor.com`, then set the DNS records Vercel shows at your registrar (an `A` record for the apex and a `CNAME` for `www`). Vercel issues the TLS certificate automatically. Redirect `www` → apex (or the reverse — pick one and keep it; the site's `metadataBase`, sitemap and JSON-LD all use `https://hydeandharbor.com`).

## Environment variables

None are needed today. When you wire these up, add them in Vercel → **Settings → Environment Variables** (and in a local `.env.local`, which is git-ignored):

| Variable | Used by |
|---|---|
| `RESEND_API_KEY` (or your email/CRM key) | `app/api/lead/route.js` once it sends email |
| `LEAD_TO_EMAIL` | address the lead route sends to |
| `NEXT_PUBLIC_SANITY_PROJECT_ID`, `NEXT_PUBLIC_SANITY_DATASET` | `lib/content.js` after the CMS swap |

## Daily publishing cron (for the 100-day blog cadence)

Vercel Cron can hit a route every morning so future-dated posts appear on their day without a deploy. Two pieces:

`vercel.json` at the repo root:

```json
{ "crons": [{ "path": "/api/publish", "schedule": "0 10 * * *" }] }
```

(`0 10 * * *` is 10:00 UTC = 6:00 AM Eastern during EDT; use `0 11 * * *` for EST.)

`app/api/publish/route.js`:

```js
import { revalidatePath } from 'next/cache';
export async function GET(request) {
  if (request.headers.get('authorization') !== `Bearer ${process.env.CRON_SECRET}`) {
    return new Response('Unauthorized', { status: 401 });
  }
  revalidatePath('/'); revalidatePath('/insights'); revalidatePath('/sitemap.xml');
  return Response.json({ ok: true, at: new Date().toISOString() });
}
```

Set `CRON_SECRET` in Vercel (it sends the header automatically), and change `getPosts()` in `lib/content.js` to filter out posts whose `date` is after today. Pages that read posts should export `revalidate = 3600` so they are no longer fully static. See `docs/content.md` for the post-scheduling options.

## Contact form at launch

`app/api/lead/route.js` only `console.log`s the lead today. Before launch, forward it somewhere durable. The lead shape is `{ name, phone, email, zip, notes, source, at }`. The smallest change is an email via Resend:

```js
import { Resend } from 'resend';
const resend = new Resend(process.env.RESEND_API_KEY);
await resend.emails.send({ from: 'site@hydeandharbor.com', to: process.env.LEAD_TO_EMAIL,
  subject: `New lead: ${lead.name} (${lead.zip})`, text: JSON.stringify(lead, null, 2) });
```

Keep the `console.log` too; Vercel keeps function logs for a while and it is a free backup.

## Launch checklist

- [ ] Garet font files in `public/fonts/` (headings currently fall back to Montserrat).
- [ ] Lead route sends email/CRM; test from the live contact page.
- [ ] Replace `neighborhood: 'Tampa Bay'` and empty `year` on projects with real values.
- [ ] Real photos in `public/images/strip/` and a real Instagram URL in `app/page.js`.
- [ ] `hello@hydeandharbor.com` (in the JSON-LD) exists and is monitored.
- [ ] Google Search Console: add the property, submit `https://hydeandharbor.com/sitemap.xml`.
- [ ] Google Business Profile created as a service-area business; website field set.
- [ ] Favicon: export `public/images/brand/logo-mark.png` to `app/icon.png` (Next picks it up automatically).
- [ ] `npm run build` passes locally with no warnings you don't understand.
- [ ] Decide whether `/estimate` stays hidden; if so, leave `app/estimate/layout.js` in place.

## Rollbacks

Every deploy is kept. In Vercel → **Deployments**, open any earlier one and choose **Promote to Production** to roll back instantly; fix forward on `main` afterwards.
