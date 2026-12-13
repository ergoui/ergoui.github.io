# Orientation Detection

## Decision

Use the Screen Orientation API with Safari/iOS fallback via deprecated `window.orientation`, handling Safari's timing bug with exponential backoff polling.

## Rationale

CSS `@media (orientation: portrait/landscape)` only gives two states. Ergonomic UI needs four — primary/secondary for both orientations — to infer handedness from device rotation direction. The direction a user rotates their device correlates with their dominant hand, informing thumb-reach ergonomics for UI element placement.

The Screen Orientation API provides `portrait-primary`, `portrait-secondary`, `landscape-primary`, and `landscape-secondary`. However:

- Safari/iOS supports the API inconsistently
- Safari fires `orientationchange` BEFORE updating `screen.orientation.type`
- The deprecated `window.orientation` (degrees: 0, 90, -90, 180) is more reliable on Safari

## Architecture

**JS utility** (`orientation-extended.js`):

- `initOrientationExtended()` — Sets `data-orientation-extended` attribute on `<html>`, returns cleanup function
- Detects orientation via: Screen Orientation API → `window.orientation` fallback → `null`
- Safari check: if Safari, prefer `window.orientation` over `screen.orientation`
- On orientation change: exponential backoff polling at [0, 125, 250, 500, 1000]ms until the value actually changes (Safari timing bug workaround)

**CSS variants** (`orientation-extended.css`):

- `@custom-variant portrait-primary`, `portrait-secondary`, `landscape-primary`, `landscape-secondary`
- Activate on matching class OR data-attribute on any ancestor
- Use `:where()` for zero specificity on parent selector

**Fallback**: Set `data-orientation-extended="portrait-primary"` in HTML template so styles work before JS hydration.

## Alternatives Considered

- **CSS-only**: `@media (orientation)` gives portrait/landscape but not primary/secondary. Insufficient for handedness inference.
- **Resize observer**: Could detect aspect ratio changes but cannot distinguish rotation direction.
- **`deviceorientation` event**: Provides accelerometer data but is noisy, requires permission on iOS 13+, and doesn't map cleanly to screen orientation.
