# Semantic tokens are declared per scheme, not resolved with `light-dark()`

## Decision

Six role-based colour tokens in `src/lib/styles/colors/semantic.css`:

| Token                     | Role           | Light              | Dark               |
| ------------------------- | -------------- | ------------------ | ------------------ |
| `--ergo-surface`          | Page           | eigengrau-50       | eigengrau-900      |
| `--ergo-surface-raised`   | Card, elevated | white              | eigengrau-800      |
| `--ergo-surface-sunken`   | Inset, well    | eigengrau-100      | eigengrau-950      |
| `--ergo-on-surface`       | Primary text   | eigengrau-900      | eigengrau-50       |
| `--ergo-on-surface-muted` | Secondary text | eigengrau-600      | eigengrau-400      |
| `--ergo-border`           | UI boundary    | ink/paper midpoint | ink/paper midpoint |

Each token has one raw value per scheme, named with the scheme as a `--` modifier
(`--ergo-surface--light`, `--ergo-surface--dark`) and declared once on `:root`. Three blocks map the
public tokens onto a scheme:

- light — `:root, [data-theme="light"]`
- dark — `@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) }`
- dark — `[data-theme="dark"]`, after the light block

`[data-theme]` subtrees also declare `color-scheme`. `html` stays `color-scheme: light` until the
first consumers land.

## Rationale

### Why not `light-dark()`

The plan this phase started with was `light-dark()` on every token under `color-scheme: light dark`.
Measured in Stage 0 (2026-08-09), before anything was built on it: a custom property whose value is
`light-dark(a, b)` is substituted at the element that **declares** it, and descendants inherit the
resolved colour. A `[data-theme="dark"]` subtree under a `:root` declaring
`--ergo-surface: light-dark(a, b)` still computes the light value. Per-section override is a stated
requirement, so the mechanism cannot carry the token layer.

`light-dark()` remains correct at a **point of use** — a declaration on the element that consumes
it, such as the select arrow — because there it resolves against that element's own `color-scheme`.

### Why the raw per-scheme layer

Without it, the dark eigengrau stops would be written into two blocks, which can drift. With it, the
stops appear once and the blocks hold only mappings. The raw values are also the right override
point for a theme: retune `--ergo-surface--dark` and both dark paths follow.

The names spell the scheme out. `--ergo-l-*` / `--ergo-d-*` were proposed and rejected: these are
names a theme author reads and overrides, and one letter says nothing to them. The `--` modifier is
the convention the library already uses for variants (`ergo-tabs--vertical`).

### Why the border is a mix, and which mix

`--ergo-border` is `color-mix(in oklab, on-surface, surface)`, an even mix. That is the same visual
weight as the interim `--ergo-border-color` (a 50% `currentColor` mix measuring ~3.3:1), so borders
do not visibly change when consumers move over in Stage 2. But it is derived from the surface rather
than from the text colour, which is what lets it guarantee 3:1. The `currentColor` version could not:
a mid-tone text colour fails against every surface at any percentage.

Measured against all three surfaces: light 3.57 / 3.73 / 3.39 (page, raised, sunken), dark 4.38 /
3.47 / 4.82. The worst case is the surface furthest from the page, not the page. Because light and
dark mix the same two stops in opposite roles, the border is one colour in both schemes.

### Why `html` does not widen yet

`color-scheme: light dark` on `html` opts every page into dark native controls, scrollbars and a dark
`Canvas` under an OS dark preference. In Stage 1 nothing consumes the tokens, so every surface would
stay light around dark controls — and the select arrow, which follows `color-scheme`, would turn light
on a white card. That is exactly the half-dark state
[color-scheme-light](./2026-08-09-color-scheme-light.md) rejects. The roadmap originally put the
widening in this stage; it moves to Stage 2, where `html` takes its colours from the tokens in the
same commit.

`[data-theme]` subtrees are different: declaring `data-theme="dark"` is an explicit request by the
author for that subtree, and the nesting contract requires that a `[data-theme="light"]` island also
restore `color-scheme: light`, or system colours inside it stay dark while the tokens go light.

## Consequences

- 22 contracts, red since 2026-08-09, pass in Chromium and WebKit. No snapshot changed: nothing
  consumes the tokens.
- Under an OS dark preference the tokens resolve dark while `html` is still `color-scheme: light`.
  Invisible until something consumes them, and a consumer adopting them before Stage 2 would see that
  mismatch. It ends when Stage 2 widens `html`.
- The build emits Lightning CSS's `light-dark()` polyfill variables inside the `[data-theme]` rules,
  so a `<select>` in a dark subtree already gets its dark-scheme arrow.
- Accent and status tokens (`--ergo-accent`, `--ergo-danger`, …) are not part of this layer yet. They
  are Stage 4 and need a direction on palette families first. One part of that direction is settled:
  none of them derives from viridis
  ([viridis-is-for-data](./2026-10-10-viridis-is-for-data.md)).

## Alternatives Considered

**`light-dark()` on each token.** Rejected on the measurement above. It would have worked for an
OS-wide switch and silently failed every per-section override.

**No raw layer, stops written straight into the three blocks.** Fewer names. Rejected because the dark
stops would then exist twice, and the only guard against the copies drifting would be the contract.
With the raw layer the contract still exists, but there is nothing for it to catch short of a broken
mapping.

**A single border stop per scheme.** eigengrau-500 clears 3:1 easily (5.08:1 at worst), but is far
heavier than the current borders; 400 fails (2.38:1). Nothing between them is a stop, because 300–500
is where the ramp takes its big steps. The mix lands between them by construction and follows the
surface if a theme retunes it.

**Widening `color-scheme` in Stage 1, as planned.** Rejected for the half-dark reason above. Moving it
costs nothing: Stage 2 needs it, and Stage 1's contracts do not.

## Addendum — 2026-10-10: the first consumers (Stage 2)

The "Why `html` does not widen yet" section above describes Stage 1 only. Stage 2, the same day:

- **`html` widened to `light dark` and paints from the tokens** (`:root` background
  `--ergo-surface`, text `--ergo-on-surface`), in one commit. **Every `[data-theme]` element paints
  itself** the same way. This turned out to be required, not stylistic: a section's tokens switch by
  construction, but unpainted it shows the page's background through it and inherits the page's
  resolved text colour — dark tokens, light pixels. A contract asserts both.
- **Form borders consume `--ergo-border`**, asserted control by control in both schemes. The interim
  `--ergo-border-color` is deleted.
- **`::selection` is inverse video from the tokens.** The previous rule, `:where(::selection)`, was
  invalid and had never applied; with fixed eigengrau stops it would have been invisible on a dark
  page in any case.
- **A palette ledger** (`e2e/palette-ledger.test.js`) asserts no library file outside
  `styles/colors/` names a palette stop — the Stage 0 claim that had no consumer to constrain until
  now.

**The docs site pins `<html data-theme="light">` until Stage 5**, a deliberate limitation: its ~900
palette utilities were written for light and have never been rendered dark. The contracts above
remove the pin before measuring, because they test the library, not the page that loads it. Inside
the pin, the chrome is `data-theme="dark"` and each card `data-theme="light"`, which is what retired
the `docs-chrome` workaround.

**Rejected: pinning the docs and leaving chrome and cards alone.** Fewer edits, and the pin alone
keeps the site rendering as before. It fails on the selection highlight: on the dark chrome, under a
light pin, `::selection` would resolve to eigengrau-900 on eigengrau-900 chrome. A dark surface has
to be a dark-scheme region for the tokens to be right on it, and a light card inside it then has to
be a light one.

## Addendum — 2026-10-10: dark, measured (Stage 3)

Every token pair in the table above passed in dark from Stage 1. Stage 3 rendered the library dark
and measured what the pairs do not cover. Four changes, each with a contract written red first
(`Contract: dark is not an inversion` in `contracts.test.js`):

**Muted text is a position, not a stop.** `--ergo-on-surface-muted` was `600` / `400`. It is now
`color-mix(in oklab, on-surface 70%, surface)` in both schemes: 70% of the way from paper to ink,
where oklab interpolates lightness linearly. The stops did not mirror each other — `600` sits 71% of
the way in light, `400` only 62% in dark — and the library paints tints of the text colour behind
text: buttons, code chips, current nav items. The heaviest, the 10% button hover, took dark muted on
raised from 4.94:1 to **4.19:1**. At 70% the worst case under that tint is 5.01:1 dark and 5.50:1
light. The light value barely moves (L 46.6 against `600`'s 45.6). Like the border, it now follows the
surface when a theme retunes it. Nothing consumed the token yet, so no pixel changed. The ramp side of
this is an addendum on
[eigengrau-lightness-distribution](./2026-08-09-eigengrau-lightness-distribution.md).

**The tint budget is explicit.** `CURRENTCOLOR_TINT_CEILING = 10` in `e2e/fixtures.js`. A contract
holds every text token to 4.5:1 on a tint that heavy, on every surface, in both schemes. A source
ledger (`palette-ledger.test.js`) holds every `currentColor` background tint in the library to it.
A heavier hover is a token-layer decision, not a component one.

**A dialog paints the raised surface.** The UA paints `dialog` with `Canvas` / `CanvasText`, which in
light is white, the raised token, so the omission was invisible. In dark, `Canvas` is the engine's own
colour, not eigengrau: `#121212` in Chromium and `#1e1e1e` in WebKit. In Chromium that is darker than
the page it covers, and 1.02:1 against that page under the 50% backdrop, so the dialog vanished into
it. `dialog` now takes `--ergo-surface-raised` and `--ergo-on-surface`. `dialog[data-theme]` is listed
too, because the region rule paints `[data-theme]` with the page surface at (0,1,0), which outranks
a bare `dialog`.

**Opacity-muted text is held in both schemes.** Opacity composites in sRGB, so one opacity costs a
different amount of contrast per scheme and per surface. It turned out kinder in dark. In light, the
pagination ellipsis at 0.6 measured 4.17–4.33:1. It is now 0.65, the placeholder's computed figure.
The placeholder's light-only contract is folded into the new one.

**Surfaces keep their order in both schemes**, raised > page > sunken. This guards rather than fixes
anything: a stop-for-stop inversion of the light mapping would put raised below the page.

**The focus-ring gap stays `Canvas`**, deliberately. It is the one colour in the root-declared
`--ergo-ring` composite that resolves at the focused element. See the Stage 3 addendum on
[focus-ring-box-shadow](./2026-02-22-focus-ring-box-shadow.md).

**Rejected: lowering dark raised to a value between `800` and `900`.** It would restore muted text's
margin, but it fixes the wrong token. In dark the raised step is the only elevation cue, and muted
would still sit at 62% of paper-to-ink, the actual asymmetry.

**Rejected: exactly 71.3%, `600`'s position.** 70% is stated as a position alongside the border's 50%.
The difference is one point of L.

## Addendum — 2026-10-10: `system`, and the tokens as utilities (Stage 5)

**`data-theme="system"`.** `data-theme` now takes the three values a theme setting offers. `system`
does what `:root` does with no attribute, follow the OS, inside a subtree an ancestor has pinned.
Without it a pin was a one-way door: an always-dark sidebar could not hold content that follows the
reader's preference. `[data-theme='system']` joins the light block and the OS-dark block, and
declares `color-scheme: light dark`, so system colours and native controls move with the tokens. It
comes after the light block at equal specificity, so the dark mapping wins under an OS dark
preference. A contract pins the ancestor to the scheme opposite the OS, so an unimplemented `system`
cannot pass by inheriting it. It checks the tokens, and `Canvas` for the scheme.

The docs site needed it, and that is the point rather than an excuse: its look is dark chrome around
light cards. Keeping that in light mode while the cards follow the OS takes exactly this, chrome
`data-theme="dark"` and cards `data-theme="system"`.

**The tokens as Tailwind colours, through `@theme inline`.** `bg-ergo-surface`,
`text-ergo-on-surface-muted`, `border-ergo-border` and the rest of the utilities Tailwind derives
from a colour. `inline` is the whole design. A plain `@theme` makes each utility read
`--color-ergo-surface`, which Tailwind declares once on `:root`. That variable substitutes at the root
and carries the root's scheme into every region: the substitution timing that ruled out
`light-dark()`, a third time. Inlined, the utility writes `var(--ergo-surface)` on the element that
uses it. A contract places each utility in a region opposite to the page.

Verified in the build: the utilities are `.bg-ergo-surface-raised{background-color:var(--ergo-surface-raised)}`.
`--color-ergo-surface` is still declared on `:root`, but only because the spec page's prose names it,
and Tailwind emits any theme variable a source file mentions. Nothing reads it.

**A spec page, `/docs/colors/semantic`.** It renders the layer in light, dark and system columns,
painted with the utilities, and measures every ratio it shows from the rendered colours. Tailwind
generates only utilities that some source uses. This page uses all six, which is what lets the
utility contract find them.

**The docs pin lifted, the same day.** The Stage 2 addendum's deliberate limitation is closed. The
chrome stays `data-theme="dark"`, the cards are `data-theme="system"`, and inside a card colour that
names a role is a token utility or a `currentColor` tint. Palette colours remain on specimens and on
the chrome. Every route passes axe in both schemes, and `e2e/dark.test.js` snapshots each one in dark,
because axe sees text only and the dark review found non-text failures it could not. The ROADMAP's
Stage 5 entry has the list.

## Addendum — 2026-10-11: the roles (Stage 4)

The "not part of this layer yet" consequence above is closed. Four roles join the layer: accent,
danger, warning and success. Each has three tokens, with raw values per scheme and the same three
mapping blocks as every other token:

- **`--ergo-<role>`:** the role as text, a fill or a border. It is its family's 600 in light and 300
  in dark.
- **`--ergo-on-<role>`:** text on a filled role. It is white in light and eigengrau-950 in dark.
- **`--ergo-<role>-surface`:** a tinted panel, such as an alert. It is the family's 100 in light and
  900 in dark.

The families come from [hue-families](./2026-10-11-hue-families.md). The property this layer relies
on is that every family's stop has the luminance of the same eigengrau stop. So each role's
contrasts are eigengrau's, which is why one `--ergo-on-<role>` value serves all four roles. It is also
why the panels need no new body-text check: 100 is as light as the light sunken surface, and 900 is
the dark page.

All twelve are Tailwind colours through the same `@theme inline` block: `text-ergo-danger`,
`bg-ergo-accent` with `text-ergo-on-accent`, `bg-ergo-warning-surface`. The token contracts now
include them: both dark paths agree, nesting restores light, `system` follows the OS, the utilities
resolve per region, and role text clears 4.5:1 under the 10% tint budget. A new set holds each role as
text on every surface, as a fill with its on-colour, and as a panel with body text and role text on
it.

The roles reference `--ergo-hue-*` aliases declared on `:root`. That is safe here for the same reason
the eigengrau aliases are: a palette value is constant, not per scheme. The P3 tier changes them only
by gamut, and that override also sits on `:root`, so it substitutes before the roles read them.

## Addendum — 2026-10-11: a fifth role, info

`ergo-alert` added `--ergo-info`, `--ergo-on-info` and `--ergo-info-surface`, built exactly as the four
above, from the 225 family. Why 225 is recorded on
[hue-families](./2026-10-11-hue-families.md#addendum--2026-10-11-info-at-225).

## Addendum — 2026-12-05: the docs chrome follows the OS

Stage 5 made the docs chrome `data-theme="dark"` in both schemes and every card `data-theme="system"`,
so in light the site was a white card on a near-black page. The user: "dark color scheme was another
mistake". The chrome now has no `data-theme`: its ground and text are the page's, `--ergo-surface` and
`--ergo-on-surface`, which the root paints (`page/scheme.css`), and a card is `--ergo-surface-raised`
on it, in both schemes. Dark looks as it did, because the dark chrome was already the dark surface.

What went with the pin:

- **The chrome's palette colours** (eigengrau-50 to -400 on titles, ledes, the index map and a few
  chrome-level paragraphs), chosen for a dark ground. They are tokens or inherited now. A scan of every
  route for palette utilities outside cards and specimens found them; the full-width layout demos'
  blocks, which paint their own surface and text, are specimens and stay.
- **Four dark panels** (the Usage panels of the three colour pages and the typography page's tier
  table), which became ordinary cards.
- **The cards' `data-theme="system"`** (188 attributes), which only undid the pin. `system` itself
  stays in the library: it is still the only way back into the OS preference inside a pinned subtree,
  and the semantic page shows it.

The card's shadow and the heading face differ by scheme, and are mapped the way this layer maps a
token: a raw value per scheme with a `--light`/`--dark` modifier, and blocks that pick one, in
`src/routes/layout.css`. The heading face is `ergo-font-Signika`, whose theme value is
`var(--docs-signika)`: Signika on a light ground, Signika Negative on a dark one. `@theme inline`
writes the `var()` on the element, so it resolves per region, as the colour utilities do.

## Addendum — 2026-12-13: the first theme preset, moleskine, and the docs wear it

**Decision.** `ergoui/themes/moleskine` overrides the raw light tokens on
`[data-ergo-theme="moleskine"]`, the root or any region, and is imported after the library. It is
light only: the element is pinned light in every OS setting and paints itself, and a `data-theme`
region inside takes the theme's light or the library's dark. The docs wear it on `<html>`, which
reverses the addendum above: the chrome no longer follows the OS.

**Values.** The paper (sRGB 0.921 0.917 0.859) and ink (#111111) were given. The ruling, #cccebc, is
the darkest pixel row of the ruled lines in Moleskine's product photograph of a ruled notebook, so
the lightest the printed line can be. Raised and sunken are the paper moved by eigengrau's light
steps in OKLCH lightness at the paper's chroma and hue; muted text and the border are mixed as this
layer mixes them; the roles are the library's. Measured on its spec page: ink 15.58:1, muted 7.46:1,
the border 3.92:1, the ruling 1.32:1 (a grouping line, with no 3:1 floor).

**The trap.** `tokens.css` declares its tokens unlayered, on the root. A theme's override in a
layer lost to that on the page and held only inside regions (measured), so the override is unlayered
too.

**Open:** the name is Moleskine's trademark, acceptable while the library is private and to be
reconsidered before it is published.

## Addendum — 2026-12-23: the docs' heading face no longer differs by scheme

The docs headings are in Atkinson Hyperlegible Next, which has one cut for both schemes, so the
per-scheme mapping of the heading face is gone from `src/routes/layout.css`.
