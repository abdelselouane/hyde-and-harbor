# Brand on the site

The brand tokens the site uses, and where each one is set. The canonical values are the studio's brand sheet; this page records how they are implemented in code.

## Colors

| Token | Light (cream) | Dark (navy) | Meaning |
|---|---|---|---|
| `--bg` | `#F4EFE6` | `#0E1F3C` | page ground |
| `--bg2` | `#FBF8F1` | `#16294B` | cards / raised surfaces |
| `--ink` | `#242424` | `#F4EFE6` | body text |
| `--ink2` | `#4A463F` | `#D8D2C3` | secondary text |
| `--slate` | `#7C7466` | `#94A0B7` | captions, eyebrows |
| `--line` / `--line2` | `#DFD6C3` / `#EAE3D3` | `#2A3C5F` / `#1D3054` | rules and borders |
| `--brass` | `#A98230` | `#C39A45` | bronze accent: price lines, active nav, focus rings |
| `--brass-soft` | `#EDE3CB` | `#22334F` | bronze tint backgrounds |
| `--moss` | `#0F3B2E` | `#6FA88F` | green accent: check marks, "serving" lines |
| `--moss-soft` | `#E0E9E1` | `#14324A` | green tint |
| `--warn` | `#9A5B2B` | `#D29A6A` | estimator warnings |

Constants `--cream` and `--navy` hold the two brand grounds regardless of theme.

The values live in `styles/abstracts/_tokens.scss` as `$theme-light` / `$theme-dark` maps; `emit-theme-tokens` writes the three CSS blocks. Add a new token to both maps. Never put a hex value directly in a component style; reference a token.

## Typography

- **Garet** — headings (`h1`, `h2`, `h3`). Self-hosted via `@font-face` in `styles/base/_fonts.scss`, weights 400 (Book), 500 (Medium), 600–800 (Heavy). The font files are **not in the repo**: drop `Garet-Book.woff2`, `Garet-Medium.woff2` and `Garet-Heavy.woff2` (or `.otf`) into `public/fonts/`. Until they exist the headings fall back to Montserrat, with no code change.
- **Montserrat** — body and UI. Loaded through `next/font/google` in `app/layout.js` as the CSS variable `--font-body`, weights 400–700.

Scale: body 15px / 1.55; eyebrows 11–12px uppercase with `.16–.3em` tracking; headings use `text-wrap: balance`.

To convert the Garet OTFs you have into woff2: `pip install fonttools brotli` then `fonttools ttLib.woff2 compress Garet-Book.otf`.

## Logos

`public/images/brand/`:

| File | Use |
|---|---|
| `logo-horizontal-gold.png` | header on the light theme (`img.logo-on-light`) |
| `logo-horizontal-cream.png` | header on the dark theme (`img.logo-on-dark`) |
| `logo-mark.png` | square monogram: favicon source, social avatars, footer |

The header swaps the two horizontal logos with the same theme selectors used for colors. Transparent masters for every variant are in `~/Downloads/HYDE & HARBOR/LOGO/Hyde_and_Harbor_Logo_Transparent/`. Never stretch, recolor or add effects to the logo; it is always the image, never styled text.

## Voice

The copy standard the site follows, so new pages match: confident, specific and warm; prices stated in the open and always as "from" or "starting at"; never "cheap", "lowest" or "guaranteed"; one real material name and one Tampa Bay specific in every page. The tagline is *Luxury, made affordable.*
