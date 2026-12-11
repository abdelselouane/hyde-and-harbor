# Editing content

Where the site's words live depends on `CONTENT_SOURCE` (see `docs/cms.md`):

- **`strapi`** (every Docker environment): edit in the Strapi admin at `/admin`. Publishing refreshes the page.
- **`files`** (the default without Docker): edit the three files under `content/`, save, and the dev server refreshes. Each file is a plain JavaScript array.

Either way the records have the same shape and the same field names. The files remain the fallback and the seed: `npm run migrate:content` loads them into the CMS, where each record becomes a **post**, **project** or **service** entry (`cms/src/api`). This page describes the fields in the file format; a few differ in the admin (a project's `story` is one rich-text field that is split on blank lines, and `facts`, `body` and `faqs` are lists of label and text pairs), as `docs/cms.md` explains.

## Services — `content/services.js`

One record per service page (`/services/<slug>`), also used for the "Craft" grid on the home page and the nav menu.

```js
{
  slug: 'tile',                       // URL segment; never change after launch
  title: 'Tile Installation',         // page H1
  menu: 'Tile',                       // short label for menus
  hero: 'One-sentence intro.',
  image: '/images/services/tile.jpg', // 3:2 or 16:9, ~1600px wide
  priceLine: 'Floors from $8.50/sq ft installed · backsplashes from $825',
  body: [ ['What we do', '…'], ['How it is priced', '…'], ['What is not included', '…'] ],
  faqs: [ ['Question?', 'Answer.'], … ],
}
```

- `priceLine` is split on `·`; the home page shows only the first segment, so put the headline rate first.
- Keep prices in sync with `lib/tileConfig.js` where a service has an estimator category.
- `faqs` is ready for `FAQPage` JSON-LD; keep answers to one or two sentences.

## Projects — `content/projects.js`

One record per gallery story (`/gallery/<slug>`). The first three records are also featured on the home page (lead, second, third), so order matters.

```js
{
  slug: 'beige-dove',
  name: 'Beige Dove',
  neighborhood: 'Tampa Bay',          // replace with the real city/neighborhood
  year: '',                           // '2025'
  cover: '/images/projects/beige-dove/cover.jpg',
  photos: ['/images/projects/beige-dove/01.jpg', …],   // 3–6 photos, 1920×1080
  palette: ['#EFE9DE', '#D8CDBB', '#A98230', '#6E675C'],
  materials: 'Warm whites, wide-plank oak, marble-look island, brass',  // first comma segment is used as an eyebrow
  summary: 'One line used on cards.',
  story: ['Paragraph one.', 'Paragraph two.', 'Paragraph three.'],     // story[0] is shown on the home page
  facts: [ ['Scope', '…'], ['Finishes', '…'], ['Trades', '…'] ],
}
```

Write 300–600 words of real story per project (brief, constraints, decisions, materials). Project pages with only photos and a caption do not rank.

## Insights posts — `content/posts.js`

One record per article (`/insights/<slug>`). `getPosts()` sorts by `date` descending, so order in the file does not matter.

```js
{
  slug: 'layton-kitchen-quiet-luxury',
  category: 'Project Tours',          // 'Project Tours' | 'Rooms' | 'Guides' | 'Studio' …
  image: '/images/insights/layton-kitchen/cover.jpg',
  title: 'Inside the Layton Kitchen: Quiet Luxury, Explained',
  date: '2026-09-02',                 // YYYY-MM-DD
  excerpt: 'One or two sentences for cards and the meta description.',
  keyword: 'white oak kitchen Tampa', // the primary search phrase; use it in the first sentence
  blocks: [
    ['p', 'Paragraph text.'],
    ['h2', 'Section heading'],
    ['img', '/images/insights/layton-kitchen/01.jpg', 'Caption · shown under the photo'],
  ],
}
```

Block types are exactly three: `['p', text]`, `['h2', text]` and `['img', src, caption]`. Anything else is ignored by the renderer in `app/insights/[slug]/page.js`; add a new type there if you need lists or quotes.

### Scheduling posts for the daily cadence

The marketing plan publishes one post a day.

- **Files mode:** write posts into `posts.js` with future `date` values. `getPosts()` already hides posts dated after today, and the daily `GET /api/revalidate` call (see `docs/deployment.md`) makes them appear on their day without a deploy.
- **CMS mode:** there is no date gate. Publish the post on its day (the webhook refreshes the page within seconds), or leave it as a draft until then.

Once the file passes ~40 posts, move to the CMS; a single 100-post array becomes hard to edit. Either way, the slug, keyword, city and room columns in the 100-day calendar workbook map directly onto the fields above.

## Photos — `public/images/`

| Folder | Used by | Size |
|---|---|---|
| `hero/01–05.jpg` | home carousel (`heroSlides` in `app/page.js`) | 1920×1080 |
| `projects/<slug>/cover.jpg`, `01.jpg`… | gallery stories | 1920×1080 |
| `insights/<slug>/cover.jpg`, `01.jpg`… | posts | 1920×1080 |
| `services/<name>.jpg` | service cards and pages | 1600px wide |
| `strip/01–06.jpg` | "Follow along" Instagram strip | square-ish, 800px |
| `brand/` | logos (see `docs/brand.md`) | PNG with transparency |

In the CMS, photos are uploaded in the admin's media library instead (stored on a volume in dev and in Cloudflare R2 elsewhere) and attached to the entry. The files in `public/images/` are what `files` mode serves and what `migrate:content` uploads.

Source photography lives in `~/Downloads/HYDE & HARBOR/Gallery/` (the studio's master collection, organized by project and room). Copy from there, never link to it. Export JPEGs at quality 80–85; keep each file under 400 KB. Use descriptive file names where you can (`layton-kitchen-island.jpg`) — they are an SEO signal once `next/image` is in place.

## Pages that are hard-coded

A few things are in page files rather than `content/` or the CMS (the CMS has `home`, `about` and `contact` types, but the pages do not read them yet):

- Home hero slides: `heroSlides` array at the top of `app/page.js`.
- Home stat band ("10 yrs", "100%", "1 crew", "30 days") and the founder pull quote: `app/page.js`.
- Navigation items: `NAV` in `components/SiteHeader.js`.
- About page copy: `app/about/page.js`.
- Estimator category list: `CATEGORIES` in `app/estimate/page.js`.
