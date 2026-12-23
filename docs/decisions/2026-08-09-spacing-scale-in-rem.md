# The spacing scale is rem, and bridges to Tailwind's `--spacing`

## Decision

All spacing and radius in the library comes from `--ergo-space-*` and
`--ergo-radius-*`, defined in `tokens.css` as `calc(var(--spacing, 0.25rem) * n)`.

**No em in any scale.** Not for gaps, not for padding, not for radius.

## Rationale

There was no spacing scale. `tokens.css` defined touch targets, borders, durations, the focus ring,
line width and z-index — and nothing for space. In its place were **115 raw `em` literals** across
the library, plus 19 raw radius literals.

The literals were not random. They formed an eighth-em scale (`0.125` through `2`, every value a
multiple of ⅛) that nobody had declared. A scale that emerges instead of being designed is worse
than either option: it looks deliberate enough that nobody questions it, and nothing enforces it. The
proof it was accidental is `0.15em`, used four times for `text-underline-offset`, fitting nothing.

### Why the unit is the whole argument

`breakpoints/root-rem.css` scales the root font-size per device tier — 16px mobile through 32px at
4K — so that **rem approximates a constant visual angle** (~0.55°/rem, measured). Every ergonomic
claim this library makes rests on that: `--ergo-touch-min`, `--ergo-line-width`, the entire type
scale.

An em-based spacing scale opts out of it. An em resolves against the nearest `font-size`, so the same
token renders a different visual angle inside a heading than inside a caption, and the tier
calibration reaches it only by accident. The largest category of value in the library was the one
category not governed by the library's own thesis.

That is the decisive argument, and it is not the one this work started from. The first attempt split
the scale in two — rem for layout gaps, em for control-internal padding — on the reasoning that
padding inside a button should scale with the button's text. That reasoning is locally sound and
globally wrong: it optimises one control's proportions at the cost of the angular calibration that
justifies the rest of the library. **Rejected in favour of rem throughout.**

### The three grids turn out to be one grid

`typography.css` defines `1u = 1/12 rem`. Tailwind 4's spacing quantum is `0.25rem`. That is
**exactly 3u**, and `1rem` is `12u`, so every integer step on the spacing scale is three x-height
units.

This was discovered, not arranged, and it is what made a single rem scale possible: the type scale,
the responsive-rem tiers and Tailwind's spacing utilities are the same grid at different multiples.

### Bridging to Tailwind

Every Tailwind spacing utility is `calc(var(--spacing) * n)`. Deriving from the same variable means
`gap-4` and `ergo-lt-stack` agree **by construction** rather than by coincidence, and a consumer who
retunes `--spacing` retunes ErgoUI with it.

The `0.25rem` fallback keeps the library standalone — `@import 'ergoui'` requires nothing from
Tailwind. A contract exercises the fallback in a document with none of the library's CSS, because a
fallback nothing tests is a fallback that rots.

## Architecture

### Heading margins had to become explicit

This is the one place the conversion was **not** value-preserving, and it would have passed silently.

All six heading levels shared `margin-top: 1.5em; margin-bottom: 0.5em`. Because each level sets its
own `font-size`, the em did the differentiating invisibly: `h1` at `2em` resolved that single
declaration to 48px while `h5` at `1em` resolved it to 24px. One rule, six results.

Converting to rem removes the mechanism. Left alone, every heading would have taken the same 24px and
the visual hierarchy would have flattened — a real design regression arriving as a pure refactor.

`h1`–`h3` now declare their own margins. Stating it is better than the old arrangement regardless:
the hierarchy could not be read off the source, and changing a heading's size silently changed the
space around it.

### What stays in em, and why

Four tokens are glyph-relative rather than box-relative, and remain em:

| Token                     | Why                                                  |
| ------------------------- | ---------------------------------------------------- |
| `--ergo-underline-offset` | must clear the descenders of the text it sits under  |
| `--ergo-rule-thickness`   | a strike must stay visible across the type scale     |
| `--ergo-sup-offset`       | superscript position is defined against its own text |
| `--ergo-sub-offset`       | subscript position is defined against its own text   |

These are single values, not scales. The rule above is about scales. `spacing-scale.test.js` names
them explicitly so the exemption is a list of four, not a loophole.

`font-size` itself is untouched — relative type sizing (`h1 { font-size: 2em }`) is a separate
question with a separate answer, and folding it in would have asserted something this work has not
thought about.

### The ledger reads the source, because that is where the mistake is

A bypassed scale renders perfectly. `padding: 0.75em` and `padding: var(--ergo-space-3)` are the same
pixels wherever the local font-size is 1rem — no computed-value contract and no snapshot can tell
them apart at the place it matters. The difference surfaces later, in a heading or at another tier,
by which point the literal has been copied into six more rules.

That is how 115 literals accumulated under a suite of 416 passing tests. `spacing-scale.test.js` is
therefore a **source** test, in the same spirit as `element-coverage.test.js`, with the same
guard-the-guard assertion: if the walk breaks or the property pattern stops matching, both checks
would pass by finding nothing.

## Consequences

- **Padding inside a control no longer scales with that control's font-size.** A large button gets
  the same padding as a small one. This is the accepted cost of the angular argument, and it is the
  reverse of the trade the first attempt made. If a component genuinely needs proportional internal
  padding, that is a case for a per-component token, not for reintroducing em.
- **Spacing now moves with the device tier**, which it previously did only where the local font-size
  happened to be 1rem.
- **A consumer who sets `--spacing` changes ErgoUI's spacing.** Documented, and desirable, but it is
  a new coupling that did not exist before.
- **The heading margin values are a design judgement**, not a derivation. They track what the em
  rendered at the top of the scale and flatten toward the bottom, where `h4`–`h6` had nearly
  converged anyway.

## Alternatives Considered

- **Two scales, rem for layout and em for internal padding.** The first attempt, and the more
  conventional answer — it is roughly what the CSS already did (layouts 31 rem to 3 em, components 23
  em to 13 rem). Rejected: it keeps the majority of spacing outside the responsive-rem calibration,
  which is the specific defect being fixed. Recorded here because the split is genuinely defensible
  on component-proportion grounds and will be proposed again.
- **A quantum of `1/12 rem` (1u) instead of `0.25rem`.** Ties spacing to the type scale's own unit
  with no Tailwind dependency. Rejected: it makes every ErgoUI gap incommensurable with every
  Tailwind utility a consumer writes, converting an accidental mismatch into a systematic one — and
  `0.25rem` is already exactly 3u, so nothing is lost by adopting it.
- **Keep the literals, document the eighth-em convention.** Cheapest, and it fixes nothing: an
  undeclared convention is exactly what produced `0.15em` and the 19 unexamined radius values.
- **Snap the glyph-relative values onto the grid too.** Would make the rule absolute with no
  exceptions to remember. Rejected: `0.15em` is where an underline clears a descender without
  detaching from the word, and it is not `0.125em`. Tidiness at the cost of the thing the value is
  tuned for.

## Addendum (2026-12-03) — the roots this record quotes are retuned

"16px mobile through 32px at 4K" and "~0.55°/rem" above are the calibration as it was. Since
2026-12-03 the roots are 16 / 18 / 20 / 22 / 24px (rem is two x-heights), set in
`page/calibration.css`, which `breakpoints/root-rem.css` became on 2026-10-12. The angle one rem
subtends, and the distances it is stated at, are recorded in the 2026-12-03 addendum on
[root-font-scaling](./2026-02-22-root-font-scaling.md) and not repeated here.

Nothing in this record depends on the figure. Its argument is that spacing must be in the unit the
calibration scales, whatever angle that unit lands at; at the retuned roots every `--ergo-space-*`
token still moves with the tier, and the ledger still holds every length to it.

## Addendum (2026-12-05) — the same tokens, twice the index

rem became one x-height (see the 2026-12-05 addenda on
[root-font-scaling](./2026-02-22-root-font-scaling.md)), and the root halved.

- **Definitions:** `--ergo-space-N` is still `calc(var(--spacing, 0.25rem) * N)`.
- **Uses:** every use moved to twice its index to keep its pixels. A card's padding is
  `--ergo-space-4`, where it was `--ergo-space-2`; a paragraph's margin is `--ergo-space-8`, where it
  was `--ergo-space-4`.
- **The scale:** 0-5, 1, 2, 3, 4, 6, 7, 8, 9, 10, 12, 14, 16, 20, 24 and 32: each old token at twice
  its index. The old half-step names (0-25, 1-5, 3-5, 4-5, 5) are not defined any more.
- **For a consumer it is a breaking change:** every token, like every rem, now resolves to half the
  pixels it did under the same name.
- **Radii:** written on the doubled indices. `--ergo-radius-xs` is `--ergo-space-1` and `-lg` is
  `--ergo-space-4`, the same pixels as before.

The argument of this record is untouched: spacing is in the unit the calibration scales. The bridge
is root-scoped as before, and `space-4` is 1rem, Tailwind's `p-4`.

## Addendum, 2026-12-23 — a line is `--ergo-line`, not a spacing step

The element units wrote a line as `--ergo-space-12` and half a line as `--ergo-space-6`, equal only
while the leading is three x-heights. A page that changed `--ergo-leading-x-heights` moved its text
and trim, and left margins and heading leading behind. They are written from `--ergo-line` and `--ergo-half-line` now, and
at a leading of four the headings, paragraphs, lists, tables, `pre` and `hr` stay whole or half lines
(measured in Chromium and WebKit). A distance that is not a line, such as a field's side padding or a
list's indent, stays a spacing step.
