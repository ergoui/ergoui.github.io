# ergo-drawer

## Decision

`ergo-drawer` is a modal `<dialog>`, opened with `showModal()`, that rests against an edge of the
screen and slides in from it.

- **Edges.** The bare class is the inline end; `ergo-drawer--start` is the inline start;
  `ergo-drawer--bottom` is a sheet at the physical bottom in any writing direction.
- **The dialog's regions.** A drawer has no header, body or footer of its own. It uses
  `.ergo-dialog-header`, `-title`, `-body`, `-footer` and `-close`, and gets its surface, backdrop and
  scroll lock from the `dialog` defaults.
- **A strip of the page always stays showing.** A side drawer is
  `min(--ergo-drawer-size, 100% − --ergo-touch-min − the deeper side inset)` wide, 20rem by default.
  A sheet is as tall as its content, up to `100% − --ergo-touch-min − the top inset`, and no wider
  than `--ergo-line-width`.
- **Safe areas.** Each edge the drawer meets is padded by its `--safe-area-inset-*`, and the edge
  facing the page is not. A side drawer's outer edge takes the deeper of the two side insets.
- **No `:dir()`.** Everything that depends on direction is a logical property, including the slide,
  which is a logical margin on the side drawers and a translate on the sheet.
- **No drag handle**, and no light dismiss of the library's own: `closedby="any"` is the platform's.

## Rationale

**It is a dialog, so it reuses the dialog.** A drawer is announced as a dialog, labelled like one,
and closed like one; only its position and its motion differ. Separate region classes would be a
second copy of `dialog.css` to keep in step, so the drawer file holds only the container.

**The side drawers follow the writing direction, and the sheet does not.** A navigation drawer
belongs on the side reading starts from, which is the right in Arabic. A bottom sheet is at the
bottom because the thumb is, and the thumb does not move with the script.

**The strip is a touch target wide.** A drawer that covers the screen looks like a new page, and a
reader who tapped a button expecting a panel has lost the page they were on. The strip shows that
the page is still there. Where `closedby="any"` is supported it is also a target that closes the
drawer, so it is sized like one: `--ergo-touch-min`, the same angular size as every other target
(see root-font-scaling). It is measured from inside the deeper notch, or the target could sit under
it.

**The outer edge takes the deeper side inset.** Which physical side a side drawer meets depends on
the direction, and the only selector that knows the direction is `:dir()` (below). `max(left, right)`
needs no selector. iOS reports the two as equal in landscape, so it is exact there, and on a device
with one notch it pads the other side by the same amount.

**`:dir()` does not survive the build.** Tailwind 4 runs Lightning CSS with targets older than
`:dir()` (Chrome 111; it shipped in 120), so `:dir(rtl)` is rewritten as
`:is(:lang(ae), :lang(ar), … :lang(yi))`. That matches a page by its language, not its direction:
a `dir="rtl"` page whose `lang` is not on the list, or an RTL region inside an LTR page, gets
left-to-right drawers. It works on the dev server, which does not optimise, so it would pass every
manual check; the contract caught it because it runs against the production build. A consumer's
build does the same rewriting. This is the second time the build has changed what a selector means
here (the first was the `light-dark()` polyfill in color-scheme-light).

**The slide is a margin on the side drawers.** `translate` has no logical form, so a translate slide
needs to know the direction. A negative `margin-inline-end` of the drawer's own width puts an end
drawer just past whichever side is the end, and the same for the start. The cost is a layout per
frame instead of compositing, on one fixed box whose content does not reflow, for 200ms. The sheet is
physical, so it uses `translate`, which also leaves a transform of the page's own alone. Entering
eases out and leaving eases in.

**No drag handle.** A bar across the top of a sheet says it can be dragged. Nothing here drags, so
the bar would be a promise the page does not keep.

## Consequences

- **In WebKit the exit does not play.** WebKit has no `overlay` property, so a closed dialog leaves
  the top layer at once. The drawer slides in and vanishes, and so does `ergo-dialog` there, which
  was true before this record and not written down.
- **In WebKit the backdrop does not close the drawer**, because WebKit does not support
  `closedby="any"`. Every drawer needs a close button, and the docs say so.
- **A one-notch device pads the far side too.** See above.
- **A sheet's width is set through `--ergo-line-width`.** It is a reading measure, which suits the
  short lists and text a sheet holds. Set it on the sheet to widen it.
- **Not dismissible by swipe.** Closing is the button, Esc, or the backdrop where supported.

## Alternatives Considered

**`:dir(rtl)` to flip the slide and the insets.** Rejected: rewritten by the build into a language
list (above).

**`[dir="rtl"]` ancestor selectors.** Rejected: an attribute is not a direction. It misses
`dir="auto"`, and `[dir="rtl"] .ergo-drawer` still matches inside a nested `dir="ltr"` region.

**Separate drawer region classes.** Rejected: a second copy of the dialog's regions.

**Covering the whole screen on a phone.** Rejected: the page disappears, and so does the one target
that would close the drawer with a tap.

## Addendum (2026-12-05) — the default is 11rem

The decision above gives a 20rem default, written when the roots were 16–32px. On 2026-12-04 the roots
doubled and the default halved to 10rem, keeping its pixels (320–440px). On 2026-12-05 the 0.38° retune
shrank the rem, and the default became 11rem, the whole rem that keeps the angle it had: 308 / 352 /
396 / 440 / 440px, 8.1–8.6° at the calibrated distances. The strip of page and its touch minimum are
unchanged in kind; on a 390px phone the strip is 82px. See the 2026-12-05 addendum on
[root-font-scaling](./2026-02-22-root-font-scaling.md).
