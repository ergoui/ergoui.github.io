# Links drop their underline inside a navigation landmark

## Decision

`ergo-nav-list` and `ergo-pagination` render their links **without** a resting underline. The
underline returns on hover; the focus ring covers keyboard.

Everywhere else in the library the opposite rule holds, and holds strictly: a solid underline means
"link" and nothing else may wear one.

## Rationale

The two rules look contradictory and are not. They answer different questions.

**Outside a navigation landmark**, `--ergo-link-color` defaults to `inherit`, so a link is the same
colour as the text around it. The underline is then the _only_ thing marking it — which is why
`ins` is doubled, `abbr[title]` dotted and `u` wavy, and why `contracts.test.js` asserts all three
differ from the link's computed `text-decoration-style`. Take the underline away there and the link
becomes invisible, failing WCAG 1.4.1 outright.

**Inside a navigation landmark** none of that applies. The items are discrete block-level targets in
a list of targets, inside a `<nav>`, each meeting `--ergo-touch-min`. The layout carries the
affordance: nothing about a full-width row in a vertical list of full-width rows reads as body text
that happens to contain a link.

WCAG 1.4.1's concern is explicitly links **within blocks of text** — the case where a reader must
distinguish link from prose on a line. A nav list is not a block of text. The success criterion is
not being waived; it does not apply.

Underlining every item in a ten-item sidebar also has a real cost. Ten stacked underlines read as
rules dividing the list into sections, which is a structural claim the markup does not make.

## Architecture

Both components restore `text-decoration: underline` on `:hover`, so the affordance is one pointer
movement away and never permanently absent. Keyboard users get the focus ring, which is a stronger
signal than an underline.

`ergo-breadcrumb` is deliberately **not** in this list. A breadcrumb is a single horizontal run of
text with separators between the items — much closer to prose than to a list of block targets — so
its links keep their underlines.

`breadcrumb.css` does contain one `text-decoration: none`, and it is **not** this exception.
It is scoped to `[aria-current]`, the end of the trail — an item that is not a link to anywhere,
marked by weight and the dropped underline so that sighted users see what `aria-current` announces.
Removing the underline from a non-destination is the same rule as everywhere else, applied
correctly: only links wear one.

## Consequences

- **The strict rule stated under Element Defaults is now conditional**, and the condition has to be
  stated wherever the rule is. A reader who finds `text-decoration: none` in `nav-list.css` with no
  explanation has every reason to file it as a violation of the library's own stated rule.
- **New navigation components must decide explicitly** which side they are on. The test is whether
  the component's own layout distinguishes its links from surrounding text without help. Sidebar and
  pagination: yes. Breadcrumb: no.
- **Contracts assert the hover restoration**, not just the resting state — a component that dropped
  the underline and never brought it back would satisfy a resting-state-only assertion.

## Alternatives Considered

- **Keep underlines everywhere, no exception.** The consistent position, and defensible. Rejected
  because it makes a ten-item nav list read as a table with rules, and because it applies a criterion
  about prose to something that is not prose.
- **Drop the underline in nav and add a colour difference instead.** Fails 1.4.1 harder, not less:
  colour alone is exactly what that criterion prohibits. It would also collide with Phase 2, where
  the nav's colour becomes a semantic token.
- **Drop it in `ergo-nav-list` only, keep it in `ergo-pagination`.** Considered because pagination is
  a horizontal row and so slightly more prose-like. Rejected: the page targets are square-ish blocks
  with `min-width` and `min-height` both at `--ergo-touch-min`, which is as far from a run of text as
  the sidebar is.
- **Underline on rest, remove on hover.** Inverts the feedback direction for no benefit — hover
  should add signal, not remove it.

## Note

This is the first rule in the library whose correct application depends on the _containing
landmark_ rather than on the element. That is worth watching: if a second such rule appears, the
pair probably wants a shared vocabulary ("in-flow" vs "target-list" contexts) rather than two
independent exceptions each explained at its own site.
