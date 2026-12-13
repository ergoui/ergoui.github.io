# ergo-alert

## Decision

`ergo-alert` is a block of text with a tinted panel and a bar down its inline-start edge. The status
is said in words. CSS colours it and adds no role.

- **Variants.** `ergo-alert--info`, `--success`, `--warning` and `--danger` take the role of the same
  name. The panel is `--ergo-<role>-surface`, and the bar and the title are `--ergo-<role>`. The
  bare class is a **note with no status**: an `--ergo-on-surface` bar on `--ergo-surface-sunken`.
- **Two custom properties.** Each variant sets `--ergo-alert-color` and `--ergo-alert-surface` on the
  alert itself, and the rules read only those. A variant of a page's own sets the same two.
- **Text colour is stated.** Body text is `--ergo-on-surface`, not inherited.
- **The bar is a border**, `border-inline-start`, 4px by default (`--ergo-alert-bar`).
- **The title** (`.ergo-alert-title`) is weight 600 and the role's colour. It takes the alert's
  size and leading even when it is a heading.
- **Rhythm.** In flow the alert has the block margin from `rhythm.css`, and its padding is its whole
  inset: the first child's top margin and the last child's bottom margin are zero.
- **No role.** The class implies none, and the docs say which to use when.
- **No generated label and no icon.** The library writes no "Warning:" and draws no symbol.

## Rationale

**It paints role colour, unlike every component before it.** Earlier components take their colour
from `color-mix(in srgb, currentColor N%, transparent)`, which is transparent by construction. An
alert's panel has to be opaque and its colour has to mean something, so it takes the tokens. Because
the tokens are declared per region, an alert in a `data-theme="dark"` section of a light page is a
dark alert.

**The text colour is stated because the panel is.** The contrast between body text and the panel is
held only for the pair `--ergo-on-surface` on `--ergo-<role>-surface`. Inherited text could be any
colour the alert was placed in. The contract puts each alert on a surface whose text is the surface's
own colour, so an alert that inherited would be invisible there.

**The bar is a border because forced colours keeps borders.** Windows High Contrast removes
backgrounds and box-shadows and repaints borders in a system colour. Under forced colours the bar is
the only thing left to show where an alert starts and ends; a shadow or a gradient bar would leave
loose text. It runs down the inline side, so it adds nothing to the block size, and unlike the
hairlines in [rendered-vertical-rhythm](./2026-10-10-rendered-vertical-rhythm.md) it needs nothing
paid back out of the padding.

**The status has to be said in words.** Every role stop has the luminance of the same eigengrau stop,
which is what lets one contrast table cover all of them. The price: in greyscale the four statuses are
one colour (the spec page shows this), and under red-green colour blindness danger, warning and
success nearly are (see [hue-families](./2026-10-11-hue-families.md)). WCAG 1.4.1 asks for a channel
other than colour, and the text is that channel. The title's weight is a second one, so the title
stands out for a reader who cannot tell its colour from the body's.

**No `::before` label.** CSS could write "Warning:" before every warning. It would put one language
into every page that uses the class, and neither the label nor its alternative text can be localised
from a stylesheet. It would also repeat the author's own words ("Warning: Unsaved changes") or
contradict them. An icon has the same problem in a smaller form, and needs a text alternative only
the page can write.

**No role, because the role depends on how the alert arrives.** An alert that is in the page when it
loads is content, read in order like the paragraphs around it. An alert inserted later is a live
update: `role="alert"` if it is urgent and should interrupt, `role="status"` if it can wait for a
pause. `role="alert"` on markup that was there from the start is reported to be announced on load by
some screen readers and ignored by others. That is not measured here, and the decision does not rest
on it: even if every reader announced it, a notice that was always on the page is content, not an
update. A live region also has to exist before its content, or nothing is announced. Only the page knows which case it is in. CSS cannot add a role in any case, and a role in
the documented markup would be copied into every case. This applies
[aria-roles-from-behaviour](./2026-08-09-aria-roles-from-behaviour.md): the role belongs to whatever
does the inserting, which can be `announce()` from `ergoui/utils`.

**The bare class is a note, not info.** A missing or mistyped modifier should not claim a status. If
the bare class were info, `ergo-alert--warnign` would quietly render as info.

**The properties are declared on the alert, not read with fallbacks.** The breadcrumb reads
`var(--ergo-breadcrumb-separator, '/')`, which an ancestor can set. Here that would let a bare alert
nested inside a danger alert inherit the danger colours and claim a status it was not given. The cost
is that a page cannot restyle every alert from an ancestor; it styles the alert, or overrides the
role tokens themselves, which is what a theme does.

**The title is a label, not a section heading.** A heading is the right element when a reader may
want to jump to the alert, and the heading defaults would size it as a section of the document, an
`<h2>` at 10u inside a notice. The title labels the paragraph under it, so it keeps the text's size
and leading.

## Consequences

- **Not dismissible.** There is no close button: dismissing needs a script and somewhere to remember
  the choice. It can be added later without changing anything here.
- **Under forced colours every variant looks the same.** The bar and the text survive, and the
  colours do not; the words carry the status, as they must anyway.
- **Info and accent are the same blue to a red-green colour-blind reader** (the hue-families
  addendum). Accent is not an alert variant, so they do not compete for one meaning.
- **A page's own variant is its own responsibility.** The contracts hold the library's five. A
  variant built from a role and its surface inherits their guarantees; any other pair does not.
- **Nothing checks the words.** No tool can tell whether an alert says what kind of notice it is.

## Alternatives Considered

**Bare class as info.** Rejected: a typo becomes a false status (above).

**A generated status label.** Rejected: one language, not localisable, and it doubles or contradicts
the author's text.

**`role="alert"` in the documented markup.** Rejected: right for one of the three cases and wrong for
the other two, and copied into all of them.

**A full hairline border instead of the bar.** A 1px border in the role colour would bound all four
sides, but every hairline costs a pixel the rhythm has to pay back, and a hairline in a tinted colour
is the weakest boundary of the options. The bar is wide enough to read as a mark rather than a line.

**Colour from `currentColor` like the other components.** Rejected: transparent, so the panel would
show whatever is behind it, and `currentColor` says nothing about status.

## Addendum (2026-12-12) — removed

`ergo-alert` is no longer in the library: its CSS, spec page, snapshot suite and contracts are gone,
and no docs page uses it. The info role it brought stays, one of the five semantic roles, held by the
token contracts like the others.
