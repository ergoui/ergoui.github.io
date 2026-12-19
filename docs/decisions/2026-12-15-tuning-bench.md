# Tuning bench

## Decision

`/docs/extra/tuning-bench` is a bench for tuning the calibration, the grid and the type, on the
public site and in the dev server. Dials from dialkit (a dev dependency, so not in the package) set
on the root the rem unit (`--ergo-responsive-rem-unit`), Tailwind's spacing step, the leading in
x-heights and the line width, and on a specimen the body face and the trim. The page measures the
root, the body x-height and the line width, and computes the angles they subtend from two inputs
only the reader has: the viewing distance, and CSS px per cm, set by matching a bar to an ID-1 bank
card (85.60mm, ISO/IEC 7810). In the dev server, Save writes a tuned value into the page's own dial
config, never into the library; a built page has only Copy (measured).

## Rationale

A calibration value is judged by the whole page moving with it, which a number in `tokens.css`
cannot show, and on the public site a reader can move the dials and read the angles on their own
screen. Moving a value into the library changes a published figure, which needs its source and its
record, so no tool writes there.

## Consequences

- **The one page whose controls are another kit's,** on a site otherwise built from ErgoUI alone
  (`productionEnabled` on dialkit's root, which hides its panel in a production build by default).
  ErgoUI's claims do not hold for the panel, so axe leaves it out: its version label, white on
  `#b5b5b6` at 10px, measured 2.04:1 against WCAG's 4.5:1 (axe, dialkit 3.0.0).
- On a phone (390px wide) the panel opens over most of the page until it is closed.
- The tier breakpoints and the heading ratios are compiled, so they are not dials.
- The spacing step and the leading are tied (a ruler line is twelve steps, a body line three
  x-heights), so moving one alone takes the text off the ruler. The bench shows it rather than
  coupling them.
- The viewer's dials start at a 13–14" laptop's typical distance, 54cm (the middle of the 52–56cm
  in root-font-scaling), and CSS's nominal 96px an inch, 37.8px per cm: a guess at any real screen
  until the card sets it.

## Alternatives Considered

- **The dev server only:** the readout needs the dials, so a reader of the public site would get
  the specimen and no measurement.
- **Save into `tokens.css`:** dialkit writes only to the config it was given, and a figure moved
  without its record is what the Hard Rules forbid.

## Addendum (2026-12-17) — the dials are a devtool; the bench is gone

The dials are a devtool in the dev server, on every page (`src/devtools/dials/`, mounted by the root
layout), and `/docs/extra/tuning-bench` is gone. They set the same four root values and the page's
trim (a class on `<html>`), and read out the root.

- **On every page, because a value is judged by the pages it moves,** not by one bench. Not on the
  public site: the panel was the site's one set of controls not ErgoUI's, failing axe and covering a
  phone, for readers who do not tune the library. The cost: a reader can no longer measure the
  angles on their own screen, the reason the bench was public.
- **Each dial starts at the page's own value, measured on a probe,** so the tool holds no copy of the
  library's figures, and an untouched value is never written to the root.
- **No Save** (dialkit's Vite plugin is gone): it wrote into the declaring config, and these defaults
  are measured, not literals. Tuned values persist in localStorage instead, and Copy remains; moving
  a value into the tokens is still an edit with its record.
- **No viewer dials,** and with them go the angle readouts and the card: the x-height and line width
  are no longer read as angles at a distance. The calibration's angles are computed in
  root-font-scaling.
- **No face dial:** the page picks its faces with its own classes, so a page-wide face has nothing
  general to set. The contracts measure the scale in several faces.
- **Outside `src/lib` and behind `import.meta.env.DEV`,** so the package never holds it and the build
  drops the import: `e2e/devtools.test.js` reads the build for dialkit (it fails when the import is
  unconditional, measured).
- **In the Vite DevTools dock,** as an on/off entry with dialkit's own glyph: a plugin in
  `src/devtools/dials/` registers it, and its client script takes over the panel the root layout
  mounted, hiding dialkit's button; closing the panel turns the entry off. The layout keeps the mount
  because the dock runs a script only in a browser it trusts (`clientAuth`, a one-time code from the
  dev server), so an untrusted one, such as Playwright's, keeps dialkit's button. The entry sits in
  the Svelte tools' group (`groupId: 'svelte'`, their id, not a documented one), not on the bar by
  itself; without them the id resolves to nothing and it stands alone. The dock shows no Rolldown,
  Vite or Vitest panels (`builtinDevTools.integrations: false`), which the docs do not use.
- **Kept here, to be offered to dialkit's own Vite plugin (`dialkit/vite`),** where every dialkit
  user would get the dock entry, for panels from any of its adapters. Not a package of ErgoUI's:
  the docs are its one consumer, and `@vitejs/devtools` is not yet 1.0. Unchecked before offering
  it: whether a script the dock loads by its own URL shares dialkit's store with the app's
  pre-bundled copy; here both import the same source file.
- The axe exclusion for the panel went with the page.
- **A grid overlay,** off until chosen, draws the spacing grid over the page in thin blue: body lines,
  divided into 0 to 16 ticks, so text the leading takes off the grid shows against it. A count that
  divides 12 puts every tick on a spacing step; 3 ticks a line are the x-heights.
  The docs' ruled lines stay: they are the page's design; the overlay is the tool. One box a body
  line, placed from the top on its own, with its finer lines as background layers: not a repeating
  gradient, because WebKit dropped a hairline's repeats at a fractional period (33 of 70 lines at
  2x), and not a box a line, because Chromium scrolled 1,300 of them at 253ms a frame (both
  measured). Each line's top edge is on its grid position, within the 0.5px of pixel rounding.
