# Eigengrau Lightness Distribution

## Decision

Lightness across the eigengrau ramp is deliberately **not** evenly spaced. Stops 50–300 are packed
close together, and the large steps sit in the 300–500 span. This matches the distribution Tailwind's
own `gray` uses, at every stop.

Chroma is derived, not chosen: `C = 0.001188 × (100 − L)`.

## Rationale

`eigengrau-50` was `#cbcbd7` — **1.61:1 against white**, and only 1.13:1 from `-100`. Phase 2 maps
`--ergo-surface` to `-50` and `--ergo-surface-sunken` to `-100`, which would have produced a mid-grey
page background and two surfaces nobody could tell apart.

The obvious diagnosis was "the range is too narrow." That was wrong, and the distinction matters for
anyone tempted to widen it again.

The old light end stepped ~7% L per stop — near-linear, the whole way down. **The even spacing was
the defect.** A neutral ramp is asked for two different jobs at its two ends:

- **Light end:** several _surfaces_ that must be distinguishable but barely — page, card, sunken,
  hover. These need small steps and there need to be several of them.
- **Middle:** _text and border_ tones that must separate strongly from those surfaces. These need
  large steps.

Even steps serve neither. They spread the light end so thinly that no stop lands near white, while
spending resolution in the middle where it is not needed.

## Architecture

| Stop | L (was) | L (now)     | C (now) | Hue    |
| ---- | ------- | ----------- | ------- | ------ |
| 50   | 84.572  | **98.5**    | 0.00178 | 286.04 |
| 100  | 80.959  | **96.7**    | 0.00392 | 285.89 |
| 200  | 73.837  | **92.8**    | 0.00855 | 285.64 |
| 300  | 66.551  | **87.2**    | 0.0152  | 285.31 |
| 400  | 59.121  | **70.7**    | 0.0348  | 284.82 |
| 500  | 51.914  | _unchanged_ | 0.05022 | 284.52 |

`eigengrau-50` goes `#cbcbd7` → `#fafafb`, and 1.61:1 → **1.04:1** against white.

The result is deliberately lumpy: 1.8% from 50 to 100, then 16.5% and 18.8% across 300–500. Next to
the uniform ~6–7% of the dark half that reads as a discontinuity, and it is not one — Tailwind `gray`
has the same shape, which was verified against `node_modules/tailwindcss/theme.css` rather than
assumed from resemblance. A side effect worth having: `bg-eigengrau-50` now behaves the way anyone
with Tailwind intuition expects `bg-gray-50` to.

**Chroma falls off with lightness.** The ratio is taken from the old `-400` and applied across the
light end. Without this the near-white stops inherit `-500`'s chroma and read as a lavender wash
rather than a neutral — a near-white with 0.05 chroma is not near-neutral, whatever its lightness.

## Re-derived, not renumbered

~920 `eigengrau-*` call sites across 40 files depend on what the stop names mean. Only **L and C**
moved, and only for **50–400**. Hue per stop and every value from 500 down are untouched, so every
call site keeps the meaning it was written against. **Not one call site changed.**

Verified before committing that every docs-site pairing still clears 4.5:1 — `-600` and `-800` on
white, `-50`/`-100`/`-300` on `-900` chrome, `-900`/`-600` on the new `-50` surface.

## Consequences

- `--color-eigengrau` (the bare stop) removed. It was byte-identical to `-950`, leaving two spellings
  of one colour with no way to tell which was canonical.
- `border-eigengrau-200` on white docs cards drops from ~1.6:1 to 1.24:1. Accepted: that is a
  hairline by Tailwind convention, and it is docs chrome — library control borders route through
  `--ergo-border-color` and are unaffected, so no contract moves.
- The eigengrau spec page's swatches gained a border, for the opposite reason: at `#fafafb`, stops 50
  and 100 have no visible edge against a white card.
- `select.css`'s hardcoded dark arrow hex updated `#7a7a9a` → `#9e9eb6`. That file carries a SYNC
  comment naming `--eigengrau-400` as its source because an SVG data URI cannot read a custom
  property; this was the first palette change to test it, and it worked.

## Alternatives Considered

- **Widen the range while keeping even steps.** Produces a near-white `-50` and still gives the light
  end only one usable surface, because the neighbouring stops remain too far apart to sit next to it.
  Solves the symptom.
- **Add stops (`25`, `75`) rather than move existing ones.** Preserves every current value, but adds
  stops Tailwind does not have and that no consumer would expect, and leaves `-50` as a mid-grey
  named "lightest".
- **Renumber the ramp so the existing colours shift down.** Every one of ~920 call sites changes
  meaning silently. Rejected outright.

---

## Addendum — 2026-10-10: the ramp read in reverse (Phase 2 Stage 3)

The lumpy shape above is justified by the two jobs light mode gives the ramp: barely-separated
surfaces at the light end, strongly separated text tones through the middle. Dark mode gives the same
two jobs to the opposite ends, and Stage 3 asked whether the existing stops can do them or the ramp
needs dark-specific ones. Measured, not assumed:

**Surfaces: no new stops.** The dark half is the evenly spaced part of the ramp (~7% L per stop), and
evenly spaced is close to what dark surfaces want. Page 900, raised 800, sunken 950: raised stands
1.26:1 off the page and sunken 1.10:1 below it, against 1.04:1 and 1.05:1 in light. The dark ladder
is lopsided (raised steps 7.2 L, sunken 4.0), and that is right rather than accidental: in dark,
elevation is carried by lightness alone, because a shadow does not read on a dark page. `950` is
`#16161d`, the value usually given for eigengrau itself, so sunken is the palette's floor, and its
step below the page is already twice the light scheme's. Nothing darker is needed.

**Text: a gap, filled outside the ramp.** Light muted text, `600`, sits 71% of the way from paper to
ink in L. The dark mapping used `400`, which sits at only 62%; the stop that would mirror `600` falls
near L 77 — inside the 300→400 step, the big one this ADR places there on purpose. `400` cleared 4.5:1
on bare surfaces (4.94:1 at worst) and failed under the library's own 10% hover tint (4.19:1).

The gap is filled in the token layer, not here: `--ergo-on-surface-muted` is now a 70% oklab mix of
ink and paper in both schemes. See the Stage 3 addendum on
[semantic-token-layer](./2026-10-10-semantic-token-layer.md). The reason for not adding a stop is the
one this ADR already gave for rejecting `25` and `75`: a `350` is a stop Tailwind does not have and no
consumer would expect, added to serve one token.

So the distribution stands. It is a light-shaped ramp, and dark mode needs resolution where the ramp
deliberately has little. Where that matters, the token layer derives values instead of the palette
growing.
