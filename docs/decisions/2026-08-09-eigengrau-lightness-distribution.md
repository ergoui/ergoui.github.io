# Eigengrau Lightness Distribution

Decided 2026-08-09, last revised 2026-10-10.

## Decision

Eigengrau's lightness is deliberately uneven: 50–300 are packed close together and 300–500 carry the
big steps. Stops 50–400 have the lightness of Tailwind's `gray`. Chroma is derived:
`C = 0.001188 × (100 − L)`.

## Why

- **The ramp has two jobs.** The light end supplies several surfaces that must differ barely (page,
  card, sunken, hover). The middle supplies text and borders that must stand well off them.
- **Even steps do neither.** At about 7% L a stop, the lightest was 1.61:1 against white, a mid-grey
  page; it is now 1.04:1 (computed).
- **Chroma falls towards white**, or the near-white stops read as lavender.
- **Dark needs no stops of its own.** The dark half is evenly spaced, which suits surfaces told apart
  by lightness alone: raised stands 1.26:1 off the page and sunken 1.10:1 below it, against 1.04:1
  and 1.05:1 in light (measured).

## Rejected

- Not a wider range with even steps, because the light end still gets one usable surface.
- Not extra stops (25, 75, or a 350 for dark muted text), because Tailwind has none and no consumer
  would expect them. Muted text is mixed in the token layer instead
  ([semantic-token-layer](./2026-10-10-semantic-token-layer.md)).
- Not renumbering, because every existing use would silently change meaning.

## Costs

- Dark text wants a tone inside the 300–400 step, where the ramp has none, so the token layer derives
  it.
- `eigengrau-200` on white is a 1.24:1 hairline: decoration, never a control's border.
- Stops 50 and 100 have no visible edge on white, so a swatch needs a border.
