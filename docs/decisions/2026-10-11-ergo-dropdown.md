# ergo-dropdown

## Decision

`ergo-dropdown` is a `popover` opened from a `popovertarget` button and placed against it with CSS
anchor positioning. The markup carries no roles. Unenhanced, it is a disclosure. `initDropdown()`
from `ergoui/utils` turns one instance into the APG menu button. There is no function that enhances
every dropdown.

- **Placement:** `position-area: self-block-end span-self-inline-end`, with `flip-block`,
  `flip-inline` and both as fallbacks. The anchor is the implicit one a `popovertarget` button gives
  its popover. At least as wide as the button (`anchor-size(width)`), at most
  `--ergo-dropdown-max-width` (20rem) and never wider than the screen.
- **Surface:** `--ergo-surface-raised`, text `--ergo-on-surface`, and a 1px `--ergo-border` edge.
- **Items:** the `<a>` and `<button>` elements in the list's `<li>`s, each full width and at least
  `--ergo-touch-min` tall. An `<hr>` in an `<li>` separates groups.
- **`ergo-dropdown-trigger`** draws a chevron in CSS that is not part of the button's name.
- **Underlines:** a link item has none at rest and one on hover; a button item never has one.

## Rationale

**Two patterns share this markup, and only one of them is a menu.** A button that shows a list of
links is a disclosure: Tab walks the links, and each is announced as a link. A button that shows
actions (Duplicate, Rename, Delete) is an application menu: one tab stop, arrow keys, `role="menu"`.
APG has both, and screen reader users rely on the difference, since a menu tells them to stop using
Tab. The platform gives the disclosure for free: a `popovertarget` button opens the popover, Esc and
a click outside close it, and Tab goes from the button into the popover. So the markup is left as a
disclosure, and the menu is added by the code that implements its keyboard model
([aria-roles-from-behaviour](./2026-08-09-aria-roles-from-behaviour.md)). An `initAllDropdowns()`
would turn every list of links on a page into an application menu, so there is none.

**The `self-` keywords, because a popover's containing block is the page.** The plain logical
keywords (`block-end span-inline-end`) resolve against the containing block's writing mode. A popover
is in the top layer, and its containing block is the viewport, which takes the root's direction.
With them, a right-to-left region of a left-to-right page opened its menus left to right; the
contract found it. The `self-` forms use the dropdown's own direction, which it inherits from where
it sits. Both engines support them, and the build passes them through. This is the same question as
`:dir()` in the drawer, with a better answer available.

**The edge is `--ergo-border`, at 3:1.** A dropdown opened over a card is the card's own raised
surface, since there is no surface above raised. In light the shadow separates them; in dark a shadow
barely shows, and the first version, with a 12% tint for a border, was a faint line between two
identical colours. `--ergo-border` is held to 3:1 on every surface in both schemes, and forced
colours, which removes the shadow, repaints the border.

**Items are targets, and their focus ring needs room.** Each item is a full-width row at least
`--ergo-touch-min` tall. The ring is drawn outside the item and the popover clips its overflow, so
the popover's padding is a spacing step that holds the ring's width and offset.

**Underlines follow [navigation-underline-inversion](./2026-08-09-navigation-underline-inversion.md).**
The items are full-width targets in a list of targets, so the layout says they are not prose, which
is that record's test. A button item never wears one, so on hover the underline still tells a link
that goes somewhere from an action that does something.

**The script keeps its own track of focus on close.** The platform returns focus to the button for
some ways of closing and not others. `initDropdown()` notes in `beforetoggle` whether focus was in
the menu, and in `toggle` (a task later, when a click elsewhere has already moved focus) returns it to
the button only if nothing else has taken it.

## Consequences

- **Without anchor positioning the popover is centred on the screen.** It is still a working menu.
  Chromium and WebKit both position it.
- **In WebKit the fade-out does not play**, as with every top-layer element there (no `overlay`).
- **In WebKit, Tab skips the links of an unenhanced dropdown**, as it skips every link unless the
  reader turns on "Press Tab to highlight each item". Option-Tab reaches them. This is the reader's
  setting, not the dropdown's.
- **The menu is not dynamic.** `initDropdown()` reads the items once. A menu whose items change
  needs releasing and enhancing again.
- **No submenus, checkable items or radio groups.** None is needed yet, and each has its own APG
  keyboard model.

## Alternatives Considered

**`role="menu"` in the markup.** Rejected: it promises arrow keys that nothing implements without
the script, and it is wrong for navigation in any case.

**Enhancing every dropdown, with an opt-out.** Rejected: the default would be wrong for the most
common use, a list of links.

**A named anchor (`anchor-name` on the button).** Rejected: the name has to be unique per page, and
the implicit anchor needs none.

**The 12% currentColor tint the dialog uses for its dividers.** Rejected for the edge: too faint
between two raised surfaces in dark (above).

## Addendum (2026-12-12) — a menu that fits on neither side runs past the screen

**Accepted for now, open for a repair.** When the menu is taller than the space both below and above
its button, Chromium 160 keeps it in its first position, below the button, and it runs past the
bottom of the screen. The reader scrolls the page to reach the last items, and the menu moves with
its button. Chromium 149 moved it up until it fitted, over its button. The spec page's "Actions"
menu at the mobile viewport (390×699) is that case: 387px tall, against 307px below the button and
306px above it, each less the 7px gap (measured, Chromium 160). `dropdown/open-actions-mobile.png` holds
Chromium 160's placement.

The likely repair, untested: cap the menu's block size to the space it opens into and let it scroll.
That needs its own checks before it ships: an item reached by the arrow keys or a letter scrolls
into view, the focus ring is not clipped at the scroll edges, and both engines agree.
