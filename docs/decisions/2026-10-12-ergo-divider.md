# ergo-divider

## Decision

`ergo-divider` is a short label with a rule either side of it, put on the element the label already
is: `<p class="ergo-divider">or</p>`, `<h3 class="ergo-divider">Yesterday</h3>`. The two breaks with
no label are not part of the class. The element defaults draw them:

- **`<hr>`**, a thematic break, as before.
- **`<hr aria-orientation="vertical">`**, a rule between groups in a flex row, drawn from the
  attribute: as tall as the row, no margins, its inline-start border the rule.

All three draw one rule: 1px of `--ergo-border-subtle-color` at full opacity. That changed the `hr`,
which drew `currentColor` at opacity 0.25 (fixed in its own commit, with `Contract: hr`).

- **The label** keeps its element's role and weight, and takes the size and leading of the text
  around it (`font-size` and `line-height: inherit`), so a heading used as a label does not open a
  section in large type.
- **The rules** are `::before` and `::after` with empty content: flex items with no height and a top
  border, centred on the label's line, so the divider is exactly one line tall.
- **Spacing** is the `hr`'s: `--ergo-space-6` above and below.
- **No role**, no variants.

## Rationale

**An `<hr>` cannot hold a label.** It is a void element. A labelled break is therefore text with
rules drawn beside it, and the text is already an element with a meaning: "or" between two sign-in
buttons is a paragraph, a date in a list of messages is a heading a reader may want to jump to. The
class goes on that element rather than on a wrapper, so the document says what it already said.

**No `role="separator"`.** It looks like the obvious semantics and it removes the label: a
non-focusable separator's children are presentational, so "or" would no longer be read, and the
label is the only part worth reading. The rules are generated content with nothing in it, which adds
nothing to what is read. That is the difference from the breadcrumb, whose separator draws a glyph
and so has to give it empty alternative text.

**The vertical rule comes from `aria-orientation`, not a class.** `aria-orientation` is what a
screen reader announces for an `hr`, so drawing from it means the rule drawn is the rule announced.
A `--vertical` class beside it would be a second source of truth, which the tabs avoid for selection
for the same reason. It is an element default rather than part of this class because an `hr` needs
no class to be drawn as what it says it is.

**One rule colour.** `tokens.css` already kept `--ergo-border-subtle-color` for "grouping affordances
(fieldset, dividers)", and the `hr`, the most common divider, did not use it. It faded
`currentColor` with `opacity` instead: a second grey for the same idea, and one that forced colours
breaks. Forced colours repaints colours and keeps opacity, so the thematic break came out at a
quarter of CanvasText, about 1.8:1, in the mode a reader picks for more contrast. The token is a
colour, so forced colours replaces it outright. A divider is a grouping cue rather than a control,
so it has no WCAG contrast minimum; the contracts hold the colour, not a ratio, and full strength
under forced colours.

**The rules add nothing to the line.** Each rule is a flex item with no height and a 1px border, and
`align-items: center` puts it in the middle of the label's line box. The divider is one line of
the text around it, so it is on the grid without paying back a pixel. The `hr` has to: it pays its
pixel out of its own padding (see
[rendered-vertical-rhythm](./2026-10-10-rendered-vertical-rhythm.md)).

**A heading used as the label keeps the text's size.** As on the alert title, the heading is there
for navigation and the label labels a break; at 10u inside a list of messages it would read as a new
section of the page.

## Consequences

- **A vertical rule needs a flex row.** It stretches to the row; elsewhere it has no height. In a
  row that wraps, it can land alone at the start of a line. The spec page says so.
- **The vertical rule's pixel is unpaid.** It is inline, so it has no block rhythm to pay back.
- **The `hr` is slightly darker**, 30% instead of 25%. No baseline moved.

## Alternatives Considered

**`role="separator"` with the label inside.** Rejected: the label stops being read.

**`<hr>` plus a separate label element.** Two elements for one break, and the label would be a
paragraph or heading next to a rule that announces itself as a separator: "separator", then "or".

**`ergo-divider--vertical`.** Rejected for the attribute: a class can disagree with what is
announced.

**Keeping the `hr` at opacity 0.25 and matching it with a 25% mix.** Rejected: the token already
existed for this, and the opacity is what forced colours could not repair.

**A variant with the label at the inline start.** Not built: nothing here needs it yet.

## Addendum (2026-12-13) — the `hr` takes its colour and thickness from a theme, centred

**Decision.** The `hr` draws `--ergo-hr-color` at `--ergo-hr-thickness`, both unset by default, so
it is still 1px of `--ergo-border-subtle-color`. A theme sets them: moleskine draws it in ink, 4px.
The thickness is paid out of the top padding, so the `hr` stays one line. The rule is translated
half its thickness down, rounded down to a whole pixel, so it is centred on the mid-line and a 1px
rule does not move and stays sharp.

**Why.** An `hr` in prose has no class, so a variant class cannot reach it; a token on the theme
does. The rule used to end on the mid-line, so a thick one sat above it: a 2px rule sat 2px above the
docs' ruler line (measured).

**Unchanged:** the labelled divider and the vertical `hr` keep the grouping colour at 1px unless a
theme sets the tokens.

## Addendum (2026-12-23) — the `hr`'s rule is on a ruler line, not the mid-line

**Decision.** The rule is the `hr`'s top border, centred on the line its box starts at. The `hr` is
still one line of flow: the rule, half a line of padding less its thickness, half a line of margin.
So nothing after it moves.

**Why.** The docs' ruler lost its mid-lines on 2026-12-17, and a rule halfway between two drawn lines
read as off the grid. On a line it takes the place of one.

**Cost.** The space above the rule is only the margin of the block before it, so after a block with
no margin the rule touches it. The dropdown spaces its own, with no padding on the `hr`.
