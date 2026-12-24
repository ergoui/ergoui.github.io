# Semantic tokens are declared per scheme, not resolved with `light-dark()`

Decided 2026-10-10, last revised 2026-12-23.

## Decision

Colour is consumed as role tokens: three surfaces, text, muted text, a border, and five roles
(accent, danger, warning, success, info). Each has a raw value per scheme (`--ergo-surface--light`,
`--ergo-surface--dark`), which a theme overrides. Mapping blocks in `semantic.css` and `scheme.css`
pick one for the root and for each `[data-theme]` region.

## Why

- **`light-dark()` fails per region** (measured): a custom property holding it resolves where it is
  declared, so a dark subtree under a light root stays light. The Tailwind utilities are
  `@theme inline` for the same reason.
- **The border is an even oklab mix of text and surface**, so it follows a retuned surface. Its
  worst case is 3.39:1 in light and 3.47:1 in dark (measured).
- **Muted text is 70% of the way from surface to text.** Stops do not mirror: 600 sits at 71% in
  light, 400 at 62% in dark, where it fell to 4.19:1 under the 10% tint. At 70% the worst case is
  5.01:1 dark and 5.50:1 light (measured).
- **Roles need no contrast table of their own:** each stop has eigengrau's luminance
  ([hue-families](./2026-10-11-hue-families.md)).
- **Every region paints itself**, or it shows dark tokens on light pixels.
- **`system` exists** because a pin is otherwise a one-way door.

## Rejected

- Not one border stop per scheme, because 400 fails (2.38:1) and 500 is far too heavy (5.08:1).
- Not a border from `currentColor`, because a mid-tone text colour fails at any percentage.
- Not dark as an inversion, because raised would fall below the page, and in dark lightness is the
  only elevation cue.
- Not a lighter dark page-to-card step to rescue muted text, because its position was the fault.
- Not `Canvas` for a dialog, because in dark it is the engine's colour: 1.02:1 against the dimmed
  page in Chromium (measured).
- Not one-letter scheme names (`--ergo-l-*`), because theme authors read them.

## Costs

- The dark mapping is written once per trigger; a contract holds the copies equal.
- A theme preset (moleskine) repeats the light mapping and both mixes, or a region would carry
  eigengrau, and must be imported after the library.
- **Open:** "Moleskine" is a trademark, to be reconsidered for a published library.
