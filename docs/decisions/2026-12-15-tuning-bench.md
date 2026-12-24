# Tuning dials

Decided 2026-12-15, last revised 2026-12-17.

## Decision

The calibration is tuned with dialkit's dials on every docs page, in the dev server only. They set the
root's rem unit, spacing step, leading and line width, and the page's trim, and can overlay the spacing
grid. Nothing saves to the library.

## Why

- **A value is judged by the pages it moves,** which a number in a token file cannot show.
- **Each dial starts from a value measured on the page,** so the tool copies no figures.
- **A published figure needs its source and its record,** so moving one into the tokens is an edit by
  hand.
- **The spacing step and the leading are separate dials,** though moving one alone takes text off the
  ruler: the tool shows that rather than hiding it.

## Rejected

- Not a public bench page, because its panel was the site's one set of controls not ErgoUI's, covered a
  phone and failed axe (its version label measured 2.04:1 against 4.5:1, dialkit 3.0.0).
- Not a Save button, because it writes a figure without its record.
- Not dials for tiers or heading ratios, which are compiled, or faces, which pages pick by class.
- Not only the Vite DevTools dock, because it runs a script only in a browser it trusts; elsewhere
  dialkit's own button remains.
- Not a repeating gradient for the grid, because WebKit dropped 33 of 70 lines at 2x, and not a box per
  line, because Chromium scrolled 1,300 of them at 253ms a frame (both measured).

## Costs

- A reader can no longer measure the angles on their own screen, which was the reason for a public
  bench.
- The dock entry joins the Svelte tools' group by an undocumented id.
