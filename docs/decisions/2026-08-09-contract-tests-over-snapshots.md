# Contract tests over snapshots

Decided 2026-08-09, last revised 2026-12-13.

## Decision

Every claim the documentation makes is asserted as a computed value, in a real browser, against the
production build. Snapshots are a local before-and-after tool with no committed baselines, never
evidence that something works.

## Why

- **A snapshot records what rendered, not what should have,** so it ratifies a bug as confidently as
  correct output. An audit found four bugs live while every snapshot and end-to-end test passed: a font
  utility that never applied a font, a select with no arrow, x-heights 11–48% too high, and control
  borders at 1.55–2.02:1 against WCAG 1.4.11's 3:1.
- **Tolerance hid them too:** the select page allowed 58,636 differing pixels, and the arrow covers
  about 352.
- **A new contract must be seen to fail first, and must check its own premise.** One stylesheet walk
  read 45 rules of a 49KB file and passed.

## Rejected

- Not a tighter tolerance alone, because even at zero a snapshot cannot tell "correct" from
  "unchanged".
- Not human review of every diff, because the four bugs were on screen the whole time.
- Not tests that parse the CSS source for effects, because three of the four bugs were made by the
  build.
- Not committed baselines, built and set aside: while the design changes daily they cost more than they
  catch (115MB in git, and one pager change rewrote 100 files). Revisit once the design settles.

## Costs

- Contracts are silent on claims nobody made, and on whether a claim is right. Four files once
  gave four values for one visual angle; only reading and measuring found it.
- Tools have blind spots: axe does not evaluate non-text contrast, placeholders or a native dialog's
  name, and Playwright cannot emulate device orientation.
