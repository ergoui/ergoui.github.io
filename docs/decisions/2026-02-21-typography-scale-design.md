# Typography Scale Design

Decided 2026-02-21, last revised 2026-12-23.

## Decision

The type scale sets x-heights, not font-sizes. Its unit is 1u = 1/12 rem, `base` is 12u (one rem, the
calibrated x-height), and the steps move in octaves: 8, 10, 12, 14, 16, 20, 24, 28, 32u for `xs` to
`5xl`. The browser draws each face on its step through `font-size-adjust`, so a face needs only its
family, set with Tailwind's `--font-*`.

## Why

- **Font-size does not say how large text looks.** At a 32px font-size the x-height is 17.87px in
  B612 and 14.31px in Times New Roman. With the adjust, both, San Francisco, B612 Mono and Georgia
  land within 0.02px of 16px (measured in Chromium and WebKit).
- **Octaves keep neighbours apart:** every doubling holds four steps, so the ratios repeat (1.25,
  1.20, 1.17, 1.14).
- **Critical Print Size, 0.200° (Legge & Bigelow 2011), is a floor**, the smallest size read at full
  speed. Every step clears it, `xs` by 1.27×.

## Rejected

- Not `base` at Critical Print Size, because a floor leaves no margin for body text.
- Not linear steps, because the top ones are nearly indistinguishable.
- Not a modular scale (×1.2), because its steps are off the u grid.
- Not font-sizes computed from metric tables, because the browser measures the face better: B612's
  file gives an x-height of 1100/2000 and its x rises to 1117.

## Costs

- Without `font-size-adjust` (Chrome before 127) a face is off its step: B612 by +11.7%, Times New
  Roman by −10.6% (measured).
- A canvas ignores the adjust, and a `font` shorthand resets it.
- `xs` (15.2′) and `sm` (19′) are under the BSR/HFES 100-2026 draft's 16′ minimum and 22′ for comfort:
  labels and secondary text only.
