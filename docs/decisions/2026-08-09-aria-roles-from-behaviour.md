# ARIA roles are added by the code that implements them

## Decision

A component whose ARIA roles describe **behaviour** does not carry those roles in its markup. The
markup is a working, honest, unenhanced document; `initTabs()` adds `role`, `aria-selected`, roving
`tabindex` and panel visibility at enhancement time, and removes them on release.

This is the pattern for every JavaScript-backed component from here on, not a detail of `ergo-tabs`.

## Rationale

The unenhanced markup is a `<ul>` of in-page links above the `<section>`s they point at:

```html
<div class="ergo-tabs">
	<ul class="ergo-tabs-list">
		<li><a href="#overview">Overview</a></li>
		<li><a href="#install">Install</a></li>
	</ul>
	<section class="ergo-tabs-panel" id="overview">…</section>
	<section class="ergo-tabs-panel" id="install">…</section>
</div>
```

With no script, that is a table of contents: every link works, every panel is readable, nothing is
hidden. It degrades to something useful because it _is_ something useful.

Put `role="tab"` in that markup and the degraded state stops being honest. A screen reader announces
a tab — which carries a specific promise: arrow keys move between tabs, the tablist is one tab stop,
selecting one changes a panel. None of that exists until the script runs. The user is told the page
has a keyboard model it does not implement, and the failure is silent: there is no error, just
controls that do not respond the way they were announced.

**A plain list of links is worse-looking and better-behaved.** That is the trade, and it goes to
correctness rather than taste: a wrong role is a false statement to assistive technology, where a
missing role is only a missing affordance.

## Architecture

`initTabs(container)` returns a release function. Every attribute it writes is listed in `MANAGED`
and saved before being overwritten, so release restores the exact pre-init markup rather than
stripping attributes.

Restoring rather than stripping matters for the same reason it does in
`initOrientationExtended()`: what was in the markup before init is the **documented no-JS fallback**.
Deleting it leaves the page worse than it started, which turns teardown into a downgrade.

Selection is styled from `aria-selected`, never from a parallel class the script also maintains. One
source of truth means the tab that looks selected is the tab announced as selected; with two they
drift, and the drift is invisible to anyone testing only one of the two channels.

### `role="presentation"` on the `<li>`s

`tablist` requires `tab` children and `tab` requires a `tablist` parent. The `<li>` wrappers sit
between them and break both relationships at once — axe reports `aria-required-children` on the list
and `aria-required-parent` on every tab, two **critical** violations.

`initTabs()` flattens them during enhancement and restores them on release. The `<li>` stays in the
markup because the unenhanced state is a genuine list, and that is what makes it a usable table of
contents.

This was found by the filesystem-derived accessibility audit the moment the route existed — not by
review, and not by any snapshot. It is the clearest evidence so far for deriving `PAGES_TO_AUDIT`
from the filesystem rather than from a hand-maintained list.

## Consequences

- **A consumer cannot get the tabs pattern from CSS alone.** `ergo-tabs` is the first component here
  that needs JavaScript, and the CSS is explicitly not sufficient. `tabs.css` styles
  `[aria-selected='true']`, which never matches until `initTabs()` runs.
- **The spec page must keep an unenhanced instance**, or the fallback is never exercised. A contract
  asserts it stays role-free — an assertion that would pass trivially against a page with no tabs at
  all, so it checks the enhanced instance in the same test.
- **`[hidden]` is declared in `tabs.css`, not left to the UA.** The UA rule sits at the lowest
  precedence and loses to any `display` the library or a consumer sets on the panel, which would
  leave every panel on screen at once. That reads as a broken script rather than as a specificity
  accident, so the diagnosis would start in the wrong place.

## Alternatives Considered

- **Ship the roles in the markup and document that JS is required.** The common approach, and it
  fails exactly when documentation is least available: the script 404s, is blocked, or errors before
  init. The broken state is then indistinguishable from the working one until a user tries to operate
  it.
- **Render the roles server-side and hydrate.** Same defect for a different reason — the roles are
  correct only after hydration, and hydration is precisely what can fail.
- **A `<div>` soup with no links, roles added always.** Loses the in-page anchors, which are the
  reason the unenhanced state is navigable at all.
- **Drop the `<li>`s to satisfy the ARIA parent/child rule structurally.** Would remove the need for
  `role="presentation"`, at the cost of making the unenhanced markup a bare run of links rather than
  a list. The list semantics are load-bearing before the script runs, and free after it.

## What would falsify this

If a real consumer's unenhanced state is never seen by any user — an app that hard-requires JS and
shows a blocking error without it — the fallback is dead weight and the roles could live in the
markup. The library cannot know that, so it takes the position that costs less when wrong.
