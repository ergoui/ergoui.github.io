# Focus Ring via box-shadow

Decided 2026-02-22, last revised 2026-10-10.

## Decision

The focus ring is a two-layer `box-shadow`, a gap in `Canvas` and a ring in `currentColor`, always
paired with a transparent outline of the same width and offset. The page-wide fallback has zero
specificity, so any component's own ring wins.

## Why

- **The gap is a contrast device.** It gives a ring in the text colour a contrasting neighbour on any
  surface, which an outline's empty offset cannot.
- **The outline is the ring under forced colours**, which remove shadows and repaint outlines. With
  `outline: none`, a focused button there had no indicator at all (measured in Chromium's emulation),
  failing WCAG 2.4.7.
- **The gap is `Canvas`, not a surface token.** The ring is a composite declared on the root, where a
  token would resolve and carry the root's surface into every themed region. `currentColor` and
  system colours resolve at the focused element.

## Rejected

- Not an outline alone, because its offset cannot be filled and it has one layer.
- Not `::after` with a border, because it clips under `overflow: hidden` and needs positioning on
  every focusable element.
- Not redeclaring the ring in every themed region, because that would wipe out a consumer's override
  on the root.

## Costs

- A range input takes an outline in the ring's tokens, because a shadow wraps the slider awkwardly.
- In dark, `Canvas` is the engine's colour (`#121212` in Chromium, `#1e1e1e` in WebKit), so the gap
  does not match the page: 1.15:1 darker in Chromium (computed).
- The forced-colours contract runs in Chromium only, because WebKit's emulation matches the media
  query without forcing colours.
