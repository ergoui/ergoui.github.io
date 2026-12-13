# Focus Ring via box-shadow

## Decision

Use `box-shadow` instead of `outline` for focus indicators, with a zero-specificity fallback and per-element overrides.

## Rationale

`box-shadow` provides precise control over offset and color that `outline` lacks:

- **Offset layer**: `0 0 0 var(--ergo-ring-offset) var(--ergo-ring-offset-color)` creates a gap between the element and the ring, using `Canvas` (a CSS system color that adapts to light/dark OS mode).
- **Ring layer**: `0 0 0 calc(offset + width) var(--ergo-ring-color)` draws the visible ring using `currentColor` for automatic contrast.

The two-layer approach produces a visually distinct focus indicator that respects the user's color scheme without hardcoded colors.

## Architecture

Three tiers of specificity:

1. **Theme fallback** (`theme.css`): `:where(:focus-visible)` with zero specificity via `:where()`. Applies `var(--ergo-ring)` box-shadow to all focusable elements. Any other rule wins.
2. **Form overrides** (`defaults.css`): Each form control type has its own `:focus-visible` rule with `outline: none; box-shadow: var(--ergo-ring);`. These win over the theme fallback.
3. **Component overrides**: Any component can define its own `:focus-visible` and automatically override both layers.

**Exception — range inputs**: `box-shadow` renders poorly around slider tracks (wraps the entire control awkwardly). Range inputs use `outline` instead, with `box-shadow: none` to suppress the theme fallback.

### Tokens

| Token                      | Default        | Purpose                       |
| -------------------------- | -------------- | ----------------------------- |
| `--ergo-ring-width`        | `2px`          | Ring stroke width             |
| `--ergo-ring-offset`       | `2px`          | Gap between element and ring  |
| `--ergo-ring-color`        | `currentColor` | Ring color                    |
| `--ergo-ring-offset-color` | `Canvas`       | Gap fill (adapts to OS theme) |
| `--ergo-ring`              | Composite      | Two-layer box-shadow value    |

## Alternatives Considered

- **CSS `outline`**: Simpler but no offset control, no multi-layer ring, and `outline-color` doesn't support the offset-fill pattern needed for contrast against varied backgrounds.
- **Pseudo-element ring**: `::after` with `border`. More flexible but adds DOM complexity, interacts badly with `overflow: hidden`, and requires `position: relative` on every focusable element.

---

## Addendum (2026-08-09) — `Canvas` does not adapt to OS theme here

Phase 0 Stage 7, following Stage 1.

This ADR describes `--ergo-ring-offset-color: Canvas` as "a CSS system color that adapts to
light/dark OS mode", and the token table repeats it as "Gap fill (adapts to OS theme)". That is true
of `Canvas` in general and false of this library as shipped.

A system color resolves against the element's `color-scheme`. Stage 1 added `color-scheme: light` to
`:root` — required to make Lightning CSS emit the `light-dark()` polyfill variables that the
`<select>` dropdown arrow depends on, and deliberately `light` rather than `light dark`, because
declaring the latter would opt every consumer page into UA dark rendering before the semantic token
layer exists.

The consequence is that `Canvas` resolves to the light canvas regardless of OS setting. The focus
ring's offset gap is a fixed near-white, not an adaptive one.

This is correct behaviour for a light-only library and is not a bug to fix now. It becomes adaptive
in Phase 2, when `color-scheme` widens to `light dark` alongside the semantic token layer. Recorded
here because the claim, not the code, was the defect.

The `box-shadow`-over-`outline` decision itself is unaffected.

## Addendum (2026-10-10) — the gap in dark, and a forced-colours gap

Phase 2 Stage 3.

**`Canvas` in dark is the engine's colour, not eigengrau:** `#121212` in Chromium, `#1e1e1e` in
WebKit. On the eigengrau-900 page the Chromium gap is a 2px moat 1.15:1 darker than the page.

**It stays `Canvas` anyway, and that is a choice.** `--ergo-ring` is a composite declared once on
`:root`, and a custom property substitutes its `var()` references where it is declared. Only
`currentColor` and system colours survive that and resolve at the focused element. Put
`var(--ergo-surface)` in the gap and every `[data-theme]` region would inherit the root's surface. That
is the mechanism that ruled `light-dark()` out of the token layer. The alternative is re-declaring the
composite in every themed region, which would also wipe out a consumer's `:root` override of
`--ergo-ring-offset-color`. And the gap does not need to match the surface: it is a contrast device. It
gives the ring, which is `currentColor` and so near `CanvasText`, a contrasting neighbour on any
surface. `Canvas` does that in both schemes and every engine.

**Found, not fixed: no focus indicator under forced colours.** Forced-colours mode sets `box-shadow`
to `none`, and every focus rule in the library pairs the ring with `outline: none`. Measured with
Chromium's forced-colours emulation on a focused button: `box-shadow: none`, `outline-style: none`.
Keyboard focus is invisible in Windows High Contrast, which fails WCAG 2.4.7. The usual repair is
`outline: <width> solid transparent` in place of `outline: none`. It is invisible normally, and
forced colours paints it in a system colour. Recorded in ROADMAP, outside Stage 3's scope.

**Fixed the same day, as its own commit.** All eight `outline: none` rules — the `theme.css`
fallback, which the components inherit, and seven form rules — now draw
`outline: var(--ergo-ring-width) solid transparent` at `outline-offset: var(--ergo-ring-offset)`.
That is the ring's own geometry, so under forced colours the indicator sits exactly where the ring
would. Normal rendering is pixel-identical. Two contracts (`Contract: focus is visible in every
colour mode`) keyboard-focus 17 specimens: one asserts a ring in normal mode, the other an outline
under forced colours. Before them, `focus-ring.test.js` asserted the ring on eight form controls in
normal colours, and nothing covered forced colours or the fallback path the components take. One UA exception: the
colour input is `forced-color-adjust: none`, so its box-shadow ring survives and its outline stays
transparent, and the contract says so. Chromium only: WebKit's emulation matches the media query
without forcing colours, and no shipping WebKit has a forced-colours mode.

This narrows the `outline` rejection in Alternatives Considered without reversing it: `box-shadow`
still draws the ring, and the outline is its forced-colours stand-in.
