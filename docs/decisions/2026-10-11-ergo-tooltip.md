# ergo-tooltip

## Decision

`ergo-tooltip` is a `popover="hint"` shown by `interestfor` on a button or link. The trigger's
`aria-describedby` points at it (or `aria-labelledby`, on an icon button), and it has
`role="tooltip"`. Where the browser has no `interestfor`, `initTooltips()` from `ergoui/utils` shows
it with listeners on the same timings; where it has, the function does nothing.

- **Colours:** inverse, `--ergo-on-surface` behind `--ergo-surface` text.
- **Placement:** `position-area: self-block-start span-all`, `flip-block` as the fallback: above the
  trigger and centred on it, below when there is no room above. Equal inline margins of
  `--ergo-space-2` keep it a gutter clear of the side of the screen. No arrow.
- **Text:** the sm step of the type scale, `calc(5 / 6 * 1rem)`, with that step's leading,
  `--ergo-space-5`. At most `--ergo-tooltip-max-width` wide (16rem).
- **Behaviour (native or fallback):** shows after 500ms of hover or keyboard focus, stays while the
  pointer is on it, hides 250ms after the pointer or focus leaves, and Esc hides it at once.

## Rationale

**The platform does it where it can.** Chromium's `interestfor` already does everything a tooltip
needs: the delays, keyboard focus as well as hover, staying while the pointer crosses onto it, Esc,
one hint at a time. The fallback exists for WebKit, which has neither `interestfor` nor
`popover="hint"` (it treats the value as `manual`). It copies Chromium's timings (500ms and 250ms,
`interest-delay: normal`), so a page behaves the same in both, and the contracts run the same
behavioural claims against both paths. As the platform catches up the fallback switches itself off;
nothing in the markup changes.

**The roles and relationships are in the markup, because they are true without script.** This is
not an exception to [aria-roles-from-behaviour](./2026-08-09-aria-roles-from-behaviour.md).
`aria-describedby` and `aria-labelledby` name content, and a screen reader reads a description or a
name whether or not it is showing. `role="tooltip"` promises no keyboard model. Nothing here
announces behaviour that might not exist.

**WCAG 1.4.13.** Content shown on hover or focus must be dismissible without moving the pointer or
focus (Esc), hoverable (the pointer can move onto it without it closing), and persistent (it stays
until the reader leaves or dismisses it). The native path does all three; the fallback does them on
purpose, and the unit tests and contracts hold each one. In the fallback Esc is taken at capture and
prevented, so one press closes the hint and not also a dialog the trigger sits in, as the native hint
behaves.

**Inverse colours.** A hint has to stand off whatever is under it, which may be any surface or
another popover. The text token is held to 4.5:1 against every surface, so a hint painted in it
stands off all of them by at least that, in both schemes, and its own text (the surface token) reads
at the same ratio. It also looks unlike a menu or a card, which are interactive, as a hint is not.
Forced colours paints the background as Canvas, so the border is transparent for forced colours to
repaint, as on the dialog.

**`span-all`, not `center`.** With `center` the position area is only as wide as the trigger, so a
hint wider than its button overflows every position, the flipped one included. The browser then
keeps the first, and at the top of the screen the hint covered its own button: measured in both
engines. Across the whole width, `normal` alignment still centres it on the anchor (`anchor-center`),
and the flip works. When it would run off the side the browser shifts it along, and the equal inline
margins are the gutter it keeps there.

**No arrow.** CSS cannot yet tell which fallback is in use, so an arrow drawn below the hint still
points down after it flips below the trigger, away from it. The gap and the nearness already say
which button it belongs to.

**The small step, by ratio to the root.** A hint is a short read, so the step at the Critical Print
Size floor (sm, 5u) suits it. It is sized from the root, not from where the trigger sits: it is chrome,
not part of the text around it, and a hint inside a heading should not be heading-sized. The leading
is that step's five grid steps, so the leading ledger holds it.

## Consequences

- **Touch shows nothing.** There is no hover, and the fallback ignores touch pointers. Chromium may
  show a hint on a long press. The description is read to a screen reader either way, and nothing
  anyone needs may be only in a hint.
- **The trigger must be focusable.** `interestfor` is for buttons and links; a hint on a `<span>`
  would be unreachable by keyboard, so the docs require a button or a link.
- **No interactive content inside.** A reader could not reach it before it closed.
- **In WebKit the fade-out does not play** (no `overlay`), as with every top-layer element there.
- **The fallback reads the triggers once.** Content added later needs `initTooltips()` again.

## Alternatives Considered

**A JavaScript tooltip in every browser.** Rejected: the native path is better where it exists
(long press on touch, the reader's own delay preferences as they arrive), and it removes the script
from the page there.

**The raised surface with a border, like the dropdown.** Rejected: it looks like something to
interact with, and inverse already stands off every surface without a border.

**An arrow.** Rejected: it points the wrong way after a flip.

**Sizing by ratio to the trigger's text (`em`).** Rejected: a hint in a heading would grow with the
heading, and the fixed leading would no longer fit it.

---

## Addendum (2026-12-03) — the tooltip is body text

It was the `sm` step (5/6 rem) with that step's leading, as chrome. A tooltip is read, and being
supplementary is not a reason to be smaller, which is now the bar for anything below body (see the
2026-12-03 addendum on
[element-defaults-on-the-type-scale](./2026-08-10-element-defaults-on-the-type-scale.md)). It is 1rem
with body leading (`--ergo-space-6`), whatever the trigger's size.
