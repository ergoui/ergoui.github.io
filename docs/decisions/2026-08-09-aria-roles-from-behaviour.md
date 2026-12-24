# ARIA roles are added by the code that implements them

Decided 2026-08-09.

## Decision

A component whose ARIA roles promise behaviour does not carry them in its markup. The script that
implements the behaviour adds the roles, and restores the original markup when released. This holds for
every scripted component.

## Why

- **A wrong role is a false statement; a missing one is only a missing affordance.** `role="tab"`
  promises arrow keys and a single tab stop. If the script never runs, a screen reader still announces
  them, and nothing reports the failure.
- **Without script, the tabs markup is a table of contents:** links above the sections they point at,
  all readable.
- **Release restores rather than strips,** because what was there before is the fallback.
- **The selected look comes from `aria-selected`,** not a parallel class, so what looks selected is what
  is announced.

## Rejected

- Not roles in the markup with "requires JS" documented, because a blocked or broken script looks
  the same as a working one.
- Not roles rendered on the server and hydrated, because hydration is what can fail.
- Not plain `<div>`s with roles always added, because the in-page links are what make the fallback
  navigable.
- Not dropping the `<li>`s, because the fallback is a real list. They stand between `tablist` and `tab`,
  which axe reports as two critical violations, so the script gives them `role="presentation"`.

## Costs

- Tabs cannot be had from CSS alone.
- The spec page must keep an instance without script, or the fallback is never tested.
- **What would falsify it:** if no user of a consumer's app ever sees the markup without script, the
  fallback is dead weight. The library cannot know that, so it takes the position that costs less when
  wrong.
