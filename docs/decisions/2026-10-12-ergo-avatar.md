# ergo-avatar

## Decision

`ergo-avatar` is a picture of a person with their initials under it. The initials are the avatar's
text; the picture is its `background-image`, set on the element, and painted over the initials by
`::before`. There is no `<img>`.

```html
<span class="ergo-avatar" style="background-image: url(ada.jpg)" aria-hidden="true">AL</span>
```

- **Sizes:** the default is `--ergo-touch-min`; `ergo-avatar--sm` is `1lh`, one line of the text
  around it, aligned to the top of the line; `ergo-avatar--lg` is two touch targets.
  `--ergo-avatar-size` sets any other, and the initials scale with it (four tenths of the side).
- **Shape:** round; `ergo-avatar--rounded` is a rounded square with a corner a fifth of the side.
- **Fill:** the text it sits in, on a 10% tint of that text, as the bare badge.
- **Edge:** a 1px border in `--ergo-border-subtle-color` on `::after`, which is painted over the
  picture.
- **What is read:** never the initials. Decorative beside the name (`aria-hidden`), an image named
  in full on its own (`role="img"` and `aria-label`), or a link that carries the name.

## Rationale

**The fallback has to work without script, so the picture cannot be an `<img>`.** The first design
laid an `<img alt="">` over the initials: an image that fails with empty alt text draws nothing, so
the initials would show. The contract that compares a failed picture with no picture, pixel for
pixel, passed in Chromium and failed in WebKit. WebKit draws its broken-image icon over a failed
`<img>` whatever the alt text, in the middle of the initials (a difference of 224 of 255 there).
Nothing in CSS removes it; only a script that removes the failed element could, and the library does
not use script for what CSS can do. A background image that fails draws nothing in either engine, so
the picture became a background.

**The picture is set on the avatar and drawn by `::before`.** A background on the avatar itself
would be painted under its own text, the initials over the face. `::before` inherits the
`background-image` and draws it over them, and the avatar draws its own copy at `0 0`, which paints
nothing. The URL is written on the element (inline, or a utility such as `bg-[url(…)]`), so a
relative URL resolves against the page, as it does in any inline style.

**The default size is a touch target.** An avatar is often a link to a person, and at
`--ergo-touch-min` it is a whole target at every tier with no extra markup. Large is two targets,
for a profile. The roadmap asked for "sizes tied to touch-target tokens", and these are.

**Small is one line of the text around it.** `1lh` is whatever leading that text has, so a small
avatar in a byline fills its line exactly, in body text, in a heading, at any tier. Aligned to the
top of the line it adds nothing to the line's height; aligned to the middle, the font's metrics
offset it by a pixel or two and the line grows. A rhythm specimen holds it in a paragraph and an
`h2`. The avatar's own `line-height` is `var(--ergo-avatar-size)`, which for small is `1lh` resolved
as a length. Inherited instead, a unitless leading such as Tailwind's `leading-tight` would be
re-applied to the avatar's smaller font, and it would come out shorter than the line (a contract
case, and a caught mutation). The small avatar is not a target on its own; the name beside it should
be the link.

**The edge is drawn over the picture.** A white photo on a white card has no edge of its own. The
edge is the divider colour because an avatar groups (a picture belongs to a name) rather than
marking a control, and it is a border so that forced colours, which removes the fill, repaints it.
It is on `::after`, which comes after `::before` in the tree, so it is painted over the picture.

**The initials are never what is read.** "AL" is two letters, not a person. Beside the name, which
is most of the time, the avatar repeats it and is hidden. On its own, `role="img"` with the full name
makes it an image whose children are presentational. As a link, the link's `aria-label` replaces its
content. `role="img"` in static markup promises no behaviour, so it is not an exception to
[aria-roles-from-behaviour](./2026-08-09-aria-roles-from-behaviour.md).

**Rounded is a convention with a meaning.** A rounded square for an organisation, a team or an app,
round for a person, as many products draw them. Its corner is a share of the side, not a length,
so the shape is the same at every size.

## Consequences

- **No `loading="lazy"`, no `srcset` with `sizes`.** A long list fetches every picture; the page's
  remedy is `content-visibility: auto` on the list items. `image-set()` covers screen density.
- **A picture with transparent areas shows the initials through them.** Use an opaque one.
- **Background images are not printed by default**, so a printed page shows the initials.
- **The fallback test compares the middle of the avatar, not the whole.** Chromium antialiases the
  circle's edge a few levels differently when any background image is set (measured up to 7 of 255,
  on edge pixels only); WebKit matches exactly. A broken-image indicator is drawn in the middle,
  where the comparison is strict.
- **The initials are the author's to write.** The library does not derive them from a name, which
  needs script and a view of every naming convention.

## Alternatives Considered

**`<img alt="">` over the initials.** Rejected: WebKit's broken-image icon (above).

**`<img>` with an `onerror` that removes it.** Works, but it is script for what CSS does, and an
inline handler is refused by a strict content security policy.

**SVG `<image>` over the initials.** A failed SVG image draws nothing either, and it keeps the
picture in markup. Rejected as the heavier markup for the same result: an `<svg>`, an `<image>`, and
`preserveAspectRatio` for what `background-size: cover` says.

**The picture in a custom property** (`style="--ergo-avatar-image: url(…)"`). Rejected: engines
have disagreed about which base URL a relative URL in a custom property resolves against, the page
or the stylesheet that reads it (reported, not measured here), and `background-image` on the element
has no such question.

**A colour per person from a hash of the name.** Needs script, and the hue families are palette
stops, which components may not name. A page can set the avatar's `background-color` and `color`
from a role pair.

## Addendum (2026-12-12) — removed

`ergo-avatar` is no longer in the library: its CSS, spec page, sample pictures, snapshot suite and
contracts are gone, and the card's spec page no longer shows one. The type-scale and leading ledgers
no longer exempt its initials.
