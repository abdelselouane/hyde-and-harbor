# Contributing / day-to-day workflow

## Branches and commits

- `main` is production; Vercel deploys every push to it.
- For anything beyond a typo, work on a branch (`feat/estimator-cabinets`, `content/week-3-posts`, `fix/nav-mobile`), open a pull request, check the Vercel preview URL, then merge.
- Commit messages: one short imperative line, optionally a body explaining *why*. Examples: `Add Regency project story`, `Lower large-format labor multiplier to 1.25`, `Fix header overlap on iPhone SE`.
- Never commit `.env*`, `node_modules/`, `.next/`, or anything under `_to_delete/` and `Claude outputs/` — all are git-ignored.

Typical loop:

```bash
git checkout -b content/week-3-posts
# edit content/posts.js, add photos under public/images/insights/<slug>/
npm run dev                   # check http://localhost:3000/insights/<slug>
npm run build                 # must pass before you push
git add -A && git commit -m "Add week 3 Insights posts"
git push -u origin content/week-3-posts
# open the PR on GitHub, review the preview, merge
```

## Conventions

**Files and names.** Slugs are lowercase-hyphenated and never change after a page is live (they are URLs). Photo folders are named by slug. Components are `PascalCase.js`; everything else `camelCase.js` or `kebab-case`.

**Server first.** New pages are server components; add `'use client'` only to the smallest piece that needs state or browser APIs.

**Content in `content/`, not in pages.** If a page needs words that might change, they belong in a content file or at least in a named constant at the top of the page (see the list of hard-coded spots in `docs/content.md`).

**Styling through tokens.** Colors come from the maps in `styles/abstracts/_tokens.scss`; new page styles go in a `styles/pages/_*.scss` partial (`docs/styles.md`). Check every change in both themes (the toggle is in the header).

**Forms.** Every form uses React Hook Form with a Zod resolver, and every API route re-validates with the same schema (`docs/validation.md`).

**Prices.** Stated as "from" / "starting at", and kept consistent across `content/services.js`, `lib/tileConfig.js` and `app/estimate/page.js`.

**Accessibility basics.** Every `<img>` gets `alt` (empty `alt=""` only for decorative repeats); interactive elements are real `<button>`/`<a>`; keep the brass focus ring (`:focus-visible`) intact.

## Testing

There is no automated test suite yet. Before merging:

1. `npm run check` and `npm run build` pass.
2. The page renders in both themes and at phone width (~390px) without horizontal scroll.
3. For content changes, the new page is in `/sitemap.xml`.
4. For estimator changes, the baseline check in `docs/estimator.md` still gives `base.labor + base.setting` per sf.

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

## Where to ask

The marketing plan, brand tokens and campaign assets are documented in the Hyde & Harbor Claude project; the studio's photo collection is `~/Downloads/HYDE & HARBOR/Gallery/`.
