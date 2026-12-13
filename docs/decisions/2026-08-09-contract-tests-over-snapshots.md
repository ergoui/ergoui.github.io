# Contract Tests Over Snapshots

## Decision

Every claim the library makes in its documentation is asserted as a **computed value** in
`e2e/contracts.test.js`. Snapshots remain, but are demoted to a backstop: they catch unintended
visual drift, and they are never the primary evidence that a documented behaviour works.

## Rationale

Phase 0 began with an audit that found four bugs in the built CSS:

- `ergo-font-*` had never applied a font-family. `font-family: *, sans-serif` shipped with a literal
  asterisk and was dropped as invalid.
- `<select>` rendered with no dropdown arrow. A `light-dark()` polyfill needed a `color-scheme`
  declaration that appeared nowhere in the codebase.
- The type scale divided by `ascent + |descent|` instead of `unitsPerEm`, so rendered x-height was
  11–48% high depending on the font — destroying the cross-font matching the scale exists for.
- Every form control border failed WCAG 1.4.11, measuring 1.55–2.02:1 against a required 3:1.

**All four were live while 82 snapshots and 240 E2E tests passed.**

That is not a gap in coverage. It is what snapshot testing does. A snapshot records what rendered on
the day it was taken and asserts that it renders that way again. It has no access to what was
_supposed_ to render, so it ratifies bugs with exactly the same confidence it ratifies correct
output. The select snapshots encoded a control with no arrow. The typography snapshots encoded the
wrong font. Both were green, and both were wrong, and the suite could not have told anyone.

Worse, a passing suite of this shape is actively misleading — it converts "we do not know" into "we
checked", which is the more dangerous of the two states.

The tolerance compounded it. At `maxDiffPixelRatio: 0.01`, the select page's 1920×3054 baseline
permitted 58,636 differing pixels; the missing arrow covers ~352. The suite was roughly 166× too
coarse to notice an entire UI affordance appearing or disappearing.

## Architecture

Contract tests assert computed values, in a real browser, against the production build:

| Claim                                 | Assertion                                                       |
| ------------------------------------- | --------------------------------------------------------------- |
| `ergo-font-Roboto` applies Roboto     | computed `fontFamily` matches `/Roboto/`                        |
| The type scale is x-height anchored   | canvas-measured x-height within 2% of target, per font per step |
| `ergo-text-*` works standalone        | resolves from `:root` fallbacks, not by silent inheritance      |
| `<select>` has an arrow               | computed `backgroundImage !== 'none'`                           |
| Control borders meet 1.4.11           | composited border vs. backdrop ≥ 3:1                            |
| Touch targets meet `--ergo-touch-min` | measured bounding box of the label, not the control             |
| Dialogs are labelled                  | non-empty accessible name; a dangling `aria-labelledby` fails   |
| Palette hexes match their source      | rendered `backgroundColor` vs. the hex the spec page prints     |

Three properties matter more than the specific list:

**Written first, and confirmed red.** A test that has never failed has not been shown to test
anything. Each stage's new contracts were run against the previous implementation before it was
replaced — Stage 5 confirmed 13 of 15 red, and the two that passed are deliberate guards against
over-correction, which is recorded rather than hidden.

**Preconditions against vacuous passes.** Several of these tests can pass by testing nothing: a
selector that matches no elements, a filesystem walk that returns an empty list, a click that
silently failed. Each such test asserts its own premise first. This is not hypothetical — during
Phase 0 a stylesheet walk found 45 rules in a 49KB stylesheet and was reported as passing, because
`CSSStyleRule` exposes an _empty_ `cssRules` list for CSS nesting and the recursion discarded every
style rule.

**The failure message carries the diagnosis.** Contract failures state the measured value, the
expected value, and the mechanism — including, where two causes are indistinguishable to the test,
that they are indistinguishable.

## Consequences

- Documentation claims are executable. A claim with no contract is a claim nobody is checking, and
  that is now visible rather than assumed.
- `maxDiffPixelRatio` tightened to `0.0005`. This immediately caught a page whose baseline had never
  been regenerated after an edit — 738 differing pixels had passed silently under the old threshold
  while the snapshot showed superseded text.
- Contracts run in **WebKit** as well as Chromium. `:has()`, `color-mix()`, `light-dark()`, `:modal`,
  `scrollbar-gutter` and `@starting-style` are all load-bearing, and one engine cannot vouch for any
  of them.
- The axe audit covers every route, derived from the filesystem rather than hand-listed. A curated
  list of 12 of 38 routes had left 20 routes with serious contrast violations unexamined.

## What this does not fix

Contract tests assert what the library _claims_. They are silent on claims nobody thought to make,
and they cannot tell you a claim is the wrong claim to make. Phase 0 found several defects that no
contract would have caught — a visual angle repeated in four files with four different values, a
citation that did not exist, a token documented as adaptive that could not adapt. Those were found by
reading the code against the documentation and measuring, and nothing here replaces that.

Nor do they cover what the tooling cannot reach. axe cannot evaluate non-text contrast,
`::placeholder`, or `aria-dialog-name` on a native `<dialog>`; Playwright cannot emulate device
orientation in any engine. Those gaps are recorded at each site rather than left to be rediscovered.

## Alternatives Considered

- **Tighten the snapshot tolerance and keep snapshots primary.** Necessary but not sufficient. Even
  at zero tolerance a snapshot cannot distinguish "correct" from "unchanged", which is the actual
  failure. The tolerance was tightened _as well_.
- **Visual regression review by a human on every diff.** Does not scale, and the four bugs were all
  visible on screen the whole time. They survived because nobody was looking for them, not because
  they were invisible.
- **Unit-test the CSS by parsing source.** Tests the input, not the output. Three of the four bugs
  were transformations applied _by the build_ — Tailwind dropping an invalid declaration, Lightning
  CSS emitting a polyfill without its variables. Only the built, rendered result exposes them.

## Addendum (2026-12-13) — snapshots are a local tool, with no committed baselines

**Decision.** One suite, `e2e/snapshots.test.js`, walks every stable route and takes it in light and
dark at every tier, plus the few states set up in `e2e/snapshots.config.js`, filing each shot under
the page's URL. It is out of the default run and its baselines are git-ignored:
`npm run snapshots:record` before a change, `npm run snapshots:compare` after. Shots leave out the
ruler, breadcrumb and pager, which have shots of their own on one page.

**Why.** The per-page snapshot tests named their folders by hand, so the names drifted from the
URLs, 11 of 57 routes had no light snapshot, and stale files piled up, because Playwright never
deletes one. Every shot carried the chrome, so one pager change rewrote 100 files, and approving
them was not review. While the design changes daily, committed baselines cost more than they catch.

**Not committed baselines with a ledger** that fails on a stale or missing file: built and run (232
files, 115MB in git), then set aside for that cost. Reverting the commit that untracked the tree
brings it back once the design settles.
