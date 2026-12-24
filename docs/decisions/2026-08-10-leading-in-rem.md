# Leading in rem

Decided 2026-08-10, last revised 2026-12-23.

## Decision

Leading is a rem length in whole body lines, never a multiple of font-size. The body line is three
x-heights, 3rem, and each step's leading is three of its own x-heights rounded to the nearest whole
line: one for `xs` to `xl`, two for `2xl` to `4xl`, three for `5xl`.

## Why

- **Font-size does not say how large the glyphs are**, so a ratio of it is a different gap in every
  face, on no grid.
- **Leading is a distance**, and every other distance in the library is rem. The line box is then the
  same in every face, and only the clear gap inside it varies.
- **Whole lines keep the rhythm:** text at any step leaves what follows it on the lines, at whatever
  value the leading is set to.

## Rejected

- Not three x-heights unrounded, because only `base` and `3xl` then land on whole lines.
- Not named gaps measured between the letters, as ANSI/HFES and ISO 9241 measure interline spacing,
  because the gap needs the face's metrics, and the library reads none.
- Not a collision floor such as `max(1.25em, …)`, because an honest one needs those metrics too, and it
  would leave the grid silently when it engaged. A contract measures the rendered ink instead.

## Costs

- A length inherits as a length, so anything that sets its own font-size must set its own leading.
  Body's leading once reached the largest steps unchanged, and their lines overlapped (measured).
- What collides is cap height plus descender. Ascent plus descent is mostly empty and misleads.
- **Not tested:** WCAG 1.4.12, which is about surviving a reader's spacing overrides, not about the
  leading an author sets.
