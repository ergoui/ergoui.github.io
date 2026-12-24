# Orientation Detection

Decided 2026-02-22.

## Decision

`initOrientationExtended()` reads the Screen Orientation API, with the deprecated
`window.orientation` first on Safari, and writes one of four orientations to an attribute on `<html>`
that the CSS variants read. On Safari's change event it polls with backoff until the value moves.

## Why

- **Layouts that follow the thumb need four states.** The direction a reader rotates a device can
  hint at the dominant hand, and `@media (orientation)` cannot tell primary from secondary. That is
  reasoning, with no source recorded for it.
- **Safari fires `orientationchange` before the value updates**, so one read at the event is stale.
  Its `window.orientation` is also more reliable than its `screen.orientation`.

## Rejected

- Not CSS alone, because it has two states.
- Not a resize observer, because it cannot see the direction of rotation.
- Not `deviceorientation`, because it is noisy, needs permission on iOS 13+ and does not map cleanly
  to screen orientation.

## Costs

- It needs script, so the markup carries `data-orientation-extended="portrait-primary"` as the
  fallback until the script runs.
