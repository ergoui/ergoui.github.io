# Granular opt-in and opt-out

Decided 2026-10-12, last revised 2026-12-24.

## Decision

**Importing an element unit styles nothing; the page asks for the style.** This reverses the first
version. Each element has a class (`ergo-hr`), and its plain tag
takes that class inside `.ergo-base` or under `.ergo-yolo` on `<html>`.

- **`data-ergo-defaults="off"` stops the units on a subtree,** and nothing inside restarts them.
- **One unit per element,** each its own entry point, except children that exist only inside their
  parent, the lists, and controls that must look alike.
- **Declarations several units share are `more/base` utilities,** never copies, so components need no
  unit.
- **The focus ring is page-wide,** left out only by not importing it.

## Why

- **A rule on an element reaches markup the page did not write,** such as a third-party widget, and
  an upgrade reaches every component that never set the changed property.
- **Cascade layers do not solve that.** They let a consumer's rule win, but one property at a time,
  and only if the consumer knows which were set.
- **A utility beside a class must win.** Tailwind orders utilities by property, so `ergo-p m-0` lost
  to the class's `margin-bottom` (measured, both engines). Each class therefore starts with
  `--tw-sort: container-type`, which sorts it before every utility.

## Rejected

- Not applying on import, the first version, because of the first reason above.
- Not units by HTML category only, because tables would come with lists.
- Not switches or a plugin option, because CSS cannot delete a rule by a variable.
- Not `@scope`, because its proximity beat a consumer's later rule (measured, Chromium and WebKit).
- Not units that import what they need, because Tailwind does not deduplicate imports (measured) and
  a second copy of the tokens resets a theme.
- Not the unscoped name `ergoui`, because npm refuses a name equal to an existing one (`ergo-ui`) once
  punctuation is removed ([npm's rule](https://blog.npmjs.org/post/168978377570/new-package-moniker-rules);
  not tried).

## Costs

- **Bare HTML is ergonomic only after one class on `<html>`,** though the thesis would have it need
  none.
- **`--tw-sort` is Tailwind's own undocumented key** (never emitted; read in tailwindcss 4.3.5).
  Tailwind may change it, so `e2e/entry-points.test.js` holds the result.
- **`off` stops rules, not inheritance or rem,** so the body unit hands back what it changed. A new
  inherited declaration there needs the same.
