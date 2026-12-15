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
