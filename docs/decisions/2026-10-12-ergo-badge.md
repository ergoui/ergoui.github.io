# ergo-badge

## Decision

`ergo-badge` is a word or a number set apart inside a line of text: "New", a count, "Overdue".

- **Size:** `--ergo-text-relative-small` (0.875) of the text it sits in, weight 600, tabular figures.
  One size; no size modifier.
- **Leading:** `calc(1lh - var(--ergo-space-1))`, a grid step less than its line, as `<small>` and
  inline `<code>` take. Its padding and border are on an inline box, so a line holding a badge is
  exactly as tall as a line without one.
- **Shape:** fully round ends, `--ergo-radius-full` (new, 9999px). One shape; no shape modifier.
- **Colour:** the bare class is the text it sits in on `color-mix(in srgb, currentColor 10%,
transparent)`. `ergo-badge--info`, `--success`, `--warning` and `--danger` are the role on the
  role's surface. No accent variant.
- **Forced colours:** a transparent border, repainted where the fill is removed.
- **Never wraps** (`white-space: nowrap`).

## Rationale

**One size, from the text.** The roadmap asked for sizes sm and base. A badge is relative by
meaning, like `<small>`: in a heading it is part of the heading, and a badge at body size inside an
`h2` reads as a mistake. Sized as a ratio of its context, it already has every size it needs, so a
modifier would be a second scale beside the type scale. The smaller size the modifier would have
added, 0.75 of body text, is below the Critical Print Size floor (the scale's sm step, 5u): legible
for a glance, not for reading, and the library does not offer it as a default.

**It must not move the line.** Body leading is a length, and a smaller font carrying the full 1.5rem
lands a fraction low in the line and grows it (see
[rendered-vertical-rhythm](./2026-10-10-rendered-vertical-rhythm.md)). The same repair as `<small>`
applies: one grid step less leading than the line. It stays an inline box rather than an
`inline-block`, because an inline box's padding and border take no space in the line, and an
inline-block's would. Two rhythm specimens hold this at four tiers in both engines, a paragraph and
an `h2`.

**Round ends, so it does not look like a button.** The roadmap asked for rounded and pill shapes.
Buttons in this library have corners; a badge with the same corners next to them would look like
one more thing to press. The pill is the one shape that says "label". `--ergo-radius-full` is 9999px:
any radius past half the box rounds it fully, so it is not a length on the grid, and px means the
same at every tier. `calc(infinity * 1px)` is newer than the build's Chrome 111 target.

**The bare badge borrows the text's colour.** It has no status, so it has no colour to claim. A
tenth of the text colour behind the text is the library's tint budget, and the contract that holds
every text token at 4.5:1 on that tint covers it on every surface in both schemes. It also works on
surfaces the tokens do not cover, such as inside an alert, because it is relative to whatever it is
on. A fixed sunken fill would vanish on the sunken surface.

**A status badge is a role pair.** `--ergo-<role>` on `--ergo-<role>-surface` is already held to
4.5:1 in both schemes by the role contract; the badge contract confirms each variant paints the
pair in its own region. The word carries the status and the colour repeats it, for the same reason
as on [ergo-alert](./2026-10-11-ergo-alert.md): every role is as light as the others, so in
greyscale, and nearly under red-green colour blindness, they are one colour.

**No accent variant.** Accent is the colour of links and buttons; a badge in it would look like
something to press. The alert has no accent variant either.

**A label, not a control.** A badge is a few pixels taller than its text, far below
`--ergo-touch-min`. A filter or a removable tag is something to press, and is a button or a link at
full size. The docs say so; CSS cannot enforce it.

## Consequences

- **Counts need words.** "12" read aloud says nothing; the docs show an `ergo-sr-only` span inside
  the badge. Nothing can check that the words are there.
- **A link's underline runs under the badge's text.** Inside a link it is drawn under the badge's
  word at the badge's size, as under any inline child, and stops at the fill's padding. It reads as
  one link, which it is. Seen in a 4× render of the spec page.
- **The status is in the words**, as on the alert; nothing checks them.
- **In an `h2` or `h4` the fill is a pixel or two taller than the line.** Measured in Chromium at
  mobile and desktop: 34px in a 32px line, 25px in a 24px line; in body text, `h1` and `h3` it
  fits. The block padding paints past the glyphs and takes no space, so the line keeps its height,
  and only two badges stacked on consecutive lines of a wrapped heading would touch.

## Alternatives Considered

**Sizes sm and base.** Rejected: see above. A badge sized from its context has every size.

**Rounded and pill shapes.** Rejected: rounded corners make it a button's twin.

**`inline-block`.** Rejected: its padding and border would make the line taller.

**A sunken fill for the bare badge, as the alert note uses.** Rejected: it disappears on the sunken
surface, and an inline label has no reason to be opaque.

**A role-coloured border instead of a fill**, as some systems draw labels. Holds its contrast on the
three surfaces but not on others (inside an alert, over a tint), and draws a 1px hairline that a
fill does not need.

---

## Addendum (2026-12-03) — the badge is the size of its text

It was `--ergo-text-relative-small` (0.875) of the text around it, "like `<small>`". A badge is a
label, not small print, so that was a convention rather than a reason, and text smaller than body now
needs a reason (see the 2026-12-03 addendum on
[element-defaults-on-the-type-scale](./2026-08-10-element-defaults-on-the-type-scale.md)). It is 1em
of its context; the fill, the round ends and the weight set it apart. It still takes one grid step
less leading than its line, so the line keeps its height.
