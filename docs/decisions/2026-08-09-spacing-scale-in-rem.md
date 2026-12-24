# The spacing scale is rem, and bridges to Tailwind's `--spacing`

Decided 2026-08-09, last revised 2026-12-23.

## Decision

All spacing and radius is in rem, never em, in steps of Tailwind's `--spacing` (0.25rem). A distance
that means a line or half a line is written from `--ergo-line`, not as a spacing step.

## Why

- **rem carries the calibration** (see [root-font-scaling](./2026-02-22-root-font-scaling.md)). An em
  follows the nearest font-size, so one token would subtend a different angle in a heading than in a
  caption.
- **It is one grid with the type scale:** Tailwind's step is exactly 3u, and 1rem is 12u.
- **Sharing Tailwind's variable makes `gap-4` and ErgoUI's gaps agree by construction.** The fallback
  keeps the tokens working without Tailwind.
- **A line is not a step.** The two are equal only while the leading is three x-heights; written from
  the line, margins follow a change of leading (measured at four, in Chromium and WebKit).
- **A test reads the source**, because an em and a rem render alike wherever the local font-size is
  1rem. That is how 115 raw em literals once accumulated unnoticed.

## Rejected

- Not rem for layout and em for padding inside controls. It keeps a control's proportions, but puts
  most of the spacing outside the calibration.
- Not a step of 1u, because it would match no Tailwind utility, and 0.25rem is already 3u.
- Not the four glyph-relative tokens on the grid (underline offset, rule thickness, sub and sup
  offsets), because they belong to their text: 0.15em is where an underline clears the descenders, and
  0.125em is not.

## Costs

- A control with larger text gets no more padding.
- A page that changes `--spacing` on the root changes ErgoUI's spacing too, and one that changes it
  lower down does not.
