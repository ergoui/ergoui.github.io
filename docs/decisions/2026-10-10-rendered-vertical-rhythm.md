# Vertical rhythm is asserted on rendered boxes, not declarations

## Decision

Every block the defaults style must **render** a whole number of 0.25rem grid steps tall, at every
device tier. Two repairs make that true where it was not:

- **Smaller inline runs take one grid step less leading than their line.** `small`, `kbd`, `samp`
  and `:not(pre) > code` get `line-height: calc(1lh - var(--ergo-space-1))`.
- **A hairline is paid for out of the padding beside it.** `hr`, `fieldset`, `textarea`, table cells
  and the `ergo-tabs` row each subtract their border width from adjacent padding (or, for the tab
  row, size the row to include it), so border plus padding is whole steps.

`contracts.test.js` — "vertical rhythm survives rendering" — measures `getBoundingClientRect()` on
one specimen per offender at mobile, tablet, laptop and desktop, in Chromium and WebKit.

## Rationale

The spacing ledger and the leading contracts prove every declared `margin`, `padding` and
`line-height` is on the grid. Both read declarations or computed values, so neither can see what
layout adds on top of them. Measured across every route before this change:

- A paragraph holding inline `code`, `kbd`, `samp` or `small` was 1px taller than one without at
  mobile and 2px taller at desktop, per line, and up to 4px taller inside an `h1`.
- Every 1px border added its own pixel: an `hr` was 3rem and 1px, a table gained a pixel or two per
  row, a fieldset two.

So content lower on a page was several pixels off the grid while every declaration in the library
was on it. This is the same class of failure as the 115 em literals the spacing ledger was written
for: invisible at the point of the mistake, and not caught by any test that reads values instead of
outcomes.

### Why inline runs drift

Leading here is a length (see the spacing-scale ADR), and a length inherits as itself. A `small`
therefore carries the paragraph's full 1.5rem into a font 0.875× the size. Its inline box is as tall
as the paragraph's strut, but it is placed by baseline around a smaller (or different) font, so it
lands a fraction lower and extends below the line box. The line grows to contain it.

One step less leading leaves 0.125rem of slack on each side, which contains the offset. `1lh` inside
`line-height` resolves against the **parent's** leading in both engines (verified), so the rule
holds in headings, captions and under `ergo-text-*` without knowing which. It is on the grid by
arithmetic: a grid length minus one step.

### Why hairlines are paid inside the box

1px is on no rem grid, so a border has to be absorbed by something next to it. Inside the box is the
only place a correction survives: a margin collapses with its neighbour's (a following heading's
larger `margin-top` would discard an `hr`'s compensated `margin-bottom`), and a Tailwind margin
utility replaces it outright.

Specifics that look wrong and are not:

- **`fieldset:has(> legend)` keeps its full top padding.** With a legend, the top border runs through
  the legend and adds no height, so only the bottom edge pays.
- **`tfoot` cells pay 1px of their 2px top border, not 2.** Collapsed borders are shared and the
  wider wins, so the 2px replaces the 1px bottom border of the row above, which has already paid 1px.
- **The tab row is `--ergo-touch-min` plus one step, and its links are `height: 100%`.** The list is
  a stretch flex row whose items are the `li`s; without the percentage, the stretch never reaches
  the link that draws the selected bar, and the bar floats 3px above the rule. A stretched item's
  height counts as definite, so the percentage resolves. Each tab grows by a step less the rule;
  none shrinks, so the touch-target contracts (`>=`) are unaffected.

## Consequences

- 63 Chromium baselines were regenerated. Each was checked by aligning expected and actual images
  row by row: every diff is content moving vertically (partial-row moves where a flex or grid
  neighbour did not move), plus the two intended changes — the taller tab row, and the `hr` below.
- **New bordered blocks must pay for their borders.** The contract catches only the specimens it
  lists; a new component with a hairline needs a specimen, or it can reintroduce the drift.
- The compensation is written against the library's literal `1px` borders. A consumer who thickens
  a border without adjusting the padding takes that block off the grid. That is their override.

### Accepted limitations

- **Inline drift returns above a parent of about 2.5rem.** The baseline offset grows with font size
  and the slack is a constant step, so from roughly 2.5rem (Chromium) or 3rem (WebKit) the run
  pokes out again by a pixel or two — the pre-fix behaviour, not something worse. `h1`, the largest
  size in the defaults, is 2rem and is a specimen.
- **An `hr` whose margins are overridden symmetrically renders asymmetrically.** The `hr` box is now
  one grid step: rule at the top, padding below, with the default bottom margin one step shorter to
  give it back. A utility such as `my-8` replaces both margins, so the gap below the rule is one step
  (less 1px) larger than the gap above. The docs' layout pages do exactly this; each `hr` there now
  takes 4.25rem of flow instead of 4rem and a pixel — on the grid, slightly lopsided.

## Alternatives Considered

**`line-height: 0` on the inline runs**, as `sub`/`sup` already use. Never drifts inline, at any
size. Rejected because it fails catastrophically the moment one of these is made `block` or
`inline-block`: the element's own line boxes collapse to zero and multi-line text overprints itself.
`<small class="block">` is an ordinary Tailwind idiom for help text. The chosen rule degrades to a
sensible on-grid leading (the line's, less a step) in the same case.

**`vertical-align: top` with the inherited leading.** The inline box is then exactly the strut's
height and aligned to the line top, so it cannot grow the line at any size. Rejected: it moves the
run's baseline off the paragraph's by about 1px at body size and more in headings — visibly
misaligned text, which is a worse defect than the one it fixes.

**Drawing hairlines without layout** — `box-shadow`, or a background gradient. Takes no space, so
nothing to compensate. Rejected because forced-colors mode removes both, and an `hr` is a semantic
thematic break that has to survive it. Borders are kept everywhere for the same reason.

**Compensating in margins.** Simpler for `hr`. Rejected for the collapse and utility-override reasons
above: the correction would be discarded in exactly the common cases.

**Negative margin under the tab row.** Keeps the tabs at exactly `--ergo-touch-min`. Rejected because
the following panel then paints over the rule wherever it has a background.

**Asserting the declared values harder.** Not possible: the offending pixels are not in any
declaration. The only place the drift exists is the rendered box, so that is where it is measured.

---

## Addendum (2026-12-03) — inline runs round their leading down to a whole pixel

The calibration retune put the 18px and 22px roots in, and their grid step is 4.5px and 5.5px. The
rhythm contract then failed in Chromium only: `<h1>Heading with <code>code</code></h1>` rendered
45.5px at tablet and 55.5px at desktop, half a pixel off the grid. Inline code's leading was
`1lh - 1 step`, 40.5px and 49.5px.

The cause is rounding, not size. In the `h1` the step leaves about half a pixel of slack around the
code (this is the "drift returns above ~2.5rem" limit above, close to its edge). Chromium rounds a
fractional half-leading outward, so at tablet a 40px or 39px leading fits and 40.5px or 39.5px
overflows by 0.5px. WebKit kept the line at 45px throughout.

So the five inline runs (`code`, `kbd`, `samp`, `small`, `ergo-badge`) now take
`line-height: round(down, calc(1lh - var(--ergo-space-1)), 1px)`: the same one step less, minus at
most a further half pixel, and always a whole pixel. At the integer-step tiers nothing changes.
`round()` is Chrome 125, Safari 15.4, Firefox 118; the build passes it through unchanged. The rule is
still on the grid by the spacing ledger's definition, since it reads `--ergo-space-1`.

The unrounded `calc(1lh - var(--ergo-space-1))` is declared first in each rule (added 2026-12-04).
`lh` is Chromium 109, `round()` 125: in between, an engine drops the `round()` declaration whole, and
without the first one the runs took the parent's full leading, the drift this record began with.
With it they lose only the half-pixel rounding.

## Addendum (2026-12-04) — fields pay their hairline too

The record's specimen list said text inputs needed no correction because their min-height always
governed: `--ergo-touch-min` was 2.75rem against a field's 2.5rem of line and padding, and the two
border pixels fell inside the minimum. The 2026-12-04 retune made the touch target one line, 1.5rem,
and a field's content now outgrows it, so its borders put it 2px off the grid (the text input and a
fieldset holding one failed the contract at every tier). `ergo-field` now pays the border out of its
block padding, `calc(var(--ergo-space-2) - 1px)`, as the textarea already did; the select, which sets
its own padding, does the same; the textarea's own copy of the rule is gone. A one-line field is
2.5rem exactly.

## Addendum (2026-12-12) — headings and paragraphs put their baselines on the lines

Whole grid steps kept every box on the 0.25rem grid but no baseline on the body lines the docs draw
on the ground. Measured on `/sink` at the desktop tier (Chromium), the headings' baselines fell 19, 4,
14, 17, 9 and 59px past a 60px line, h1 to h6. Their leadings (5 / 4 / 3.5 / 3 / 2.5 / 2.5rem) and
margins were whole steps, not whole lines.

**Decision.** Where the engine has `text-box`, `p` and `h1`–`h6` apply `ergo-trim`
(`text-box: trim-both ex alphabetic`), so a block runs from its first x-height to its last baseline,
and each takes a top margin of k body lines less its own 1ex. Its first baseline is then k lines
below the last baseline above it, in any face, since the adjust makes 1ex the step.

- **k:** a paragraph 1 after a heading (its own text), 2 after a paragraph; h1 2, h2 3, h3–h6 2.
- **Heading leading is whole lines:** h1 and h2 two (6rem), h3–h6 one (3rem). At 20u, caps and
  descenders together are taller than one line, so a wrapped h2 would collide on one.
- **A heading keeps its margin as a first child.** A section usually starts with one, and a
  `<section>` has no padding, so a zeroed margin left the heading 2rem below the text before it.
  Boxes with padding zero their first child's margin themselves (the alert, the card's regions,
  `ergo-lt-prose`).
- **A paragraph takes its margin only after a paragraph or a heading.** A first child, or one after
  any other box, keeps the margin it had, so a padded box gains no gap.
- **No bottom margin between two blocks on the lines**, so nothing rests on margin collapse. A first
  version kept the 2rem bottom margins and let the larger top margin win the collapse; in a flex or
  grid column, where margins add, that put a heading 0.67 lines off and the paragraphs after it off
  by half a line or more (measured, Chromium, desktop tier). A block keeps its old bottom margin
  only before a box that brings no top margin (`:has(+ :not(p, h1, …, hgroup, section))`). Not
  before a section, whose heading brings one, and not as a last child: there it was the gap before
  whatever follows the container, and between two sections in a flex column it put the second
  section's heading 0.67 lines off (measured). The cost: a `<div>` with no padding that opens with a
  heading, after text in a flex column, still adds the text's bottom margin to the heading's.
- **Behind `@supports (text-box: trim-both ex alphabetic)`.** Untrimmed, the margins would add a
  half-leading on each side, so an engine without `text-box` keeps the old margins, the heading
  first-child zero included.
- **`strong` and `b` take half a rem less leading than their line**, as `code` and `small` do. In the
  system face a Bold grew its line box by 1px in Chromium and 0.44px in WebKit at the desktop tier
  (measured), and on the lines that moved every line below it. The record's earlier claim that the
  system face's Bold shares the Regular's metrics did not survive a wrapped line.
- **`ergo-trim` wraps pretty (`text-wrap-style: pretty`) to repair a Chromium bug.** In Chromium 160
  a block whose content changes after layout (a node appended, inserted or removed anywhere but its
  start) loses its start trim until a full layout: 10.5px at 20px text on a bare page with no library
  CSS, so every line below it is off. Measured on paragraphs of 3, 25 and 200 lines and on headings:
  wrong under `wrap` for every such edit, right under `pretty` for all of them. WebKit 27.2 is right
  within 1/64px either way. It showed in the docs as a flaky snapshot of the semantic page, whose
  scheme sentence is added on hydration. Not a full relayout in script, because a library of CSS
  cannot run one, and not left as a documented limitation, because any framework that updates a
  paragraph would hit it.

Measured after, on `/sink` (Chromium): every baseline on a line at mobile, laptop and desktop, within
0.03px.

**Components.** A component's title or label is set inside its own padding, not on the page's lines,
and must look the same without the element units, so `.ergo-dialog-title`
and `.ergo-divider` reset `text-box`. `ergo-divider` is a flex container,
which `text-box-trim` cannot reach, so it stays one whole line box off the lines, and the paragraph
after it takes the divider's margin, as after an `hr`.

**Not yet on the lines:** lists, `dl`, `blockquote`, `pre`, tables, `figure`, `hr`, `details`, form
controls and embedded content. Text after one of them keeps the spacing it had and is off the lines
from there down. A box of arbitrary height, such as an image, always will be.

**Contracts.** `Contract: baselines on the lines` lays out wrapped headings and paragraphs holding
every inline run, probes every word's baseline, and holds each to a whole number of lines at four
tiers in both engines. The whole-steps contract above subtracts a trimmed block's 1ex, and the leading
contract's documented steps are 24 / 24 / 12 / 12 / 12 / 12. The baselines contract runs the flow,
in two sections, in block flow and in a flex column, and holds a block edited after layout to the
height of the same block laid out afresh.

**Rejected:**

- **Line boxes on the lines, untrimmed.** Whole-line leading and margins alone put every line box on a
  line, but each step's baseline at its own offset inside it, so no baseline is on a line.
- **The correction as padding inside each block** (`padding-top` of a line less 1ex): text sat at the
  foot of its line, and a padded box ended up heavier above its text than below.

## Addendum (2026-12-12, later) — every box is whole lines; the trim is opt-in and pads above

The addendum above put the correction in margins: `p` and `h1`–`h6` trimmed by default, each with a
top margin of k lines less its 1ex. It held only through rules about the box before
(`:has(+ :not(…))`), fell off the lines after any box those rules did not name, and in a padded card
the trimmed text sat cramped against the padding. It is replaced.

**Decision.**

- **Every element margin is whole lines:** none, one (`--ergo-space-12`) or two
  (`--ergo-space-24`). Leading is already whole lines, so untrimmed text is whole lines tall, and
  every box edge is on a line whether margins collapse (block flow) or add (flex and grid columns).
- **Nothing trims by default.** The element units drop the trim and the k-lines margins.
- **`ergo-trim` is opt-in and puts all its padding on top:** the whole lines that hold the
  capitals, less 1ex (`round(up, 1cap, var(--ergo-space-12)) - 1ex`), and none below. Its box is
  whole lines and every baseline is at the foot of a line, on the ruler, in any face, because the
  trim and the padding read the same `1ex`. Rounding the capital height up keeps the capitals inside:
  one line holds every step up to `h1`, whose capitals reach 0.705rem above its 2rem x-height
  against 1rem of padding (measured, Signika).
- **`ergo-min-trim` rounds to half lines** (`--ergo-space-6`): body text is half a line tall, and a
  step whose capitals pass half a line rounds to a whole one. In a box padded by half a line, its
  baselines are on the ruler.
- **A container owns its spacing.** `ergo-card` is half a line of padding on every side and one line
  below; empty, it is one line tall.

**Measured** on `/sink` and the card page at the phone and desktop tiers, in Chromium, WebKit and
Firefox 161 (the installed release, driven over WebDriver BiDi): every trimmed block whole lines,
every baseline within 0.001 of a line of the ruler (0.000 in Firefox), every capital inside its box.
Firefox's `1ex` resolves up to 0.018rem off Chromium's, which moves the padding, not the box. Two
cases are half a line off, as computed: every other baseline of a paragraph with 1.5-line leading,
and an `ergo-trim` paragraph in a card, offset by the card's half-line padding (`ergo-min-trim` puts
it on the ruler when the card starts on a line).

**Support.** `text-box` shipped on by default in Firefox 154, released 2026-08-18 (MDN's Firefox 154
release notes; Bugzilla 2050141), so all three engines trim. Firefox 161 has no
`text-wrap-style: pretty`, which `ergo-trim` sets only to repair Chromium. Without `text-box`,
neither the trim nor its padding applies: boxes stay on the lines, baselines where the face puts
them.

**Reversed.** The addendum above rejected the correction as padding inside each block, because text
sat at the foot of its line and a padded box looked heavier above its text. It is taken now because
padding keeps each block's correction inside its own box, so blocks compose by adding whole lines,
with no rule about their neighbours or the display mode. The look is the accepted cost.

**Rejected:**

- **The correction in margins,** as above: it depends on collapse and on the box before.
- **Padding split above and below,** letters centred in the box: every box is on the lines, no
  baseline is.
- **Padding to the element's own leading (`1lh`):** an `h1` or `h2`, with two-line leading, had its
  letters centred across the ruler line between its two lines.
- **One line for every step:** the `h1`'s capitals reached 0.205rem out of its box (measured).

**Accepted limitations:**

- **One box off the lines moves everything after it.** An `mb-6` on the last paragraph in a card
  (a utility beats the card's zeroed last margin) made the card 2.5 lines and put every card after
  it half a line off (measured).
- **Leading must be whole lines, and so must every box's height:** a one-line field (2.5rem), a
  table row or an image moves what follows.
- **Descenders hang below the box,** whose foot is the baseline, into the margin or the next
  block's padding.

**Contracts.** `Contract: baselines on the lines`, the spacing tests in `defaults.test.js` and the
card's contracts still hold the earlier model, and are to be rewritten to this one.

## Addendum (2026-12-13) — text elements trim by default

**Decision.** `p`, `h1`–`h6`, `li`, `dt`, `dd`, `figcaption` and `address` apply `ergo-trim-box`, so
their baselines sit on the lines unless an ancestor says otherwise. Three utilities set the trim for
a whole subtree, the nearest winning: `ergo-trim` (whole lines, the default), `ergo-trim-compact`
(half lines, for text in a box padded by half a line; it was `ergo-min-trim`) and `ergo-no-trim`.
`ergo-trim-box` makes any other box trim, such as a flex item, whose container the trim does not
reach. The switch is a custom property: unset, `var(--ergo-trim,)` is empty and the declarations
apply; `none` makes each one invalid, so each falls back to unset.

**Why.** Opting in block by block left the default page off the lines, and a page that wanted the
rhythm marked every paragraph. With the trim inherited, a page gets it from the element units and
turns it off where something keeps its own trims.

**Exceptions:**

- **Components opt their lists and titles out** (breadcrumb, nav list, pagination, tabs, dropdown
  items, the dialog's title, the divider), which measured the same with trimming on and off.
- **An `li` or `dd` holding a block stays untrimmed.** The trim cannot end its own text, so the block
  below would start off the lines by the face's descent, which CSS cannot compute. Its box is still
  whole lines, and the items after it land back on the lines (measured).

**Measured:** the switch behaves the same in Chromium, WebKit and Firefox 161, and the build keeps
the empty fallback intact. When the default landed, 947 baselines across the docs sat on a line or
mid-line at the phone tier and 533 did not (942 and 536 at the laptop tier); the misses sit below
demos spaced in quarter lines, which is the docs' to fix, not the trim's.

**Rejected:**

- **`ergo-trim` trimming only the element it is on:** a container could not turn the trim on or
  off below it.
- **A `data-ergo-trim` attribute,** like the defaults boundary: utilities are the library's way of
  setting a property for a subtree, and they need no rule per element.

## Addendum (2026-12-15) — the trim names its edge and its padding

**Decision.** The subtree utilities name both choices: the edge the text is trimmed to, `ex` or
`cap` (the `text-box-edge` keywords), and the lines its padding rounds to, `tall` (whole) or
`compact` (half). `ergo-trim` is `ergo-trim-ex-tall` and `ergo-trim-compact` is
`ergo-trim-ex-compact`; `ergo-trim-cap-tall` and `ergo-trim-cap-compact` are new. `ergo-trim-off`
and `ergo-trim-box` keep their names, and the text elements still trim to the x-height. The padding
is the lines that hold the capitals less the edge, so `ergo-trim-box` reads the edge's keyword and
its height from two custom properties the utilities set together.

**A cap trim draws the same box as an x-height trim.** The padding takes back what the trim takes
off, so only the content box moves: it starts 1.33–1.48 x-heights above the baseline instead of 1.
Measured on `p` and `h1`–`h6` in B612, B612 Mono, Signika, system-ui and Times New Roman, at the
desktop tier in Chromium and WebKit, at whole and half lines: every box height and baseline the same
within 1/64px. So the cap trim shows only where something reads the content box, such as a consumer's
own `padding-top` in place of the trim's, which then puts the box's top on the capitals rather than
under them.

**Accepted: the cap trim drifts further in a long flow.** Chromium and WebKit lay out in 1/64px, and
a block whose edge is not a whole number of those can come up one short; the x-height is often a
whole number, the cap height almost never. Over 140 one-line blocks, the drift was 0–0.94px for the
x-height trims and 0.94–1.88px for the cap trims in Chromium, 0.31–1.56px and 1.88–2.19px in WebKit,
and none in Firefox 161 (measured at the four tiers on the dev server).

**Rejected:**

- **One-letter edges (`x`, `c`):** a consumer reads the name, and CSS's keywords are `ex` and `cap`.
- **`-greedy` for whole lines:** greedy is the name of first-fit line breaking, the opposite of the
  pretty wrapping the trim sets, and the padding takes the fewest lines that hold the capitals, not
  the most.
- **`-eager`:** in code it means early, not large.
- **`-loose` and `-relaxed`:** Tailwind's leading names, which would say the line height changes.
- **Rounding the padding up to 1/64px** to stop the drift: over the same 140 blocks it overshot by
  up to 2.19px in Chromium and 2.0px in Firefox, which was exact, and left the x-height trim 0.31px
  off in WebKit.

## Addendum, 2026-12-23 — a heading has no margin

Half a line below a heading put everything after it between the lines, until another heading added
the second half: 10 of the 22 headings and paragraphs on the headings page, and 6 of 12 on the text
scale's (measured, Chromium, laptop tier). The text now starts on the next line, as a lede does under
its page's title, and the ruler and its tests need no mid-lines.

**Rejected: one line below.** It keeps the lines too, but equals the space above the heading, so the
heading belongs to neither block.

## Addendum, 2026-12-23 — a box gives back the half line compact text saves

A compact block is half a line short of whole lines, so a card of one was 1.5 lines tall and the
second paragraph in a card was half a line off (measured, Chromium, laptop tier). `ergo-card` and
`ergo-region` apply `ergo-trim-rest`, and each compact block in them pads below by what it saves
above. The cost is a line under the last baseline against half a line over the first capitals.

- **Not in every compact block:** outside such a box the half-line box is the point; the docs index
  is laid out with it.
- **Not a margin on the card:** it would fix a card of one block only, and none in a grid.
- **Open:** text whose capitals pass half a line, such as an `h3`, takes a whole line in compact, so
  in such a card its box is whole lines but its baseline is half a line off.

**A figure has no gap above its caption.** The 1rem gap was a third of a line; the caption's trim
already leaves about half a line above its capitals.
