# Styles (SCSS)

The site's CSS is a small Sass library under `styles/`, compiled by Next.js (the `sass` dev dependency). `styles/main.scss` is imported once in `app/layout.js`; the tile estimator imports its own `tile.scss` so that stylesheet loads only on that route.

```
styles/
  main.scss              entry: @use every partial, then emit the color tokens
  abstracts/             no CSS output — tokens + mixins
    _tokens.scss         brand constants, light/dark palettes as Sass maps, type stacks, breakpoints
    _mixins.scss         to()/from() breakpoints, dark/dark-root, logo-swap, display-font, eyebrow, button, field…
  base/                  _fonts (Garet @font-face), _reset (element defaults, .wrap .num .eyebrow)
  components/            _masthead _nav _hero _buttons _forms _footer _footer-immersive
  sections/              _home _home-immersive (home-page grids, bands, Instagram strip)
  pages/                 _shared _services _gallery _insights _contact _estimate
```

`next.config.mjs` adds `styles/` to `sassOptions.includePaths`, so every partial starts with:

```scss
@use 'abstracts' as *;
```

and can use any token or mixin without a relative path.

## Colors

Palettes live in `_tokens.scss` as two maps, `$theme-light` and `$theme-dark`. The `emit-theme-tokens` mixin (called at the end of `main.scss`) writes them out as CSS custom properties in the three blocks the theme system needs — `:root`, `@media (prefers-color-scheme: dark) :root:not([data-theme="light"])`, and `:root[data-theme="dark"]`. Components therefore keep using `var(--brass)`, `var(--bg2)` etc., and both themes work automatically.

To add a color: add the key to **both** maps. To change one: edit the map value. Never write a hex in a component partial.

## Mixins you will use most

| Mixin | Produces |
|---|---|
| `@include to(900) { … }` / `@include to(desk) { … }` | `@media (max-width: 900px)`; named sizes are in `$bp` |
| `@include from(901) { … }` | `@media (min-width: 901px)` |
| `@include dark { … }` (inside a rule) | the rule's styles in dark theme only, both OS-dark and toggle |
| `@include dark-root { & .foo { … } }` (top level) | same, when you are not inside a rule |
| `@include logo-swap;` | hides `img.logo-on-dark` in light and swaps in dark |
| `@include display-font;` | the Garet → Montserrat heading stack |
| `@include eyebrow($size, $tracking, $color)` | small uppercase tracked label |
| `@include full-bleed;` | break a block out of `.wrap` to the viewport edge |
| `@include cover-img(16/10);` | `width:100%; aspect-ratio; object-fit:cover` |
| `@include link-card;` | block link whose `h3` turns bronze on hover |
| `@include button($bg, $fg)` / `@include field;` | the site's button and input styles |
| `@include reduced-motion { … }` | `prefers-reduced-motion` wrapper |

## Adding styles for a new page

Create `styles/pages/_<name>.scss`, start it with `@use 'abstracts' as *;`, and add `@use 'pages/<name>';` to `main.scss` (before the `@include emit-theme-tokens;` line — Sass requires all `@use` rules first). Keep selectors flat and class-based like the existing partials; nest only one level for states (`&:hover`, `&.is-invalid`).

## Migration notes

- The former `app/globals.css` was split into these partials mechanically — same selectors, same values — so nothing changed visually.
- The estimator's `tile.css` used to redeclare its own `:root` palette (an older grey-blue scheme) and the Fraunces serif. Both were removed; it now inherits the brand tokens and uses `display-font`, so `/estimate/tile` matches the rest of the site.
