# Architecture Decision Records

A record of decisions that were **not obvious**, together with what they cost and what was rejected.

## Why these exist

Code shows what was decided. It does not show what else was considered, what evidence settled it, or
which parts are load-bearing versus incidental. Without that, a later reader has two bad options:
treat every existing choice as sacred, or undo it and rediscover the reason the hard way.

The specific failure these guard against is a decision being silently reversed by someone who could
not see it was a decision. `color-scheme: light` looks like an oversight until you know that
`light dark` was rejected on purpose. The uneven eigengrau ramp looks like sloppiness until you know
even steps were tried and are the reason there was no usable surface.

## When an ADR is required

The practice has now lapsed **twice**.

The first time, nothing was written between 2026-02-23 and 2026-08-09, while the grayscale palette
was replaced, the docs routes were reorganised, and the component naming convention was set. Those
went into ROADMAP.md's "Resolved decisions" list instead, which records _what_ without _why_.

The second time is the one worth studying, because the rule below already existed. Phase 3 shipped
five components and the element-coverage restructure without a single record; the reasoning went
into CLAUDE.md, at length and accurately. That is a better failure than the first one — the _why_
survived — but it is still a failure, because CLAUDE.md is written for whoever is working now and an
ADR is written for whoever arrives later. The three records dated 2026-08-09 covering
`element-coverage-ledger`, `aria-roles-from-behaviour` and `navigation-underline-inversion` were
written in a housekeeping pass afterwards, not at the time.

**The lesson from the second lapse: writing the reasoning down somewhere is not the same as writing
a record.** If the reasoning is good enough to explain at length in CLAUDE.md, that is itself the
signal that it meets the bar below. Check this list when a phase closes, not only when a decision
feels hard.

The first lapse happened because no rule said when to write one. So:

**Write an ADR when any of these is true.**

- A future reader would reasonably assume the code is wrong. (`color-scheme: light`, the uneven
  lightness ramp, `max-width: 90dvw` overriding a base rule.)
- The decision constrains later work. (Contract tests over snapshots; one CSS file per component.)
- A plausible alternative was rejected for a reason that is not visible in the result.
- A published claim rests on reasoning rather than a citation. Say so explicitly, and say what would
  falsify it — see the working hypothesis in `tokens.css`, and the addendum on
  `2026-02-22-root-font-scaling.md`.
- A limitation is being accepted rather than fixed. Record the limitation, not just the fix.

**Do not write one for:** a bug fix with no design content, a rename, or anything already fully
explained by a comment at the site.

**Amend, do not duplicate.** When a decision revises an earlier one, add a dated addendum to the
original ADR rather than writing a new one that restates it. Two documents describing one decision
will drift, and the drift is invisible until someone acts on the stale copy. Phase 0 Stage 2's
typography corrections are addenda for this reason.

## Format

Existing records use: **Decision**, **Rationale**, **Architecture**, **Consequences**,
**Alternatives Considered**. Not every section is mandatory, but _Alternatives Considered_ usually
carries the most value per line — it is the part that cannot be reconstructed from the code.

Filename: `YYYY-MM-DD-kebab-case-title.md`, dated when the decision was made.

## Records

| Date       | Record                                                                                   | Subject                                                                                                                                                                                                                                                                                                                                         |
| ---------- | ---------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-02-21 | [typography-scale-design](./2026-02-21-typography-scale-design.md)                       | x-height anchored scale from Critical Print Size. **2 addenda.**                                                                                                                                                                                                                                                                                |
| 2026-02-22 | [breakpoint-system](./2026-02-22-breakpoint-system.md)                                   | Device tiers by viewing distance; dual-axis tablet check                                                                                                                                                                                                                                                                                        |
| 2026-02-22 | [root-font-scaling](./2026-02-22-root-font-scaling.md)                                   | rem as a stand-in for visual angle — so the root belongs to the calibration, not the reader. **3 addenda.**                                                                                                                                                                                                                                     |
| 2026-02-22 | [orientation-detection](./2026-02-22-orientation-detection.md)                           | Screen Orientation API + Safari backoff polling                                                                                                                                                                                                                                                                                                 |
| 2026-02-22 | [focus-ring-box-shadow](./2026-02-22-focus-ring-box-shadow.md)                           | `box-shadow` over `outline`. **2 addenda — the dark gap kept; forced colours found and fixed.**                                                                                                                                                                                                                                                 |
| 2026-02-23 | [named-leading-tokens](./2026-02-23-named-leading-tokens.md)                             | Leading tokens. **Superseded in part.**                                                                                                                                                                                                                                                                                                         |
| 2026-08-09 | [contract-tests-over-snapshots](./2026-08-09-contract-tests-over-snapshots.md)           | Assert computed values; snapshots a local before-and-after tool                                                                                                                                                                                                                                                                                 |
| 2026-08-09 | [color-scheme-light](./2026-08-09-color-scheme-light.md)                                 | `light` not `light dark`, and the `Canvas` consequence                                                                                                                                                                                                                                                                                          |
| 2026-08-09 | [eigengrau-lightness-distribution](./2026-08-09-eigengrau-lightness-distribution.md)     | Non-uniform L; derived chroma. **1 addendum — read in reverse for dark.**                                                                                                                                                                                                                                                                       |
| 2026-08-09 | [element-coverage-ledger](./2026-08-09-element-coverage-ledger.md)                       | Split by HTML content category; every element styled or opted out. **Addendum — rhythm moves into each element (built 2026-10-12).**                                                                                                                                                                                                            |
| 2026-08-09 | [aria-roles-from-behaviour](./2026-08-09-aria-roles-from-behaviour.md)                   | Roles added by the code that implements them, not by the markup                                                                                                                                                                                                                                                                                 |
| 2026-08-09 | [navigation-underline-inversion](./2026-08-09-navigation-underline-inversion.md)         | Nav links drop the resting underline; why that is not a contradiction                                                                                                                                                                                                                                                                           |
| 2026-08-09 | [spacing-scale-in-rem](./2026-08-09-spacing-scale-in-rem.md)                             | rem-only spacing/radius, bridged to Tailwind `--spacing`; no em in scales                                                                                                                                                                                                                                                                       |
| 2026-08-10 | [element-defaults-on-the-type-scale](./2026-08-10-element-defaults-on-the-type-scale.md) | Heading sizes from the scale as font-independent ratios. **2 addenda — one reverses "absolute", one withdraws the reader argument.**                                                                                                                                                                                                            |
| 2026-10-10 | [rendered-vertical-rhythm](./2026-10-10-rendered-vertical-rhythm.md)                     | Rhythm measured on rendered boxes; inline runs a step less leading; hairlines paid in padding. **Addenda — every box is whole lines and the trim pads above, putting baselines on the ruler (2026-12-12); text elements trim by default (2026-12-13).**                                                                                         |
| 2026-10-10 | [semantic-token-layer](./2026-10-10-semantic-token-layer.md)                             | Tokens declared per scheme, not via `light-dark()`. **7 addenda — first consumers; muted becomes a position; `system` and the utilities; the roles; info; the docs follow the OS; the first theme preset, moleskine, which the docs wear.**                                                                                                     |
| 2026-10-10 | [viridis-is-for-data](./2026-10-10-viridis-is-for-data.md)                               | Viridis encodes data only; hue moves with lightness, so no role colour can come from it                                                                                                                                                                                                                                                         |
| 2026-10-11 | [hue-families](./2026-10-11-hue-families.md)                                             | Twelve one-hue families on the 15° grid at eigengrau luminance; chroma-maxed with a P3 tier, pale stops capped; the roles. **Addendum — info at 225.**                                                                                                                                                                                          |
| 2026-10-11 | [ergo-alert](./2026-10-11-ergo-alert.md)                                                 | Removed 2026-12-12. Role tokens for panel, bar and title; the bar is a border (forced colours); status in words, no generated label; no role, chosen by how the alert arrives; bare class is a note                                                                                                                                             |
| 2026-10-11 | [ergo-drawer](./2026-10-11-ergo-drawer.md)                                               | A modal dialog against an edge; a touch target of page always showing; safe areas; no `:dir()`, because the build rewrites it as a language list; the slide is a logical margin                                                                                                                                                                 |
| 2026-10-11 | [ergo-dropdown](./2026-10-11-ergo-dropdown.md)                                           | A disclosure without script, a menu only through `initDropdown()`; `self-` position-area keywords, because a popover's containing block is the page; a 3:1 edge                                                                                                                                                                                 |
| 2026-10-11 | [ergo-tooltip](./2026-10-11-ergo-tooltip.md)                                             | `popover="hint"` + `interestfor`, with a fallback on the same timings where it is missing; WCAG 1.4.13 in both paths; inverse colours; `span-all`, because `center` cannot flip                                                                                                                                                                 |
| 2026-10-12 | [ergo-divider](./2026-10-12-ergo-divider.md)                                             | A label between two drawn rules on the element the label already is; no `role="separator"` (it hides the label); the vertical `hr` drawn from `aria-orientation`; one rule colour, the `hr` included. **Addendum — the `hr`'s colour and thickness from a theme, centred (2026-12-13).**                                                        |
| 2026-10-12 | [ergo-badge](./2026-10-12-ergo-badge.md)                                                 | One size, relative to the text, a grid step less leading so the line keeps its height; round ends so it is not a button's twin; the bare badge borrows the text's colour; status badges are role pairs; no accent                                                                                                                               |
| 2026-10-12 | [ergo-avatar](./2026-10-12-ergo-avatar.md)                                               | Removed 2026-12-12. The picture is a background painted over the initials, not an `<img>` (WebKit draws a broken-image icon over a failed one); default size a touch target, small `1lh`; the edge over the picture; never read as initials                                                                                                     |
| 2026-10-12 | [ergo-card](./2026-10-12-ergo-card.md)                                                   | An edge on every card, in the divider colour, drawn over the content; no flat variant; regions in a flex column so footers line up; the title the same at every level; the whole card as one link by stretching the title's link                                                                                                                |
| 2026-10-12 | [granular-opt-in-and-opt-out](./2026-10-12-granular-opt-in-and-opt-out.md)               | Each way of integrating is an import entry point: infrastructure (inert), the page, and 59 element units; a `data-ergo-defaults` boundary; components depend on infrastructure only; no `!important` inside a layer. **Addendum — as built: the boundary is a selector condition, not `@scope`, whose proximity beat a consumer's later rule.** |

Addenda are marked because they change what the original concluded. Read the whole file, not the
first section.
