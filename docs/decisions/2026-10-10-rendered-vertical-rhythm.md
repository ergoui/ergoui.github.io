# Vertical rhythm is whole lines, asserted on rendered boxes

Decided 2026-10-10, last revised 2026-12-23.

## Decision

Text blocks, their margins and their leading are whole body lines, and text elements are trimmed so
that every baseline sits on a line. Contracts measure rendered boxes, not declarations.

- **The trim** cuts text to its x-height and baseline and puts all its padding on top: the whole
  lines that hold its capitals, less the x-height. Trim and padding read the same `1ex`, so it holds
  in any face. It is on by default.
- **A heading has no margin:** its text starts on the next line.
- **A container owns its spacing.** In a box padded by half a line, a compact block gives back below
  the half line it saves above (`ergo-trim-rest`).
- **An inline run in another face takes half a rem less leading than its line**, rounded down to a
  whole pixel.
- **A hairline is paid out of the padding beside it.**

## Why

- **Declarations cannot show the drift.** With every declared value on the grid, a line holding
  inline code still rendered 1–2px taller, and each 1px border added its own pixel (measured).
- **Whole-line boxes compose by addition**, whether margins collapse or add.
- **Baselines land on the lines** within 0.001 of a line in Chromium, WebKit and Firefox 161
  (measured).
- **Pretty wrapping is a repair:** Chromium 160 drops the start trim of a block edited after layout,
  10.5px at 20px text, and does not under `pretty` (measured).

## Rejected

- Not the correction in margins, because it depends on collapse and on the box before.
- Not padding split above and below, because then no baseline is on a line.
- Not trimming only on request, because the default page was off the lines.
- Not half a line below a heading, because it put 10 of 22 blocks on the headings page between the
  lines (measured); not one line, because the heading then belongs to neither block.
- Not `line-height: 0` on inline runs, because they overprint once made `block`; not
  `vertical-align: top`, because it moves their baseline.
- Not hairlines as shadows or backgrounds, because forced colours removes them; not paid in margins,
  because those collapse and utilities replace them.

## Costs

- Text sits at the foot of its box, so a padded box looks heavier above, and descenders hang below.
- One box off the lines, such as an image, moves everything after it.
- Without `text-box`, boxes stay on the lines and baselines do not.
- A cap trim drifts further, because layout is in 1/64px: over 140 one-line blocks, 0.94–1.88px in
  Chromium against 0–0.94px for the x-height (measured). Rounding the padding up overshot instead.
- **Open:** in compact, text whose capitals pass half a line, such as an `h3`, has its baseline half
  a line off in a card.
- A new bordered block needs its own specimen, or the drift returns unseen.
