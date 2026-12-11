# Hyde & Harbor

Next.js site for Hyde & Harbor, an interior design and finish studio in Tampa Bay.

## Run it

    npm install
    npm run dev        # http://localhost:3000
    npm run build      # production build

## Where things live

- `app/` — one folder per page (App Router): home, services (+ per-service pages), gallery (+ project
  stories), insights (+ posts), about, contact. The estimator lives at `/estimate` but is out of the
  navigation and marked noindex until pricing is validated (`app/estimate/layout.js`).
- `content/` — the site's words: `services.js`, `projects.js` (gallery stories — REPLACE the three
  placeholder stories with real projects), `posts.js` (Insights articles). All read through `lib/content.js`,
  which is the single swap point for Sanity later (see `sanity/README.md`).
- `public/images/` — real project photography lives here (sourced from ~/Downloads/HYDE & HARBOR/Gallery,
  the studio's collection folder — add new project shoots there first). Filenames referenced
  (hero.jpg, founder.jpg, projects/<slug>/cover.jpg + 01–03.jpg, services/<name>.jpg). The shipped
  files are labeled placeholders at the right sizes.
- `app/api/lead/route.js` — the contact form posts here; wire it to your CRM/email at launch.
- `app/estimate/tile/` — the tile estimator page. `TileEngine.js` is the client component; `tile.css` its styles.
- `lib/tileConfig.js` — **the pricing matrix.** Every rate, factor, color chart and setting the tile engine
  uses. Edit prices here; no other file needs to change. This is the object a future admin dashboard will manage.
- `lib/tileEngine.js` — the engine logic (pricing math, preview canvas, project ledger). Framework-free DOM
  code mounted by the React component, so it can later be driven by config fetched from an API.
- `components/` — site header (navigation) and footer.

## Adding the next category engine

Copy the tile pattern: a config module in `lib/`, an engine module, a page under `app/estimate/<category>/`,
and a card in `app/estimate/page.js`. The shared project ledger will move into React state/context when the
second engine lands.

## Lead submissions

The estimator currently logs lead payloads to the console (`console.log('LEAD', ...)`). Point that at an API
route (`app/api/lead/route.js`) wired to your CRM/email when ready.
