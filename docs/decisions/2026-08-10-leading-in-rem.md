# Leading in rem

## Decision

**Leading is a length on the grid, never a multiple of font-size.** `ergo-text-*` sets three
x-heights of its step: a step of n u is n/12 rem, so three is n/4 rem, exactly n steps of Tailwind's
0.25rem spacing grid. Body text is one line, 3rem; `h1` and `h2` are two lines and `h3`–`h6` one,
from the spacing scale.

- **Three is forced, not chosen.** It is the smallest multiple of the x-height that puts every step's
  leading on the grid (computed for multiples 1 to 6 over the nine steps: 3 and 6 do; every other
  leaves seven steps off).
- **Every absolute font-size states its own leading,** because a length inherits as a length: body's
  leading reached the largest steps unchanged, and their lines overlapped (measured, before
  `ergo-text-*` set a leading).
- **A subtree that scales its own font-size sets its own leading.** A heading's font-size follows its
  context and its leading is rem, the same trade the heading margins make: rem carries the
  calibration, and the calibration is what leading has to follow.
- **No runtime collision floor.** The contract "leading clears the ink the browser actually renders"
  in `contracts.test.js` measures rendered ink and asserts every leading clears it.

## Rationale

- **font-size is the quantity this library argues cannot be trusted:** the x-height scale exists
  because font-size is disconnected from how large the glyphs are. A ratio such as 1.25 is a
  different physical gap in every face, on no grid.
- **A baseline-to-baseline distance is geometry,** and every other distance in the library is rem. In
  rem, a heading's leading and its margin are the same kind of number.
- **At a step, the line box is the same in every face and the clear gap varies.** The grid asks for
  that invariant; a gap held constant would vary the box and leave the grid.

## Consequences

- **What collides is cap height plus descender, not ascent plus descent,** which is mostly empty.
  `ascent + |descent|` has misled twice in this repository, once as the font-size denominator and once
  as a collision bound.
- **WCAG 1.4.12 is about tolerating a reader's override,** not about the leading an author sets: no
  loss of content when the reader sets line-height to 1.5×, paragraph spacing to 2×, letter-spacing
  to 0.12em and word-spacing to 0.16em. No leading meets or fails it. Applying the four overrides to
  every route and asserting nothing clips is not tested.

## Alternatives Considered

- **Named gap tokens (`tight` to `loose`), the clear gap between lines in x-heights:** not that,
  because the gap needs the face's x-height and glyph span, and the library reads no font metrics:
  the browser draws each face on its step (see
  [typography-scale-design](./2026-02-21-typography-scale-design.md)). A gap from guessed metrics is
  right for a face nobody chose. ANSI/HFES and ISO 9241 do measure interline spacing as clear gap,
  which is why the gap is the alternative.
- **A ratio of font-size (1.25 on headings):** not that, because it is a different gap in every face,
  on no grid.
- **A collision floor, `max(1.25em, …)`:** not that, because an honest floor needs the glyph span,
  which needs metrics the library does not have, and it would break the grid silently when it
  engaged. The ink contract catches the defect when it is written and names the element.
- **3.5 or 4 x-heights a line:** not that, because each leaves seven of the nine steps off the grid
  (computed).

## Addendum, 2026-12-23 — a step's leading is whole body lines

`ergo-text-*` rounds three of its x-heights to the nearest `--ergo-line`: one line for `xs` to `xl`,
two for `2xl` to `4xl`, three for `5xl` (measured in Chromium and WebKit). Three exact x-heights put
every step on the spacing grid but only `base` and `3xl` on the lines, so text at any other step
pushed what followed it off them, and `h2` to `h4` corrected it by hand. The headings now take their
step's leading, which is the leading they had.

Three x-heights a line is no longer forced by the grid: the rounding holds the lines at any value.
