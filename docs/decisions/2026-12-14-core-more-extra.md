# Core, more and extra

## Decision

**The library is re-layered by what each part is for, into three layers, each leaning only on the
layers below it.** The element units, the boundary in markup and the rules every unit keeps are in
[granular-opt-in-and-opt-out](./2026-10-12-granular-opt-in-and-opt-out.md).

- **core:** the apparatus the thesis rests on. Six parts, each its own line, importable alone:
  - `core/breakpoints`: the tier names and their variants;
  - `core/responsive-rem`: the calibration, which makes one rem the x-height of body text. Opt-in,
    on `<html class="ergo-yolo">`, because it overrides the reader's font-size preference, so
    importing core changes no pixel;
  - `core/spacing-scale`: 1u = 1/12 rem, and the spacing tokens on it;
  - `core/text-scale`: the `ergo-text-*` steps and their leading;
  - `core/text-box-trim-utils`: `ergo-trim`, `ergo-trim-compact`, `ergo-trim-off`, `ergo-trim-box`.
    `ergo-trim-off` is the renamed `ergo-no-trim`, so every class of the part is under `ergo-trim`;
  - `core/orientation-ext`: the four orientation variants.

  Within core, responsive rem uses the breakpoints and the trim utilities use the spacing scale. The
  text scale and orientation stand alone.

- **more:** the defaults built on core. The element defaults in their HTML groups, and what only they
  use: the control utilities (ring, field, disabled), the dialog surface and scroll lock, the fallback
  focus ring, line width, touch targets, radii, durations, font families and
  the glyph-relative tokens.
- **extra:** named things built on core and more: layouts, components, theme presets, and colour.

**Colour is outside the library's claims for now, and light and dark is not colour.** The palettes,
the semantic roles and their per-scheme values move to extra, to be bolted on later. More paints
with the system's colours: `Canvas` and `CanvasText`, borders from the text colour, links inheriting.
Light and dark is the page's scheme, and Tailwind covers it: `scheme-light-dark` sets
`color-scheme: light dark`, which the system colours follow, and `dark:` styles the rest (Tailwind
4.3.5, compiled). ErgoUI sets no scheme.

**A part's layer and its status are separate.** The layer says what a part leans on; the status says
whether it is held to its claims by contracts and ledgers. Core and more are held. Extra is not, for
now: layouts, components, theme presets and colour.

**JS utilities sit beside what they serve, case by case.** The orientation script goes with core's
orientation line, and the scripts of tabs, dropdowns and tooltips with extra.

**Still to build:**

- more painting with the system colours. Its units still read the colour tokens, so the whole
  library imports colour before more;
- colour's contracts and the palette ledger out of the default run, and ErgoUI's scheme unit gone;
- the direction ledger between layers;
- the JS utilities beside their layers. They are still in `src/lib/utils/` and, for the
  experimental components, `src/lib/experimental/utils/`.

## Rationale

- **The earlier kinds (infrastructure, the page, elements) cut by mechanism, not by purpose,** so the
  thesis was mixed with opinion. Infrastructure held the type scale beside the palettes, which were 375 of its 453 custom properties and 28.5 of the
  30.9 KiB it adds to Tailwind (measured with `e2e/compile.js`). The page held the calibration beside
  colour painting. A reader could not take the thesis alone.
- **Core is what "rem means degrees" needs; the rest applies it.** Its parts are orthogonal, so a
  reader can take one. Orientation shows it: a fundamental property of the viewport, relying on
  nothing, relied on by nothing yet (the app shell's bar will).
- **Colour is a topic the library is not ready to stand behind:** contrast across surfaces and
  schemes, tint budgets, colour blindness, gamut. A consumer usually brings a palette, and the system
  colours already pair text with its background at the browser's contrast in either scheme.
- **Light and dark needs no ErgoUI rule.** Tailwind's utility and variant do what the scheme unit,
  the `[data-theme]` regions and the twice-written dark mapping did, and the system colours need no
  mapping at all.
- **A namespace is a dependency boundary.** Entry points and files follow the layers, so a dependency
  shows in its name.

## Architecture

**Entry points:**

| Entry point                                        | What it brings in                                                            |
| -------------------------------------------------- | ---------------------------------------------------------------------------- |
| `@ergoui/ergoui`                                   | Everything                                                                   |
| `@ergoui/ergoui/core`                              | All six core parts                                                           |
| `@ergoui/ergoui/core/<part>`                       | One part, such as `core/text-scale`                                          |
| `@ergoui/ergoui/more`                              | All of more                                                                  |
| `@ergoui/ergoui/more/base`                         | What more's units share, before any                                          |
| `@ergoui/ergoui/more/focus`                        | The fallback focus ring                                                      |
| `@ergoui/ergoui/more/elements`                     | Every element unit                                                           |
| `@ergoui/ergoui/more/<category>`, `more/<element>` | One HTML category, such as `more/tabular`, or one element, such as `more/hr` |
| `@ergoui/ergoui/extra/colors`                      | Colour                                                                       |
| `@ergoui/ergoui/themes/<name>`                     | A theme preset, after the library                                            |

Layouts and components have no entry point of their own: they come with `@ergoui/ergoui`. Files
follow the layers, under `src/lib/styles/`: `core/`, `more/`, `extra/`. The exports map is the
interface.

**Order:** core first, each part exactly once, then more, then extra. A part never imports another,
because Tailwind does not deduplicate imports, so the order is the consumer's or the aggregate entry
point's. So more has a part of its own, `more/base`, imported once before any of its units: the
utilities, radii and durations they share.

**Within core, a test holds the needs:** `e2e/entry-points.test.js` reads each part's needs from the
source, fails on one not recorded, and compiles each part by its package name after the parts it
needs. Responsive rem needs the breakpoints, and the trim utilities the spacing scale. Between layers,
a ledger is to fail when a file reads a custom property, utility or variant owned by a layer above
its own.

**More without colour:** the page's text and ground stay the browser's; form borders take the text
colour; the dialog's surface is `Canvas` and its text `CanvasText`. The select's arrow is the open
problem: today it is an SVG per scheme, because a data URI cannot take `currentColor` and a select has
no pseudo-elements to mask (see [color-scheme-light](./2026-08-09-color-scheme-light.md)), so drawing
it in the text colour needs another way, such as gradients in `currentColor`, still to be tried.

## Consequences

- **The entry points published in 0.0.1 are gone** (`infrastructure`, `page`, `page/*`, `elements`,
  `elements/*`), `ergo-no-trim` is `ergo-trim-off`, and a 0.0.1 page loses the calibration until it
  adds `ergo-yolo`, so the next release is a new version.
- **More is re-measured against system colours:** a form border in the text colour on `Canvas` clears
  3:1 because the text does.
- **The colour contracts and the palette ledger move with colour** out of the default test run.
- **A consumer who writes `light-dark()` needs a `color-scheme` declaration,** such as
  `scheme-light-dark`. ErgoUI no longer supplies one, and Lightning CSS emits its `light-dark()`
  fallbacks only inside a rule that declares `color-scheme`; with none, the declaration is dropped
  (see [color-scheme-light](./2026-08-09-color-scheme-light.md)).
- **The docs wear extra:** the site is built from all of ErgoUI, so it keeps the moleskine theme and
  its palette.
- **Colour's status is recorded here,** not in
  [semantic-token-layer](./2026-10-10-semantic-token-layer.md) and
  [hue-families](./2026-10-11-hue-families.md), which describe colour itself.

## Alternatives Considered

- **Colour as a fourth kind beside the three:** not that, because the kinds cut by mechanism, and the
  calibration would still sit with focus and motion, the type scale with radii and durations.
- **Colour in core or more:** not core, which is the angular thesis. Not more, which the library holds
  to its claims, and colour is not ready to be held.
- **Light and dark in ErgoUI:** not that, because Tailwind's `scheme-*` and `dark:` cover it, and the
  system colours follow the scheme with no mapping.
- **Line width and touch targets in core:** both are angles, but applications of the calibration to
  layout and to interaction, not the unit system itself. Placed in more, open: they move if a core
  part comes to need them.
- **Orientation in more or extra:** not that, because like the tier it is a property of the viewport,
  and it depends on nothing.
- **A page-wide reduced-motion stop** (every element at 0.01ms, `!important`): not that, because
  ErgoUI's own motion already honours the preference (its transitions run on the duration tokens,
  which drop to 0ms, and its components animate only under `no-preference`), so the stop acted only
  on motion ErgoUI did not write, and it overrode motion that carries meaning, such as a spinner.
  Tailwind's `motion-safe:` and `motion-reduce:` give each element its own switch.
- **One npm package per layer:** not now, because a reader installs one thing and takes subpaths. The
  layers can split into packages later without moving a file.
- **Extra as the new name for experimental:** not that, because status is its own axis, and a part of
  extra can be held to its claims once it is ready.

## Addendum (2026-12-23) — the trim needs the text scale, not the spacing scale

The body line has a token, `--ergo-line`, in `core/text-scale`: the leading in x-heights times 1rem.
The trim rounds to it. Before, the text scale took the line from the leading and the trim took it
from `--ergo-space-12`, so with the leading at 4 a trimmed line of body text was 0.75 of a line tall
(measured, Chromium and WebKit). At the default leading nothing moves (measured at four tiers).

## Addendum (2026-12-23) — a core part's name says what it holds

`-theme` is tokens, `-utilities` utilities, `-variants` variants. The first two follow Tailwind's `theme`
and `utilities` layers; a variant has no layer. A part comes after the theme it reads. Each suffix
has a hub, `core/theme`, `core/variants` and `core/utilities`, and `core` is the three in that order.

| Part                                                                             | Was                        |
| -------------------------------------------------------------------------------- | -------------------------- |
| `core/theme`, `core/variants`, `core/utilities`                                  | new                        |
| `core/breakpoints-theme`, `core/breakpoints-variants`                            | `core/breakpoints`         |
| `core/spacing-scale-theme`                                                       | `core/spacing-scale`       |
| `core/text-scale-theme` (steps, leading, body line), `core/text-scale-utilities` | `core/text-scale`          |
| `core/responsive-rem-utilities`                                                  | `core/responsive-rem`      |
| `core/text-box-trim-utilities`                                                   | `core/text-box-trim-utils` |
| `core/orientation-variants`                                                      | `core/orientation-ext`     |

The tokens were in an unlayered `:root`, so an override inside any layer lost without a word (measured,
Chromium and WebKit); in the `theme` layer it wins. `@theme static`, because plain `@theme` drops a token
nothing in the CSS reads. The docs pages keep their URLs.

`more/base` is built the same way, and is still one entry point: its files are not. So `--ergo-line-width`
and the other shared tokens can be overridden in any layer too, and the moleskine theme sets its ruling
beside its other overrides. `--ergo-text-relative-*` stays out of `@theme`, where `ergo-text-*` would make
a class of each.
