# Hue Families

## Decision

The library's colour palette is twelve families, each holding **one OKLCH hue** from 50 to 950. The
hues are 30, 60, 90, 120, 135, 150, 165, 195, 225, 255, 300 and 345, twelve of the twenty-four steps
of a 15° grid.

- **Luminance.** Each stop has the WCAG relative luminance of the same eigengrau stop.
- **Chroma.** From 300 to 950, each stop carries as much chroma as the gamut allows. From 50 to 200,
  chroma is capped at 0.6 × (1 − L).
- **Two tiers.** The colours are solved twice, once for sRGB and once for Display P3, both to the same
  luminance. The P3 values apply under `@media (color-gamut: p3)`.
- **Roles.** Four families carry the role tokens in `semantic.css`:
  - accent 255 (blue);
  - danger 30 (red);
  - warning 60 (orange);
  - success 150 (green).

  A role is its family's 600 in light and 300 in dark, with a tinted panel at 100 and 900.

- **Names.** Families are named by angle: `ergo-hue-255-600`, `bg-ergo-hue-30-300`,
  `var(--ergo-hue-150-600)`.
- **Generated values.** The values are solved numerically by `scripts/generate-hues.js`, which reads
  eigengrau's OKLCH source. `palette-ledger.test.js` fails if `hues.css` differs from the script's
  output.

The palette's shape is derived. The hues, the count and the role hues are taste. The project owner
chose them from rendered previews over several rounds, and each round was measured. This record
keeps the measurements, because each one ruled something out.

## Rationale

**One hue per family.** A role must stay the same colour while its lightness changes with the
scheme. Danger is a dark red on a light card and a light red on a dark one. Viridis showed what goes
wrong otherwise: its hue moves with its lightness, so a viridis "accent" would be blue in light and
green in dark ([viridis-is-for-data](./2026-10-10-viridis-is-for-data.md)). Tailwind's yellow turns
almost 50° toward orange as it darkens, so that its dark stops read amber rather than olive. That is
hue drift too, and it is ruled out for the same reason.

**Eigengrau's luminance at every stop.** WCAG contrast depends on luminance alone. So every ratio
measured for eigengrau holds for every family at the same stops, and one contrast table covers the
whole palette. The role tokens follow from this:

- 600 clears 4.5:1 on all three light surfaces, and 300 on all three dark ones, including under the
  10% tint budget.
- Text on a filled role is white in light and eigengrau-950 in dark, the same for every role.
- The tinted panels (100, 900) are as light as surfaces that already exist, so body text needs no new
  check.

After rounding, the largest luminance error is 0.03%. The contract allows 0.5%.

**Chroma: maxed, then capped where it would shout.** More chroma pushes neighbouring families
further apart, so more families fit before they blur. Distinctness is measured as the gap between
the closest pair of neighbours, at whichever of 300, 500 and 600 is closest. The unit is OKLab ΔE
0.02, taken as one just-noticeable difference (JND). Measured on the equal-distinctness placements
of this exploration:

| chroma rule                    | 12 families | 16   | 24   | 60   |
| ------------------------------ | ----------- | ---- | ---- | ---- |
| 90% of sRGB, pale stops capped | 1.87        | 1.42 | 0.94 | 0.38 |
| chroma-maxed in sRGB           | 2.57        | 1.80 | 1.28 | 0.50 |
| chroma-maxed in Display P3     | 3.07        | 2.18 | 1.55 | 0.61 |

Uncapped, the pale stops became neon. Green-300 was `#44f27f`, and alert backgrounds read as coloured
panels. 50–200 are therefore capped at 0.6 × (1 − L). That is eigengrau's own tint rule, 0.1188 ×
(1 − L), five times stronger. Distinctness is measured at 300, 500 and 600, so the cap costs none of
it.

**Two tiers, solved separately.** A browser that shows a P3 colour on an sRGB screen clips it. Clipping
moves luminance, so the contrast claim would hold on one kind of screen and fail on the other. Each
tier is therefore solved to the same luminance. 105 of the 132 stops differ between tiers. In the
other 27, the cap binds in both.

**Why these twelve.** The owner asked for 24 hues at exactly 15° from 0°. Measured in P3, equal angles
are not equal distinctness: neighbour gaps ran from 0.91 to 2.81 JND. Screens show far more chroma in
greens and magentas than in blues and violets, and two pairs between blue and violet (255→270→285)
fell below one JND. Twenty-four was too many.

The criterion for halving it keeps the twelve whose closest pair of neighbours is as far apart as
possible, then the set with the most even steps, with the role hues forced in. Every subset of the
grid was scored:

| set                                  | closest (P3) | widest (P3) | closest (sRGB) |
| ------------------------------------ | ------------ | ----------- | -------------- |
| every other step from 0°             | 1.95         | 4.58        | 1.73           |
| every other step from 15°            | 1.83         | 3.94        | 1.67           |
| criterion, warning at amber 75°      | 2.22         | 4.66        | 1.69           |
| **criterion, warning at orange 60°** | **2.25**     | **3.64**    | **1.69**       |

Every other step loses two of the four role hues, whichever step it starts from. With warning at amber
75°, red (30°) to amber is the largest hole in the set, and no orange fits in it without crowding one
side. Moving warning to orange closes that hole and wins on both measures. The resulting steps are
uneven in angle on purpose: 15° among the greens, 45° from blue to purple.

**Red is pinned.** One earlier round placed the hues from whichever starting angle fitted all four
roles best. That pushed red to 34–38°. The hue of a screen's pure red is 29°, and beyond it the most
vivid red a screen can show already contains green. The result was rust (`#9e2f00`) where red was
meant. Role hues are therefore fixed first, and placement works around them.

**The JND is a yardstick, not a citation.** OKLab ΔE 0.02 is a working approximation of one
just-noticeable difference. Every comparison above uses the same yardstick, so the conclusions about
which set is better do not depend on its exact value. The absolute figures ("2.25 JND apart") do.
The contract floors (2.2 in P3, 1.6 in sRGB) sit just under the measured values, to catch a regression
rather than certify perception.

## Architecture

- **`scripts/generate-hues.js`** reads eigengrau's OKLCH values and, for each family, stop and tier,
  solves the lightness at which the chroma rule gives the target luminance. It rounds the result,
  pulls chroma back inside the gamut if rounding pushed it out, and writes `hues.css`.
  `bun run generate:hues`.
- **`hues.css`** contains three things:
  - the sRGB values in `@theme`, which give the Tailwind utilities;
  - the 132 `--ergo-hue-*` aliases on `:root`;
  - the P3 overrides of `--color-ergo-hue-*` inside `@media (color-gamut: p3)`, in `@layer base`, so
    they beat Tailwind's theme layer.
- **`semantic.css`** maps each role per scheme in the existing three blocks: `--ergo-<role>`,
  `--ergo-on-<role>` and `--ergo-<role>-surface`. All twelve role tokens are also Tailwind colours
  through `@theme inline`.
- **Contracts** (`contracts.test.js`):
  - **The hue families**, read from the built stylesheet, because no test browser can be told it has
    a P3 screen, and an sRGB canvas would clip the P3 values. The checks: twelve families on the grid,
    one hue each; eigengrau luminance in both tiers; each tier inside its gamut; the pale cap;
    neighbour floors; and that the tier in effect matches `color-gamut`. The colour maths there is
    written out independently of the generator.
  - **The role colours**, in both schemes: role on every surface, on-role on the fill, and body text
    and role text on the panel, all at 4.5:1.
  - **The existing token contracts** now include the role tokens: both dark paths agree, nesting,
    `system`, the utilities, and the tint budget.

## Consequences

- **Colour is never the only signal.** Under simulated deuteranopia and protanopia, the warm half
  collapses toward olive, and danger, warning and success become hard to tell apart. An alert needs a
  word or an icon (WCAG 1.4.1). Matching luminance makes this worse at any one stop, because hue
  becomes the only difference. It is accepted, because the alternative gives up the single contrast
  table.
- **Orange and yellow text is bronze, and dark yellows are olive.** A bright orange or yellow cannot
  reach 4.5:1 on white, and holding one hue means no drift toward orange to rescue it.
- **Three greens, and no 105° yellow or 0°/330° magenta-pink.** P3's extra room is mostly green.
  Yellow is split between 90° (gold) and 120° (lime), and the pink end is covered by 300° and 345°.
- **sRGB screens get less.** On sRGB the closest neighbours are 1.69 JND apart, against 2.25 in P3.
  Contrast is identical on both, because luminance is.
- **A hand edit to `hues.css` fails the suite.** The generator is the source.

## Alternatives Considered

**Four families, matched to eigengrau** (blue, red, amber, green). Rejected by the owner as too few.

**Sixteen and sixty families, placed by equal distinctness.** At sixteen, neighbours were 1.4 JND
apart. At sixty they were 0.33–0.46, below the threshold at which two colours side by side look
different at all: a hue dial rather than a palette.

**Equal-distinctness placement off the grid.** Twelve families reach 3.07 JND in P3 placed freely, or
2.66 with the role hues pinned. Rejected for the grid: the owner chose round angles, which make the
name the hue and let anyone predict a family. That costs a little distinctness, 2.25.

**Hue drift where one hue turns muddy** (Tailwind's approach for yellow). Rejected: a family that
changes hue as it darkens is the property that disqualified viridis.

**Leaving gamut mapping to the browser.** Rejected: clipping moves luminance.

**Named families** (red, amber, …). Rejected, because twelve uneven hues do not map one-to-one onto
colour words. The roles carry the names people need: accent, danger, warning, success.

## Addendum — 2026-10-11: info at 225

`ergo-alert` needs a fifth role, info, for a notice that is neither good nor bad news. The owner put
it in the blue-to-teal range. The two families there, besides accent's 255, are 195 (teal) and 225
(sky). Info takes 225, so the palette itself does not change.

The deciding measure is how far info sits from the colours it appears beside. Info is an alert
variant, so the colours it must not be confused with are the other variants. Measured on the sRGB
tier at the text stops (600 and 300), in JND, with red-green colour blindness simulated by the
Machado, Oliveira and Fernandes (2009) matrices at full severity:

| info at   | vs success  | vs danger    | vs warning  | vs accent   |
| --------- | ----------- | ------------ | ----------- | ----------- |
| 195, teal | 4.32 (3.96) | 10.52 (3.48) | 8.57 (5.09) | 6.37 (1.17) |
| 225, sky  | 6.45 (5.97) | 7.69 (4.31)  | 8.51 (6.23) | 2.35 (0.43) |

The figure in brackets is the worse of deuteranopia and protanopia. 225 is further from success
and, under red-green colour blindness, from every other variant. 195 wins only against accent.

**Accepted:** info sits close to accent, 2.35 JND apart, and for a reader with red-green colour
blindness the two are effectively the same blue. Accent is not an alert variant, and it marks what can
be acted on, not what a notice means, so the two do not compete for one meaning. The alert's
status word carries the meaning in any case.

The contracts did not change shape. `ROLES` in `contracts.test.js` gained `info`, which put it
through every role and token contract.
