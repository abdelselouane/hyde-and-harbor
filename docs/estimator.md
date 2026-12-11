# The tile estimator

`/estimate/tile` lets a visitor describe one tiled area, see a live price, duration and a drawn preview, and add it to a running project total. It is pre-launch: `app/estimate/layout.js` marks the whole `/estimate` tree `noindex`, and it is not in the navigation.

## Three files

| File | Role | Change it when… |
|---|---|---|
| `lib/tileConfig.js` | **Pricing matrix.** Exports `TILE` (base rates, questions, options, multipliers, extras) and `COLORS` (grout/tile color charts for the preview). | prices, options or wording change. No other file needs editing. |
| `lib/tileEngine.js` | **Engine.** Framework-free DOM code: reads `TILE`, builds the questionnaire, computes the price, draws the canvas preview, keeps the project ledger. Exports `mountTileEngine(root)`. | the pricing *formula* or the UI behavior changes. |
| `app/estimate/tile/TileEngine.js` + `tile.scss` | **Page shell.** A client component that renders the static markup skeleton (`#qs`, `#cv`, `#lines`, …) and calls `mountTileEngine` on mount. | layout or copy around the tool changes. |

The split is deliberate: `TILE` is the object a future admin dashboard will edit, and the engine is written so it can be driven by config fetched from an API instead of an import.

## The config object

```
TILE
├─ base        labor $/sf · setting $/sf (thinset, grout, clips) · sfPerDay · smallJobSf/Fee · minDays · minCharge
├─ tiers       currently one: "Installed price" (client supplies the tile)
├─ questions[] each has id, title, sub, options[]
│   ├─ where     floor · wall_dry · wall_wet · shower_floor · backsplash · fireplace · ceiling · risers
│   ├─ format    mosaic … 12×24 (baseline) … large … slab, with `shapes` for the sized ones
│   ├─ material  ceramic · porcelain · stone · glass/zellige
│   ├─ layout    stacked · offset · diagonal · herringbone · chevron · custom · complex
│   └─ existing  bare · carpet/vinyl · existing tile · tile-over-tile
└─ extras[]    leveling, niches (4 sizes), heated mat — each with unit, price, showFor[]
```

Option fields the engine understands:

- `labor` — multiplier on `base.labor` (1.00 = baseline). Multiplied across all five questions.
- `days` — multiplier on duration.
- `waste` — fraction of overage to tell the client to buy. Format and layout each carry one; see the formula.
- `adder` + `adderType` (`'labor'` or `'material'`) + `adderNote` — a flat $/sf added to labor or to setting materials (e.g. leveling clips for large format, sealer for stone, tile removal).
- `auto[]` — line items that are always included for that location (cement board on walls, slab prep on shower pans), each `{ n, perSf }`.
- `warn` — a note shown under the ledger (waterproofing is licensed work, etc.).
- `dims` (`'lw'` or `'wh'`) + `layer` — which measurement fields to show and how the preview draws it.
- `color`, `texture` — preview defaults for materials.

## The formula (from `calc()` in the engine)

```
sf          = area from the dimension fields (walls summed; risers = a×b/144 × n)
laborMult   = Π option.labor over the five questions
daysMult    = Π option.days
waste       = max(format.waste, layout.waste) + min(…)/2

laborPerSf  = base.labor × laborMult
labor       = (laborPerSf + Σ labor adders) × sf
setting     = (base.setting + Σ material adders) × sf
autoTotal   = Σ auto[].perSf × sf             (backer, slab prep)
extras      = Σ chosen extras (per sf or per each)

days        = ceil( sf / (base.sfPerDay / laborMult) × daysMult , to the half-day ), min base.minDays
T1          = max( labor + setting + autoTotal + extras , base.minCharge )
```

The small-project fee is described in copy but `smallFee` is currently hard-set to `0` in `calc()`; apply `base.smallJobFee` once per project (not per area) in the ledger when you turn it on.

## Editing prices

1. Open `lib/tileConfig.js`.
2. Change the number. Keep `labor`/`days` as multipliers relative to the 12×24-porcelain-on-slab baseline (`1.00`), and `adder`/`price` in dollars.
3. Update `base.note` and any option `s` text that quotes a number.
4. Mirror headline rates in `content/services.js` (`priceLine`) and `app/estimate/page.js` (`from` text) so the three agree.
5. Load `/estimate/tile`, pick a floor / 12×24 / porcelain / stacked / bare slab at 100 sf, and confirm the ledger shows `base.labor + base.setting` per sf. Then try chevron + stone + existing tile to see the multipliers stack.

## Adding another category (cabinets, flooring, …)

The engine is tile-specific in its preview (`draw()` renders tiles and grout) and in a few `where`-specific branches (`risers`, wall lists). A second category needs:

1. A new config export (`CABINETS = { base, questions, extras }`) in its own file, with the same option field vocabulary.
2. A copy of the engine with the preview and dimension logic swapped for that trade (linear feet for cabinets and trim, sf for flooring), or a generalization of `tileEngine.js` that takes the config as a parameter and a `draw` function per category.
3. A page at `app/estimate/<category>/` mirroring the tile folder.
4. Flip `live: true` on that entry in `CATEGORIES` in `app/estimate/page.js`.

The project ledger already supports mixed areas, so categories can share it.

## Going live

Delete `app/estimate/layout.js` (removes `noindex`), add Estimate to `NAV` in `components/SiteHeader.js`, remove `/estimate` from `disallow` in `app/robots.js`, and wire the three buttons in the "Your project" card ("Schedule the work", "Book a free design session", "Remind me later") — they are unbound today. The natural wiring is a `POST` to `/api/lead` with `source: 'estimator'` and the ledger JSON in `notes`.
