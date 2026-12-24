# Element defaults are sized from the type scale

Decided 2026-08-10, last revised 2026-12-23.

## Decision

Body text is the base step, and `h1`–`h6` are steps of the scale: 24 / 20 / 16 / 14 / 12 / 12u,
applied through the `ergo-text-*` utilities. Everything else is the size of its context, and nothing
is smaller than the text around it without a stated reason.

## Why

- **1rem is not a neutral text size.** It is a different x-height in every face: 0.56rem in B612,
  0.51rem in San Francisco, 0.45rem in Times New Roman (measured). A step is the same x-height in all
  of them, with nothing configured (see
  [typography-scale-design](./2026-02-21-typography-scale-design.md)).
- **A heading keeps its step wherever it sits**, so its size and its leading cannot drift apart.
- **`h6` matches `h5` and differs by style**, because a smaller one would drop below the paragraph it
  heads.
- **Two elements have a reason to be smaller.** `small` means smaller. `sub` and `sup` at full size
  read as baseline text and push the lines apart.
- **Code, captions and tooltips do not.** Monospace is said to look larger, but B612 Mono's x-height
  matches B612's, so shrinking it made code smaller than its sentence. Being secondary is no reason to
  be harder to read; colour already sets a caption apart.
- **The root's leading is the body line**, so `1rlh` is one line of text anywhere on the page.

## Rejected

- Not headings as ratios to their context, because in text of another size the heading grew and its
  leading did not, so its lines could overlap. Ratios were needed only while a step depended on the
  face's metrics.
- Not one absolute size for every element, because `small`, `sub`, `sup` and inline code are defined
  against the text around them: code in a heading at body size looks like broken markup.
- Not a shrink on both `pre` and the `code` inside it, because the two multiply.
- Not `1rem` for the root's leading, because WebKit resolves rem in the root's own properties against
  16px: `3rem` is 48px on a 20px root, where `3em` is 60px (measured in WebKit 27.2).
- Not a unitless `3`, because it inherits as a ratio and larger text gets three times its own size.

## Costs

- A heading does not shrink with a small-print region. Whoever wants smaller headings sizes them.
- Inside `data-ergo-defaults="off"`, text goes back to 1rem with no adjust and preflight's leading,
  which is what markup without the element units inherits. On an opted-out root `1rlh` is therefore
  half a line.
- Inline code can be in a face whose ascent pushes the line, so it takes less leading than its line
  (see [rendered-vertical-rhythm](./2026-10-10-rendered-vertical-rhythm.md)).
