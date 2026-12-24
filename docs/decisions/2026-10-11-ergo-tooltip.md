# ergo-tooltip

Decided 2026-10-11, last revised 2026-12-03.

## Decision

A tooltip is a `popover="hint"` shown by `interestfor` on a button or link. Where the browser lacks
`interestfor`, `initTooltips()` shows it on Chromium's timings, 500ms in and 250ms out. It is body
size, in inverse colours, above its trigger or below when there is no room.

## Why

- **The platform does it where it can**, and the fallback switches itself off as engines catch up.
- **WCAG 1.4.13:** Esc dismisses it, the pointer can move onto it, and it stays until the reader
  leaves.
- **The roles are in the markup**, because a description or a name is read even while hidden and
  `role="tooltip"` promises no keyboard model.
- **Inverse colours stand off any surface** by at least 4.5:1, because the text token is held to
  that, and look unlike a menu or card, which are interactive.
- **`span-all`, not `center`:** a centre area is as wide as the trigger, so a wider hint overflows
  every position and covered its own button at the top of the screen (measured, both engines).
- **Body size, whatever the trigger's**, because it is read.

## Rejected

- Not a script in every browser, because the native path is better where it exists.
- Not a raised surface with a border, because it looks like something to interact with.
- Not an arrow, because CSS cannot tell which fallback is in use and it would point away after a
  flip.
- Not sized from the trigger, because a hint in a heading would grow with it.

## Costs

- Touch has no hover, so nothing anyone needs may be only in a hint.
- The trigger must be focusable, and the hint holds no interactive content.
- The fallback reads the triggers once.
