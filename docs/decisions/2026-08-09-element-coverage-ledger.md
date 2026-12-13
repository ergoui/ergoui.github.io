# Element defaults split by HTML content category, with an opt-out ledger

## Decision

`defaults.css` is split into files named for the HTML specification's own content categories, and
every rendered HTML element must be either **styled** or **listed in `OPT_OUT` with a stated
reason**. `e2e/element-coverage.test.js` enforces both directions.

## Rationale

The library claimed "ergonomic defaults for all HTML elements". Measured, it covered **48 of ~103**.
Embedded content was at **0 of 13** — there was no `img { max-width: 100% }` anywhere in a library
whose stated purpose includes not overflowing its container.

The claim had been false for a long time and nothing could have caught it, because there was no list
to check against. A single `defaults.css` has no shape: an element that is absent is
indistinguishable from an element that was considered and skipped, and both are indistinguishable
from an element nobody thought of.

**The file split is the point.** Named for the spec's categories, an unstyled element becomes a gap
in a known list rather than an absence with nowhere to be noticed. Someone opening `embedded.css`
and finding four of thirteen elements sees a hole; someone scrolling a 400-line `defaults.css` sees
nothing at all.

Current state: **70 styled, 33 deliberately unstyled, against an inventory of 103.**

The three numbers are stated together on purpose. The counts had drifted to "70 styled and 32
unstyled" in both CLAUDE.md and ROADMAP.md — a pair that does not sum to the inventory, which is the
only reason the error was visible at all.

## Architecture

### `rhythm.css` is the de facto ledger

It is separate from the category files because it is the only place the set of block-level elements
is enumerated:

```css
p,
blockquote,
pre,
figure,
dl,
ol,
ul,
menu,
table,
details,
address,
form,
fieldset {
	margin-bottom: 1em;
}
```

An element missing there has no vertical rhythm however thoroughly it is styled elsewhere. That
makes the list worth reading as a checklist rather than as one rule among many.

### `OPT_OUT` carries reasons, and the test checks both directions

Every rendered element must be one or the other; **no element may be both**; and a typo in the
opt-out list cannot excuse anything, because an entry naming an element that does not exist is
itself a failure. Without that last check the ledger would be trivially defeatable by misspelling.

Two opt-outs are worth naming because the covering rule would be **worse than nothing**:

- **`q`** — the UA picks locale-correct quotation marks from `lang`. Setting `quotes` replaces that
  with one hardcoded convention, so styling it makes the element wrong in every locale but one.
- **`time`** — a machine-readable carrier with no visual role, like `data`.

The rest are opted out for ordinary reasons (no rendered box, deprecated, UA-owned), each stated.

### The ledger is not an effect test

`element-coverage.test.js` proves every element has been _considered_, and that each authored
declaration survives into the built CSSOM. It does **not** prove any rule works. That question
belongs to `contracts.test.js`.

The split earned its keep immediately: the entire embedded category shipped with all 350 e2e tests
passing, because the docs site contained no `img`, `video`, `ins` or `tfoot` for a snapshot to
notice. A ledger derived from a _spec inventory_ catches what a suite derived from _the pages that
happen to exist_ cannot.

## Consequences

- **The claim in README and CLAUDE.md changed from "all HTML elements" to a measured count.** The
  fix was to make the claim true and checkable, not to soften the wording.
- **Adding an element to the library now has a second step**: style it, or opt it out with a reason.
  This is the intended friction.
- **`OPT_OUT` reasons will age.** "Deprecated" and "no rendered box" are stable; "UA-owned" is a
  judgement that a future spec change could invalidate. Nothing currently re-checks them.
- **The `defaults/` spec routes no longer match the CSS files they document.** `text/`, `inline/`,
  `code/` and `tables/` are named for files that were split. See below.

## The route names are accepted debt, not a pending rename

`text/`, `inline/`, `code/` and `tables/` are **not** a rename waiting to happen. The old `text`
page's content now belongs to two files and `inline`'s to four, so reconciling them means re-splitting
page content and regenerating every snapshot underneath — not moving directories.

Left deliberately rather than done badly. `edits/` and `embedded/` are named for their CSS files,
which is where the naming should end up.

Recording this as an accepted limitation rather than a TODO, because a TODO implies someone intends
to do it soon and nobody does.

## Alternatives Considered

- **Keep one `defaults.css` and add the missing elements.** Fixes today's count and rebuilds none of
  the machinery that keeps it true. The count would drift again the first time an element was added
  to the spec or forgotten in review, and there would again be no way to notice.
- **Split by ErgoUI's own categories** (text, controls, media, structure). More intuitive to read and
  worse at the job: a category boundary the library invents is a boundary the HTML spec will not
  respect, so "is anything missing?" becomes unanswerable again. The spec's categories are the only
  ones with an authoritative membership list.
- **Assert coverage in `contracts.test.js` rather than a separate file.** Rejected to keep the two
  questions apart. "Has this been considered?" and "does this rule work?" fail for different reasons
  and are fixed by different people; mixing them makes a red suite ambiguous.
- **Generate the element inventory from a published source at test time.** Removes the hand-maintained
  list, and makes the suite depend on a network fetch and on someone else's parsing of the spec. A
  checked-in inventory that a human updates is auditable in review; a fetched one is not.

### 2026-08-10: 71 / 32

`body` moved from the opt-out list to the styled side when leading was put on the spacing scale. It
had been opted out on the grounds that `theme.css` owns the document surface, which is still true —
what it now carries is the leading every paragraph inherits, which had been silently borrowed from
Tailwind's preflight and was absent without it. See
[the named-leading-tokens addendum](./2026-02-23-named-leading-tokens.md).

### 2026-10-12: rhythm moves into each element (built the same day)

[granular-opt-in-and-opt-out](./2026-10-12-granular-opt-in-and-opt-out.md) makes every element a unit
a project can import on its own. A unit has to carry everything its element needs, so each block
element's margin moves out of `rhythm.css` and into its unit, from the same token. `rhythm.css`
then no longer exists, and neither does its role as the list of block elements. The list of every
element stays where it already is, in `element-coverage.test.js`, and the rendered-rhythm contract
still measures each block element.

The split by the specification's content categories survives as aggregate entry points
(`ergoui/elements/tabular` and so on), so "is anything missing?" is still answered against the
spec's lists.
