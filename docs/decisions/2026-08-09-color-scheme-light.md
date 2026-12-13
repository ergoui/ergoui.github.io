# `color-scheme: light` on `:root`

## Decision

Declare `color-scheme: light` on `html` in `theme.css`. Not `light dark`, and not omitted.

## Rationale

`defaults/forms/select.css` draws the dropdown arrow with an SVG data URI, chosen via `light-dark()`
because an SVG data URI cannot reference a custom property or `currentColor`, and `<select>` supports
no pseudo-element for a mask-image workaround.

Lightning CSS polyfills `light-dark()` as:

```css
var(--lightningcss-light, LIGHT) var(--lightningcss-dark, DARK)
```

and emits those two custom properties **only inside a rule that declares `color-scheme`**. No rule in
the codebase declared one. Both `var()`s therefore fell back, producing two space-separated URLs —
invalid for `background-image`, so the declaration was dropped entirely.

Combined with `appearance: none`, which the same rule sets, `<select>` was visually indistinguishable
from a text input. The affordance that tells a user the control opens a menu was simply absent.

Declaring `color-scheme: light` emits `--lightningcss-light: initial; --lightningcss-dark: ;` and the
light branch resolves cleanly.

The mechanism is worth stating precisely, because it is not intuitive: `initial` makes a custom
property **guaranteed-invalid**, so `var(--lightningcss-light, LIGHT)` falls back to `LIGHT`. An
_empty_ value — as `--lightningcss-dark: ;` has — is a valid value, so `var(--lightningcss-dark, DARK)`
resolves to nothing at all rather than to `DARK`. One branch appears, the other vanishes. Setting
both to empty, or both to `initial`, would break it in opposite directions.

## Why `light` and not `light dark`

`light dark` is the eventual goal and is deferred to Phase 2 (Semantic Color System).

Declaring it now would opt every consumer page into user-agent dark rendering — form controls,
scrollbars, canvas colours — before any semantic token layer exists to make the rest of the library
follow. The result would be dark native controls on light hardcoded surfaces: worse than light-only,
and worse in a way each consumer would have to work around individually.

Light-only is a real, defensible state for a library at this stage. Half-dark is not.

## Consequences

`--ergo-ring-offset-color: Canvas` does **not** adapt to OS dark mode.

`Canvas` is a system colour, and a system colour resolves against the element's `color-scheme`. With
`color-scheme: light`, it resolves to the light canvas regardless of the OS setting. The focus ring's
offset gap is therefore a fixed near-white.

This is correct for a light-only library, and it was previously documented as adaptive — in
CLAUDE.md, in the focus-ring ADR, and on the tokens spec page. **The fix was to correct the claim,
not the code.** All three now say what actually happens.

It becomes adaptive in Phase 2, when `color-scheme` widens alongside the semantic tokens.

## Alternatives Considered

- **Drop `light-dark()` and hardcode one arrow colour.** Would have worked and would have been
  simpler, but discards a correct mechanism that starts working the moment `color-scheme` widens. The
  bug was a missing declaration, not a bad approach.
- **Declare `color-scheme` only on `select`.** Sufficient to fix the arrow, and misleading: the
  library would then have a light-only colour scheme in one rule and no stated scheme anywhere else.
  `:root` is where a document-wide fact belongs.
- **Declare `light dark` now and accept the mixed rendering.** Rejected above.

## Note for reviewers

The two SVG data URIs carry hardcoded hexes (`#54546e` = `--eigengrau-600`, `#9e9eb6` =
`--eigengrau-400`) with a SYNC comment, because a data URI cannot read a custom property. Stage 4's
palette change was the first test of that comment, and it worked — but it works only for as long as
someone reads it. Phase 2 should revisit whether a mask-image approach has become viable.

## Addendum — 2026-10-10: widened to `light dark`

Phase 2 Stage 2 widened `html` to `color-scheme: light dark`, in the same commit that made the page
paint its background and text from the semantic tokens. The reasoning above held to the end: Stage 1
created the tokens without widening, because with nothing consuming them the result would have been
exactly the half-dark state this record rejects. The widening waited for its first consumers rather
than landing with the token layer as the roadmap first planned. See
[semantic-token-layer](./2026-10-10-semantic-token-layer.md).

**The Consequence above is closed.** `--ergo-ring-offset-color: Canvas` now resolves against the
element's scheme, so the focus ring's offset gap follows an OS dark preference and any
`[data-theme]` section.

The Lightning CSS mechanism described in Rationale still applies, and is now exercised in both
directions: each `[data-theme]` rule declares its own `color-scheme`, and the build emits the
polyfill variables there too, so a `<select>` inside a dark section gets its dark-scheme arrow.
