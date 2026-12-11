# Contributing / day-to-day workflow

## Branches and commits

- `main` is the production branch. On Vercel every push to it deploys; on the Docker host you deploy a tagged release (`docs/deployment.md`).
- For anything beyond a typo, work on a branch (`feat/estimator-cabinets`, `content/week-3-posts`, `fix/nav-mobile`), open a pull request, check the preview, then merge.
- Commit messages: one short imperative line, then a body explaining *why* when it isn't obvious. Make one logical change per commit. Examples: `Add Regency project story`, `Lower large-format labor multiplier to 1.25`, `Fix header overlap on iPhone SE`.
- Never commit `.env.qa`, `.env.staging`, `.env.prod`, API tokens, `node_modules/`, `.next/`, or anything under `_to_delete/` or local scratch folders; all are git-ignored. `infra/env/.env.dev` and the `*.example` files are committed on purpose, with `STRAPI_API_TOKEN` left blank. Keep your own token out of git (`docs/cms.md` → "The site API token").

Typical loop for a content change in `files` mode:

```bash
git checkout -b content/week-3-posts
# edit content/posts.js, add photos under public/images/insights/<slug>/
npm run dev                   # check http://localhost:3000/insights/<slug>
npm run build                 # must pass before you push
git add -A && git commit -m "Add week 3 Insights posts"
git push -u origin content/week-3-posts
# open the PR on GitHub, review the preview, merge
```

Typical loop with the CMS:

```bash
make -C infra dev             # site :3000, admin :1337/admin (first run: infra/README.md "Day one")
# edit content in the admin, or change the content model with the Content-Type Builder
git add cms/src && git commit -m "Add a city field to posts"   # model changes are files in cms/src
```

Content entered in the admin lives in the database, not in git. Only model changes (`cms/src/api`, `cms/src/components`) are committed.

## Conventions

**Files and names.** Slugs are lowercase-hyphenated and never change after a page is live (they are URLs). Photo folders are named by slug. Components are `PascalCase.js`; everything else `camelCase.js` or `kebab-case`.

**Server first.** New pages are server components; add `'use client'` only to the smallest piece that needs state or browser APIs.

**Content in `content/` or the CMS, not in pages.** If a page needs words that might change, they belong in a content file, in the CMS, or at least in a named constant at the top of the page (see the list of hard-coded spots in `docs/content.md`).

**Data goes through `lib/content.js`.** Pages never fetch from Strapi directly, so the files and CMS sources stay interchangeable (`docs/architecture.md`).

**Styling through tokens.** Colors come from the maps in `styles/abstracts/_tokens.scss`; new page styles go in a `styles/pages/_*.scss` partial (`docs/styles.md`). Check every change in both themes (the toggle is in the header).

**Forms.** Every form uses React Hook Form with a Zod resolver, and every API route re-validates with the same schema (`docs/validation.md`). Never name a hidden spam-trap field after a real field (`company`, `website`): browser autofill fills those.

**Environment.** Site variables are documented in `docs/cms.md` and `infra/env/.env.example`. In env files put comments on their own line; Compose reads a trailing comment after an empty value as the value.

**Prices.** Stated as "from" / "starting at", and kept consistent across `content/services.js`, `lib/tileConfig.js` and `app/estimate/page.js`.

**Accessibility basics.** Every `<img>` gets `alt` (empty `alt=""` only for decorative repeats); interactive elements are real `<button>`/`<a>`; keep the brass focus ring (`:focus-visible`) intact.

## Testing

There is no automated test suite yet. Before merging:

1. `npm run check` and `npm run build` pass.
2. The page renders in both themes and at phone width (~390px) without horizontal scroll.
3. For content changes, the new page is in `/sitemap.xml`.
4. For estimator changes, the baseline check in `docs/estimator.md` still gives `base.labor + base.setting` per sf.
5. For CMS, form or infra changes: `make -C infra dev` comes up cleanly, a contact-form submission appears under Content Manager → Lead, and publishing an entry refreshes its page.

A good first automated check is a GitHub Action that runs `npm ci && npm run build` on every PR:

```yaml
# .github/workflows/build.yml
name: build
on: [pull_request, push]
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20, cache: npm }
      - run: npm ci
      - run: npm run build
```

## Upgrading Next.js

`npm install next@latest react@latest react-dom@latest`, then `npm run build`. Read the Next.js release notes for the major version; the parts of this codebase most likely to be affected are `params` being a Promise in dynamic routes (already handled with `await params`) and `next/font`.

## Upgrading Strapi

Change the versions in `cms/package.json`, rebuild the CMS image (`make -C infra build S=cms-admin`), and try it in dev, then qa, before staging and prod. The admin is built into the image, and the same image runs as both `cms-api` and `cms-admin`.

## Where to ask

The marketing plan, brand tokens and campaign assets are kept outside this repo (see "Related material" in the README); the studio's photo collection is `~/Downloads/HYDE & HARBOR/Gallery/`.
