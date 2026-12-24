# `color-scheme` widens only with a page that paints itself

Decided 2026-08-09, last revised 2026-10-10.

## Decision

The root declares `color-scheme: light dark`, in the same layer that paints the page from the
semantic tokens (`extra/colors/scheme.css`). This replaced `color-scheme: light`, which held until
those tokens existed ([semantic-token-layer](./2026-10-10-semantic-token-layer.md)).

## Why

- **The two go together.** A widened scheme with nothing painting puts the browser's dark controls
  and scrollbars on light surfaces, which is worse than light only.
- **System colours resolve against the element's `color-scheme`**, not the OS setting, so the focus
  ring's `Canvas` gap follows the scheme only because the scheme is declared.
- **The build needs a declaration.** Lightning CSS lowers `light-dark()` to a pair of custom
  properties that it emits only beside `color-scheme`. Without one, both branches are substituted and
  the declaration is dropped, which once left the select with no arrow.

## Rejected

- Not `color-scheme` on the select alone, because a document-wide fact belongs on the root.
- Not `light-dark()` for the select's arrow, because it works only beside the declaration above. The
  arrow is a token per scheme, holding its colour as a hex: an SVG data URI reads no custom property,
  and a select has no pseudo-element to mask.
