# Core, more and extra

Decided 2026-12-14, last revised 2026-12-23.

## Decision

**The library is three layers, split by what each part is for, each leaning only on those below.**

- **core** is what "rem means degrees" needs. Importing it changes no pixel: the calibration overrides
  the reader's font-size preference, so it waits for a class.
- **more** is the defaults built on core: the element units and what they share.
- **extra** is named things on top: colour, layouts, components and themes.

A core part's suffix says what it holds: `-theme` tokens, `-utilities` utilities, `-variants` variants.
**Layer and status are separate:** colour is extra, and still held to its claims by tests.

## Why

- **The earlier split (infrastructure, page, elements) cut by mechanism,** so the thesis could not be
  taken alone. The palettes were 28.5 of the 30.9 KiB infrastructure added to Tailwind (measured).
- **Colour is not part of the thesis,** and a consumer usually brings a palette.
- **Tokens sit in Tailwind's `theme` layer** because in an unlayered `:root` an override inside any
  layer lost silently (measured, Chromium and WebKit). They are `@theme static`, because plain `@theme`
  drops a token no CSS reads.
- **The trim rounds to the text scale's `--ergo-line`,** not a spacing step: with the leading at 4, a
  trimmed line came out 0.75 of a line tall (measured, both engines).

## Rejected

- Not colour as a fourth kind, because the calibration would still sit among opinions.
- Not line width and touch targets in core, because they apply the calibration. Open: they move if a
  core part needs them.
- Not orientation in more, because it is a property of the viewport and depends on nothing.
- Not a page-wide reduced-motion stop, because ErgoUI's own motion already honours the preference, and
  the stop killed meaningful motion too, such as a spinner.
- Not one npm package per layer, because a reader installs one thing.

## Costs

- **More still reads colour's tokens,** so colour is imported before it. The aim is system colours
  (`Canvas`, `CanvasText`), with Tailwind's `scheme-*` and `dark:` in place of ErgoUI's scheme. The
  select's arrow is the obstacle: an SVG data URI cannot take `currentColor`.
- **No test yet stops a layer reading from one above it.**
- **Import order is the consumer's to keep,** because a part never imports another.
