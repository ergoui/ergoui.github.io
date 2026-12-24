# ergo-dropdown

Decided 2026-10-11, last revised 2026-12-12.

## Decision

A dropdown is a `popover` held against its `popovertarget` button by anchor positioning. The markup
carries no roles, so it is a disclosure; `initDropdown()` turns one instance into the APG menu
button.

## Why

- **Two patterns share the markup.** A list of links is a disclosure, walked with Tab. A list of
  actions is a menu, with one tab stop and arrow keys, and its role tells a screen reader user to
  stop using Tab. The platform gives the first for free, and the code that implements the second
  adds its roles ([aria-roles-from-behaviour](./2026-08-09-aria-roles-from-behaviour.md)).
- **Placement uses the `self-` keywords.** The plain ones follow the popover's containing block, the
  viewport, so an RTL region of an LTR page opened its menus left to right (found by a contract).
- **The edge is `--ergo-border`, 3:1 on every surface.** Over a card the menu is the card's own
  surface, and in dark a shadow barely shows.

## Rejected

- Not `role="menu"` in the markup, because without script it promises arrow keys nothing implements.
- Not enhancing all with an opt-out, because the default would be wrong for a list of links.
- Not a named anchor, because the name must be unique per page and the implicit one needs none.
- Not a 12% tint for the edge, because it is too faint between two raised surfaces in dark.

## Costs

- **Open:** a menu taller than the space on both sides runs off the screen (Chromium 160: 387px
  tall, 307px below and 306px above, measured). The likely repair, untested, caps its height and
  scrolls.
- In WebKit the fade-out does not play, and Tab skips the links unless the reader's setting allows
  it.
- `initDropdown()` reads the items once.
