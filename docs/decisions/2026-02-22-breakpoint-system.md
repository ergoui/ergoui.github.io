# Breakpoint System

## Decision

Use device-tier breakpoints based on ergonomic viewing distance, with a dual-dimension check for tablet detection.

## Rationale

Traditional breakpoints (576px, 768px, 992px, 1200px) are arbitrary. Ergonomic breakpoints should reflect how users interact with devices at different distances, because viewing distance determines optimal font size, touch target area, and information density.

Key insight: a landscape phone at 800px wide is NOT a tablet. True tablet detection requires both width AND height to be >= 507px. The 507px threshold comes from iPad Split View — the narrowest viewport where Safari shows a half-screen app on iPad/Air/Mini.

## Architecture

Five device tiers with distinct interaction models:

| Tier       | Threshold            | Distance | Root font | Interaction         |
| ---------- | -------------------- | -------- | --------- | ------------------- |
| Mobile     | < 507px (default)    | ~30cm    | 16px      | Touch, one-handed   |
| Tablet     | >= 507px (both axes) | ~40cm    | 20px      | Touch, two-handed   |
| Laptop     | >= 1200px width      | ~50cm    | 24px      | Keyboard + trackpad |
| Desktop    | >= 1537px width      | ~60cm    | 28px      | Keyboard + mouse    |
| Desktop 4K | >= 2049px width      | ~70cm    | 32px      | Keyboard + mouse    |

Tablet uses `@custom-variant` with dual-dimension media query because CSS `min-width` alone can't distinguish landscape phones from tablets. Laptop+ tiers use Tailwind's standard `--breakpoint-*` system (width-only) since keyboard/mouse devices are always wide enough.

CSS media queries cannot reference custom properties, so the tablet threshold (507px) is hardcoded in the `@custom-variant` and must be kept in sync with `--breakpoint-tablet` in the `@theme` block.

## Alternatives Considered

- **Fluid scaling (clamp)**: Smooth interpolation between sizes. Rejected because discrete device tiers better match the discrete interaction model changes (touch vs mouse, one-handed vs two-handed).
- **Content-based breakpoints**: Break when content needs it. Rejected because an ergonomic library needs predictable, device-aware behavior that works across all content.

---

## Addendum (2026-12-03) — root fonts

The root font column above is now 16 / 18 / 20 / 22 / 24px: two x-heights, the x-height being one 1px
unit times 8 to 12 per tier. The
distances are ordinary ones, 30 / 40 / 50 / 60 / 70cm, and at them one rem subtends 0.45–0.51° on a
typical device of four tiers and 0.58° on a 24" 1080p. (Drafts of the same day derived the distances
instead: first from one rem at a defined 0.42°, ~37 / 47 / 54 / 83 / 77cm, then from the x-height at
0.42°, ~18 / 24 / 27 / 42 / 38cm, which had lost the device-pixel factor; see the root-font-scaling
addendum.) The thresholds and interaction
models are unchanged. See the 2026-12-03 addendum on
[root-font-scaling](./2026-02-22-root-font-scaling.md).
