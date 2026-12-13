# Viridis Is for Data

## Decision

Viridis encodes data and does nothing else. It fills and strokes chart marks, paints heatmap cells and
shows ramps of measured values. It is never text, a surface, a control, an accent, a status colour or
a brand colour. No semantic token derives from it, now or in Stage 4.

The accent and status palettes are separate ramps that each **hold one hue** from 50 to 950. Viridis
is not one of them and does not count as part of one. The cool accent needs a family of its own.

Decided by the project owner on 2026-10-10, in answer to a roadmap line that read "at least one cool
accent (blue/teal family) — viridis partially covers this".

## Rationale

The decision was given as a principle: viridis is a data-visualisation palette, unsuitable for
branding, typography or semantics. The measurements below are why that holds structurally rather
than as a matter of taste. All of them come from the palette's own hex values, converted to OKLCH;
the ratios are WCAG contrast against the surface tokens.

**Hue and lightness are coupled.** Along the ramp, OKLCH lightness falls from 0.918 at 50 to 0.285
at 950 while hue travels **216°**, from 102° (yellow) through 190° (teal) to 318° (violet). Each
lightness comes in exactly one hue. That is what makes it a good data ramp, because value order
survives greyscale and the common colour-vision deficiencies. It also means no stop has a darker or
lighter version of itself.

**A role colour needs exactly that version.** Text on a light surface needs a dark stop and text on
a dark surface a light one. On `--ergo-surface-raised`, the stops that clear 4.5:1 are:

| Scheme | Stops clearing 4.5:1 | Hue range                  |
| ------ | -------------------- | -------------------------- |
| light  | 600–950              | 224°–318°, blue to violet  |
| dark   | 50–300               | 102°–149°, yellow to green |

No stop is in both rows. A "viridis accent" would be blue in light and green in dark: a different
colour per scheme, which is the opposite of an identity. The danger, success and warning roles are
worse off still. Each needs a specific hue held across the schemes, and viridis offers each hue at
one lightness only.

**Typography in viridis is a second data value.** A label in a viridis stop, on a viridis swatch,
reads as a value painted on top of a value. The spec page did exactly that. It chose labels from the
palette's ends "so the page stays on-brand", tinted its title and lede, and rendered a
viridis-on-viridis text contrast matrix. That is a typographic use, so the matrix measured something
nobody should do.

**State colour inside a chart competes with the encoding.** If the interface's accent were a viridis
teal, every teal data point would also read as interactive.

## Architecture

- `palette-ledger.test.js`, "Viridis is data". In the library, `viridis` may appear only in
  `viridis.css` and as the eleven `--ergo-viridis-N` aliases in `colors.css`. In the docs, a
  `viridis-N` reference may appear only under `colors/viridis/`. Both checks were tested against a
  planted violation (a viridis `--ergo-accent`, and a tinted heading on the eigengrau page) and both
  caught it.
- The viridis spec page was rebuilt as a data-ramp spec:
  - Swatch labels are neutral ink (eigengrau-950) or paper (white), whichever separates further, and
    a contract holds both properties.
  - The viridis-on-viridis matrix is replaced by each stop measured as a **mark** on the six surface
    tokens, against WCAG 1.4.11's 3:1 floor. Only 500 clears it on all six.
  - A "why it is not a role colour" section derives the two stop lists above live, from the same
    measurements.
  - The page's own chrome is eigengrau.
- With no viridis text left, the page needs no axe region exclusion; the audit covers all of it.

## Consequences

- Stage 4 must supply four hue-holding families: a cool accent, danger, success and a warm family
  for warning. Nothing there can be borrowed from viridis.
- A consumer can still write `text-viridis-700`. Tailwind generates any utility a colour supports,
  and there is no per-utility opt-out. The ledger governs this repository, the comment in
  `viridis.css` governs consumers, and the spec page now shows the use it is for.

## Alternatives Considered

**Viridis as the cool accent.** The original 2c plan. Rejected on the table above: the accent would
change hue with the scheme.

**Other perceptually uniform scientific colour maps as the source for accents.** The 2c text
suggested drawing candidates from them. Rejected for the same reason. Cividis, magma and batlow are
built like viridis, for monotonic lightness with hue as a by-product of position, and none holds a
hue.

**One viridis stop per scheme as the accent, accepting the hue change.** Rejected, because an accent
whose colour depends on the OS setting is no longer one colour. It would also have put a data hue
into the interface's state vocabulary.
