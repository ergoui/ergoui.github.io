# ergo-drawer

Decided 2026-10-11, last revised 2026-12-05.

## Decision

A drawer is a modal `<dialog>` that slides in from an edge: the inline end, the inline start, or the
physical bottom. It uses the dialog's regions, and a strip of the page at least a touch target wide
always shows. A side drawer is 22rem wide by default, 8.1–8.6° at the calibrated distances
(computed).

## Why

- **It is a dialog**, announced, labelled and closed like one. Only its position and motion differ.
- **The sides follow the writing direction; the sheet does not**, because the thumb does not move
  with the script.
- **The strip shows the page is still there.** With `closedby="any"` the strip also closes the
  drawer, so it is sized as a target, measured from inside any notch.
- **The side drawers slide on a margin**, because `translate` has no logical form.

## Rejected

- Not `:dir(rtl)`, because the build rewrites it as a list of languages, which misses an RTL page in
  any other language and an RTL region in an LTR page. The dev server does not, so only a contract
  on the build catches it.
- Not `[dir="rtl"]` ancestors, because they miss `dir="auto"` and match inside a nested LTR region.
- Not region classes of its own, because they would be a second copy of the dialog's.
- Not a drag handle, because nothing drags.

## Costs

- The margin slide costs a layout per frame.
- WebKit has no `overlay` property, so the drawer vanishes instead of sliding out.
- WebKit has no `closedby="any"`, so every drawer needs a close button.
- The outer edge is padded by the deeper side inset, because only `:dir()` knows which side it is; a
  device with one notch pads the other side too.
