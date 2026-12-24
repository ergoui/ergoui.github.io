# Viridis Is for Data

Decided 2026-10-10.

## Decision

Viridis encodes data and does nothing else: chart marks, heatmap cells, ramps of values. It
is never text, a surface, a control, an accent, a status or a brand colour, and no token derives from
it. Role colours come from ramps that hold one hue ([hue-families](./2026-10-11-hue-families.md)).

## Why

**Its hue moves with its lightness.** From 50 to 950, OKLCH lightness falls from 0.918 to 0.285 while
hue travels 216°, yellow through teal to violet (computed from the palette's hex values). That keeps
value order in greyscale and under common colour blindness, and it means no stop has a darker or
lighter version of itself.

**A role colour needs that version.** The stops that clear 4.5:1 on the raised surface (computed)
share nothing between schemes:

| Scheme | Stops   | Hue                        |
| ------ | ------- | -------------------------- |
| light  | 600–950 | 224°–318°, blue to violet  |
| dark   | 50–300  | 102°–149°, yellow to green |

**It competes with the encoding.** A viridis label on a viridis swatch reads as a second value, and a
teal accent would make every teal data point look interactive.

## Rejected

- Not viridis as the cool accent, because it would be blue in light and green in dark.
- Not one stop per scheme, accepting that change, because an accent that depends on the OS setting is
  not one colour.
- Not cividis, magma or batlow for accents, because they are built the same way and hold no hue.

## Costs

- As a mark, only stop 500 clears WCAG 1.4.11's 3:1 on all six surface values, three per scheme
  (measured).
- A consumer can still write `text-viridis-700`: Tailwind has no opt-out per utility, so the palette
  ledger governs this repository only.
