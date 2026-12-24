# Decision records

A record holds one decision that is **not obvious** from the code: what was decided, the evidence, what
was rejected, and what it costs. It exists so that nobody reverses a decision without seeing it was
one, or keeps an accident because it looks deliberate.

## When to write one

Write a record when any of these is true:

- a reader would reasonably think the code is wrong;
- the decision constrains later work;
- a plausible alternative was rejected for a reason the result does not show;
- a published claim rests on reasoning, not a citation: say so, and say what would falsify it;
- a limitation is accepted rather than fixed.

Reasoning worth explaining at length in CLAUDE.md is worth a record. Do not write one for a plain bug
fix, a rename, or anything a comment at the site explains in full.

## Format

- **File:** `YYYY-MM-DD-kebab-case-title.md`, dated when the decision was made.
- **Opening:** `# Title`, then `Decided YYYY-MM-DD, last revised YYYY-MM-DD.`, without the second half
  if it was never revised.
- **Sections:** Decision, Why, Rejected, Costs. Drop any that would be empty.
- **Length:** 300 words at most, 400 for a record that spans the library's structure.
- **Figures** keep their source: a citation, "measured" or "computed".

**A revision rewrites the record to the current decision.** What was withdrawn stays as one line under
Rejected, "not X, because Y". Git keeps the older text. Never write a second record for the same
decision.

## Records

| Date       | Record                                                                                   | Subject                                                           |
| ---------- | ---------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| 2026-02-21 | [typography-scale-design](./2026-02-21-typography-scale-design.md)                       | A type scale anchored on the x-height                             |
| 2026-02-22 | [breakpoint-system](./2026-02-22-breakpoint-system.md)                                   | Device tiers that stand in for viewing distance                   |
| 2026-02-22 | [root-font-scaling](./2026-02-22-root-font-scaling.md)                                   | One rem is a visual angle, set on the root                        |
| 2026-02-22 | [orientation-detection](./2026-02-22-orientation-detection.md)                           | The Screen Orientation API, with a Safari fallback that polls     |
| 2026-02-22 | [focus-ring-box-shadow](./2026-02-22-focus-ring-box-shadow.md)                           | The focus ring is a box-shadow, paired with a transparent outline |
| 2026-08-09 | [contract-tests-over-snapshots](./2026-08-09-contract-tests-over-snapshots.md)           | Claims asserted as computed values; snapshots are a local tool    |
| 2026-08-09 | [color-scheme-light](./2026-08-09-color-scheme-light.md)                                 | Declaring the page's colour scheme, and what depends on it        |
| 2026-08-09 | [eigengrau-lightness-distribution](./2026-08-09-eigengrau-lightness-distribution.md)     | The neutral ramp's lightness is uneven on purpose                 |
| 2026-08-09 | [element-coverage-ledger](./2026-08-09-element-coverage-ledger.md)                       | Every element is styled or opted out with a reason                |
| 2026-08-09 | [aria-roles-from-behaviour](./2026-08-09-aria-roles-from-behaviour.md)                   | Roles are added by the code that implements them                  |
| 2026-08-09 | [navigation-underline-inversion](./2026-08-09-navigation-underline-inversion.md)         | Navigation links drop the underline at rest                       |
| 2026-08-09 | [spacing-scale-in-rem](./2026-08-09-spacing-scale-in-rem.md)                             | Spacing in rem only, on Tailwind's step                           |
| 2026-08-10 | [element-defaults-on-the-type-scale](./2026-08-10-element-defaults-on-the-type-scale.md) | Element defaults take their sizes from the type scale             |
| 2026-08-10 | [leading-in-rem](./2026-08-10-leading-in-rem.md)                                         | Leading is a length in rem, on the grid                           |
| 2026-10-10 | [rendered-vertical-rhythm](./2026-10-10-rendered-vertical-rhythm.md)                     | Boxes are whole lines, and baselines sit on the ruler             |
| 2026-10-10 | [semantic-token-layer](./2026-10-10-semantic-token-layer.md)                             | Colour tokens by role, declared per scheme                        |
| 2026-10-10 | [viridis-is-for-data](./2026-10-10-viridis-is-for-data.md)                               | Viridis encodes data and nothing else                             |
| 2026-10-11 | [hue-families](./2026-10-11-hue-families.md)                                             | Twelve hue families at eigengrau's luminance                      |
| 2026-10-11 | [ergo-drawer](./2026-10-11-ergo-drawer.md)                                               | A modal dialog against an edge of the screen                      |
| 2026-10-11 | [ergo-dropdown](./2026-10-11-ergo-dropdown.md)                                           | A disclosure by default, a menu only on request                   |
| 2026-10-11 | [ergo-tooltip](./2026-10-11-ergo-tooltip.md)                                             | A native hint popover, with a script fallback                     |
| 2026-10-12 | [ergo-divider](./2026-10-12-ergo-divider.md)                                             | A label between two rules, with no separator role                 |
| 2026-10-12 | [ergo-badge](./2026-10-12-ergo-badge.md)                                                 | One badge size, relative to its text                              |
| 2026-10-12 | [ergo-card](./2026-10-12-ergo-card.md)                                                   | A box that spaces what is in it                                   |
| 2026-10-12 | [granular-opt-in-and-opt-out](./2026-10-12-granular-opt-in-and-opt-out.md)               | Imports style nothing until a class asks; how to stop them        |
| 2026-12-14 | [core-more-extra](./2026-12-14-core-more-extra.md)                                       | Three layers by purpose, each leaning on those below              |
| 2026-12-15 | [tuning-bench](./2026-12-15-tuning-bench.md)                                             | Tuning dials in the dev server only                               |
