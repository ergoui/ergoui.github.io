# Typography Scale Design

## Decision

Replace the 1.2x minor third type scale with a linear scale derived from Critical Print Size (CPS).

## Rationale

An ergonomic UI library should derive its type scale from vision research, not musical intervals. CPS is the smallest print size at which reading speed reaches its maximum — a well-established threshold in reading ergonomics.

At CPS, Latin small caps (approximately x-height) are 5 "units" high. This gives us a natural unit: 1/5th of CPS x-height = 1/12 rem.

## Scale

Each step adds 1 unit (1/12 rem). Base sits at CPS.

| Name | Units | x-height target | Notes                            |
| ---- | ----- | --------------- | -------------------------------- |
| xs   | 3u    | 3/12 rem        | Below CPS. UI labels, captions.  |
| sm   | 4u    | 4/12 rem        | Below CPS. Compact UI text.      |
| base | 5u    | 5/12 rem        | CPS. Minimum full reading speed. |
| lg   | 6u    | 6/12 rem        | Above CPS.                       |
| xl   | 7u    | 7/12 rem        | Above CPS.                       |
| 2xl  | 8u    | 8/12 rem        | Above CPS.                       |
| 3xl  | 9u    | 9/12 rem        | Above CPS.                       |
| 4xl  | 10u   | 10/12 rem       | Above CPS.                       |

xs and sm are below CPS — functional for short UI text but not sustained reading. Everything from base up is at or above full reading speed.

## Architecture

Multi-font functional utilities (existing `typography.css` approach):

- `ergo-font-*` — Sets font-family, scopes font metrics
- `ergo-text-*` — Font sizes with optional line-height modifier
- `ergo-text-*` — Font sizes with x-height targeting
- Users configure font metrics via `@theme inline` variables

## Changes

1. **`typography.css`** — Replace `@theme inline` x-height targets with CPS-derived values. Update header comment.
2. **`tokens.css`** — Remove entire old typography section (font-family, metrics, text scale, leading, tracking, weights).
3. **`typography.css`** — Fix descent sign in comment to positive convention (matching `layout.css`).
4. **`CLAUDE.md`** — Update typography section to reflect CPS-based scale.
5. **Test page + E2E** — Update snapshots for new sizes.

---

## 2026-08-09: Corrected the font-size denominator, re-anchored base to 6u

Two defects, found by measuring rendered x-height in a browser rather than reading the CSS.

### The denominator was wrong

The formula shipped as:

```
font-size = x-height-target × (ascent + |descent|) / xHeight
```

x-height is expressed in font units relative to the **em square**, so the denominator must be
`head.unitsPerEm`. `ascent + |descent|` is the glyph content span, which is a different quantity and
is not a fixed multiple of the em:

| Font            | (ascent + \|descent\|) / upm | rendered x-height error |
| --------------- | ---------------------------- | ----------------------- |
| Times New Roman | 1.107                        | +11%                    |
| Arial           | 1.117                        | +12%                    |
| system-ui       | 1.157                        | +16%                    |
| Roboto          | 1.172                        | +17%                    |
| EB Garamond     | 1.305                        | +31%                    |
| Inter           | 1.478                        | +48%                    |

Because the factor varies per font, this did not merely inflate the scale — it destroyed the
cross-font x-height matching the scale exists to provide. Measured at `ergo-text-base`, mobile:
Roboto 7.81px, EB Garamond 8.70px, Inter 9.86px, a 26% spread across fonts nominally set to the same
step. After the fix all three render 8.00px.

**Resolution:** added `--ergo-font-upm-*` to the metric token set and divide by it. The ascent and
descent tokens are retained and still emitted as `--ergo-font-height`, because the leading formula in
[the gap-based leading formula](./2026-08-10-leading-in-rem.md), since withdrawn, legitimately needs the
glyph span. That ADR's worked font-size examples (Roboto 14.79px, Inter 18.06px, EB Garamond
21.75px) were computed with the defective formula and are superseded.

### base was anchored to a floor

With the denominator corrected, `base` at 5u would render Roboto body text at 12.6px on mobile.
Investigating whether that was too small produced a more useful finding: it was correct, and that was
the problem.

Measuring rem against real device geometry (physical display width ÷ CSS pixel width, at the tier
viewing distances in `root-rem.css`) gives ~0.55°/rem, consistent across tiers — mobile 0.509,
tablet 0.550, laptop 0.542, desktop 0.624. Against that:

| x-height reference              | degrees |
| ------------------------------- | ------- |
| CPS (Legge & Bigelow)           | 0.200°  |
| `base` at 5u                    | 0.212°  |
| 10pt Times book print @40cm     | 0.226°  |
| 16px system-ui on a phone @30cm | 0.268°  |
| `base` at 6u                    | 0.255°  |

`base = CPS` was literally true. But CPS is the smallest size at which reading speed is still
maximal — a floor, with no margin above it. Body text belongs above it.

**Resolution:** shifted every step up one unit, `base` from 5u to 6u. This improves the semantics
rather than just the numbers: `sm` (5u) now lands exactly on CPS and reads as "the smallest size
still fluent for sustained reading", and `xs` (4u) is explicitly below it for UI labels.

The two corrections very nearly cancel for Roboto — body text goes 14.8px to 15.1px — so the visual
result was approximately right all along, arrived at by two compensating errors. Inter (18.1px to
14.7px) and EB Garamond (21.8px to 20.0px) move more, which is the cross-font matching being
restored.

### Note on the angular constant

`root-rem.css` and `devices.css` both document `1° ≈ 2.4rem`. The measurement above gives 1.81rem/°,
so the documented figure is ~33% high, and the derived claims that rest on it (notably
`--ergo-line-width: 40rem` as 16.7°, actually ~21.4° at laptop) are wrong with it. The tier-to-tier
consistency of °/rem does validate the root-rem scaling thesis itself. Reconciling the constant and
revisiting the line width are tracked in ROADMAP Phase 0 Stage 7.

### Changes

1. **`typography.css`** — scale shifted to 4u–11u; `--ergo-font-family-*` and `--ergo-font-upm-*`
   added; font-size divides by upm; `:root` metric fallbacks added.
2. **`layout.css`** — family and upm tokens for Roboto, Inter, EB Garamond.
3. **`CLAUDE.md`, `README.md`** — scale table, formula, and six-token consumer contract.
4. **`e2e/contracts.test.js`** — asserts rendered x-height per font per step.

---

## Addendum (2026-12-03) — the scale steps in octaves

The scale was linear: +1u per step, 4u to 12u. A linear scale's neighbours grow closer as it rises,
so the top steps were nearly indistinguishable (11u → 12u is 1.09×) while the bottom jumped (4u → 5u
is 1.25×). It now steps by 1u up to 8u and by 2u above it: **4, 5, 6, 7, 8, 10, 12, 14, 16u** for
`xs` … `5xl`. Every doubling holds four steps, so the ratios repeat (1.25, 1.20, 1.17, 1.14).

A modular scale (×1.2 per step) was the rejected alternative. It is even everywhere, but its steps
are off the u grid, so leading would have had to be rounded onto the 0.25rem grid with `round()`,
retiring the identity that leading in grid steps equals size in u. The octave scale keeps every step
a whole number of u, so `--ergo-leading-x-heights: 3` still lands each step's leading on the grid.

Headings keep their sizes (12u / 10u / 8u / 7u / 6u / 6u, by ratio); only the names under them move:
`h1` is now `3xl`, `h2` `2xl`. `ergo-text-2xl` and up render larger than before (`5xl` was 12u and is
16u).

At the 2026-12-03 calibration rem is ~0.5° at ordinary distances, so 1u is ~0.04° and `base` (6u,
the calibrated x-height) is 0.23–0.29° across the tiers' devices. `sm` is 0.19–0.24°, on CPS
(0.200°), and `xs` 0.15–0.19°, below it: the anchoring this record began with, `sm` on CPS and `base`
one step above, still describes the scale. A draft of the same day had every step clear CPS, at
viewing distances that had lost the device-pixel factor. See the 2026-12-03 addendum on
[root-font-scaling](./2026-02-22-root-font-scaling.md).

---

## Addendum (2026-12-04) — every step clears CPS; the anchor is the HFES band

The calibration now asserts the x-height of `base` at 0.413–0.437° (25.5′), inside the 22–30′ the
BSR/HFES 100-2026 draft gives body text (see the 2026-12-04 addendum on
[root-font-scaling](./2026-02-22-root-font-scaling.md)). At that calibration the steps are `xs`
0.28°, `sm` 0.35°, `base` 0.42°, `lg` 0.50°, up to `5xl` at 1.13°. Every step clears CPS (0.200°):
`xs` by 1.4×, `base` by 2.1×. So "`sm` on CPS, `base` one step above" no longer describes the scale.
CPS stays what this record says it is, a floor for normal sight; the margin above it is the reserve
for readers outside that group. `xs` sits just over the draft's 16′ minimum and `sm` just under its
22′ for comfort, which is where labels and secondary text belong. The scale's units and ratios are
unchanged: only the angle each step names moved.

## Addendum (2026-12-05) — the browser sizes each face; no metrics are configured

**What changed.** `ergo-text-*` no longer computes a font-size from metrics. It declares

```css
font-size: calc(2 * --value(--ergo-text- *));
font-size-adjust: 0.5;
```

and the browser draws the face in use at whatever size gives it an x-height of half that font-size:
the step. The formula `x-height target × unitsPerEm / xHeight`, the six per-face metric tokens
(`--ergo-font-x-height-*`, `-upm-*`, `-cap-height-*`, `-ascent-*`, `-descent-*`), the San Francisco
fallbacks on `:root` and `--ergo-font-height` are removed. `ergo-font-*` sets a family and nothing
else; a face needs one line of theme.

**Why 0.5.** It is the calibration's own identity: rem is two x-heights, so an adjust of one half makes
every em two x-heights too. Body's font-size is exactly 1rem, and `1em` at body is 1rem. The computed
font-size and `em` are that nominal size; the drawn size differs per face, and `ex` is about the
x-height.

**Measured 2026-12-05**, Chromium and WebKit (agreeing within 0.01px), a 32px font-size, the x's ink
read by canvas at the drawn size:

| Face            | Drawn at | x-height with the adjust | x-height without |
| --------------- | -------- | ------------------------ | ---------------- |
| system-ui (SF)  | 31.47px  | 15.98px                  | 16.25px (+1.6%)  |
| B612            | 28.65px  | 16.00px                  | 17.87px (+11.7%) |
| B612 Mono       | 28.58px  | 16.00px                  | 17.92px (+12.0%) |
| Georgia         | 33.27px  | 16.02px                  | 15.41px (−3.7%)  |
| Times New Roman | 35.75px  | 15.99px                  | 14.31px (−10.6%) |

The browsers size from the x they draw, not from `OS/2.sxHeight`. B612's file gives 1100 of 2000;
its x rises to 1117 (read with fontTools), and the browser puts the x on the step where the metrics
put it 1.5% over.

**What it fixes, beyond deleting configuration:**

- a face set without a step keeps the step, because the adjust inherits (B612 under the fallback was
  +8.3%);
- code, headings and anything else in another face sit at the x-height of the text around them, with
  no metrics of their own (the docs headings had carried a computed `font-size-adjust` for Signika);
- a face that fails to load, or the system face on an OS whose metrics were never read, is sized from
  what the browser actually draws.

**What it costs.**

- **Support:** Baseline 2024 (Chrome 127). Without it each face is drawn at its nominal size, off the
  step by its own proportions (the last column above). Layout and leading are rem and do not move.
- **A canvas ignores the adjust.** Every test that measured ink at the computed font-size now measures
  at the drawn size, read from layout (`installUsedFontSize` in `e2e/fixtures.js`).
- **`font` shorthands reset it.** Any `font:` declaration other than `font: inherit` sets the adjust
  back to `none`; the type-scale ledger tracks `font-size-adjust` and allows only the scale's `0.5`
  and the boundary's `none`.

**Rejected: keep the metric tables and set the adjust from them**
(`font-size-adjust: calc(x-height / upm)`). It keeps everything this addendum deletes in order to
tell the browser a number it measures better itself, and it repeats the sxHeight error for any face
whose x overshoots.

## Addendum (2026-12-05, later) — the steps name smaller angles

The calibration moved from 0.425° to 0.380° for `base` (see the 2026-12-05 addendum on
[root-font-scaling](./2026-02-22-root-font-scaling.md)). The scale's units and ratios are unchanged;
the angles each step names are now `xs` 0.25°, `sm` 0.32°, `base` 0.38°, `lg` 0.44°, `xl` 0.51°, up
to `5xl` at 1.01°. Every step still clears CPS (`xs` by 1.27×, `base` by 1.9×), but `xs` is now under
the draft's 16′ minimum (15.2′), where the 2026-12-04 addendum had it just over.

## Addendum (2026-12-05, later still) — the u numbers doubled, the sizes did not

rem became one x-height (see the same day's last addendum on
[root-font-scaling](./2026-02-22-root-font-scaling.md)). `u` stays 1/12 rem, so it is half the length
it was, and every step is twice as many of them:

- **The steps:** `xs` 8u, `sm` 10u, `base` 12u, `lg` 14u, `xl` 16u, `2xl` 20u, `3xl` 24u, `4xl` 28u,
  `5xl` 32u. The octave runs 2u per step to 16u, 4u above.
- **The targets:** `--ergo-text-base` is 1rem; its font-size is 2rem, and the adjust draws the
  x-height at half of it.
- **The heading ratios** are written over 12: `calc(24 / 12 * 1em)` for `h1`. The type-scale ledger
  accepts `calc(N / 12 * 1em)` and nothing over 6.

Every angle in the previous addendum stands, and so does every rendered size.

Three identities survive the renumbering:

- leading is three targets;
- a 0.25rem grid step is 3u;
- leading in grid steps equals size in u, so the base step leads 12 steps, 3rem.

## Addendum (2026-12-23) — faces are Tailwind's `--font-*`

`--ergo-font-family-*` and `ergo-font-*` are gone. They carried each face's metrics until
`font-size-adjust` had the browser measure the face; after that they set `font-family` and nothing else,
which Tailwind's `--font-*` and `font-*` do. A page renames its tokens and classes.
