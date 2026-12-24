# Breakpoint System

Decided 2026-02-22, last revised 2026-12-03.

## Decision

Breakpoints are device tiers, which stand in for viewing distance: mobile, tablet, laptop, desktop
and desktop 4K. Tablet needs at least 507px in **both** dimensions; the wider tiers test width alone.

## Why

- **Distance decides how large things must be**, and CSS cannot read it. The tier is the nearest
  signal, and [root-font-scaling](./2026-02-22-root-font-scaling.md) gives each tier its root.
- **A tier is also a way of interacting:** one-handed touch, two-handed touch, keyboard and trackpad,
  keyboard and mouse.
- **A landscape phone can be 800px wide and is not a tablet**, so width alone misreads it.
- **507px is the iPad's half-screen Split View**, the narrowest viewport in which Safari shows a
  half-screen app on iPad, Air and mini.
- **Laptops and up need no height test**, because keyboard and mouse devices are always wide enough.

## Rejected

- Not fluid sizing with `clamp()`, because the interaction changes in steps, not continuously.
- Not content-based breakpoints, because a library needs behaviour that is predictable whatever the
  content.

## Costs

- The tier is a guess at the distance. The desktop tier is the widest: its widths hold both external
  monitors and large laptops.
- A media query cannot read a custom property, so 507px is written in the tablet variant and again in
  the theme, and the two must be kept in sync.
