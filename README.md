# ErgoUI

An ergonomic UI library in which rem means degrees. One rem is the x-height of body text, an angle
of about 0.38° at each device tier's typical viewing distance, so type, spacing, line width and
touch targets are stated once and render at about the same perceived size on a phone and on a
desktop display. It is built on four principles: perceptual, motoric, cognitive and semantic.

Three parts: a Tailwind 4 CSS library, JS utilities, and a SvelteKit site of spec pages. There are
no Svelte components yet.

## Why

The web's conventions put ideology or developer convenience before the person using the interface.
ErgoUI starts from that person: a physical being with eyes, hands and cognitive limits, using a
device with a size, an orientation and a distance from the eye. So it rejects:

- **"Pixel perfect":** pixels are an implementation detail, not a design unit.
- **"Mobile first":** every device tier deserves primary consideration.
- **"Fluid everything":** devices come in form factors, with natural boundaries between them.
- **"60 characters":** line width is an angle, not a character count. That framing is ErgoUI's own
  position, not a cited result.

## Status

An alpha, on npm as `@ergoui/ergoui`. The spec site is at https://ergoui.github.io/.

- **Stable:** the calibration, the type scale, vertical rhythm, the colour tokens, the element
  defaults and the JS utilities, each held to its claims by computed-value contracts in
  Chromium and WebKit.
- **Experimental:** ten layouts, eleven components and the moleskine theme preset. They ship in
  `@ergoui/ergoui` and are shown under `/docs/extra`, but they may change and are not held to their
  claims.

## Installation

```bash
bun add @ergoui/ergoui
```

Peer dependency: `tailwindcss ^4.3.5`, with its preflight.

## Usage

### CSS (Tailwind 4)

```css
@import 'tailwindcss';
@import '@ergoui/ergoui';
```

```html
<html class="ergo-yolo"></html>
```

`ergo-yolo` does two things. It makes rem mean degrees: the root font-size follows the device tier,
which overrides the reader's font-size preference, so it is a class you add. And it styles plain
HTML. Without it, rem is the browser's and an `<h1>` or a `<button>` is Tailwind's.

That is the whole library, experimental parts included. Each other way in is its own import:

- **Core:** `@ergoui/ergoui/core`, or one part at a time. The tokens are `core/theme`, or
  `core/breakpoints-theme`, `core/spacing-scale-theme` and `core/text-scale-theme`. What reads them comes
  after: `core/breakpoints-variants`, `core/responsive-rem-utilities` (`ergo-responsive-rem`, the calibration
  `ergo-yolo` brings in, after the breakpoints), `core/text-scale-utilities` and `core/text-box-trim-utilities`.
  `core/orientation-variants` needs nothing. `core/variants` and `core/utilities` are all of each, in that
  order after `core/theme`.
- **Colours:** `@ergoui/ergoui/extra/colors`, the palettes, the semantic tokens and the scheme (the
  page follows the OS into dark). The element defaults still read its tokens.
- **More:** `@ergoui/ergoui/more`, or `more/base` (tokens and the utilities the element defaults
  share, once, before any of them), `more/focus` (the fallback ring) and the element defaults, one unit per element.

```css
@import 'tailwindcss';
@import '@ergoui/ergoui/core'; /* first, exactly once */
@import '@ergoui/ergoui/extra/colors';
@import '@ergoui/ergoui/more/base'; /* before any element */
@import '@ergoui/ergoui/more/tabular'; /* one HTML category */
@import '@ergoui/ergoui/more/hr'; /* one element */
```

An import styles nothing until the page asks. Without the whole library, the two halves of
`ergo-yolo` are two classes: `ergo-responsive-rem` on the root for the calibration, and `ergo-base`
on any container whose plain HTML the defaults should style. Each element is also a class of its
own, and a Tailwind utility beside it wins.

```html
<html class="ergo-responsive-rem">
	<article class="ergo-base"><hr /></article>
	<hr class="ergo-hr mb-0" />
</html>
```

`@ergoui/ergoui/more/elements` brings in every element unit.

`ergo-base-off` on a wrapper leaves the plain HTML inside it alone, for markup you did not write.
`ergo-base` and `ergo-base-off` nest to any depth, and the nearest one decides. They are utilities,
so `laptop:ergo-base` works, and so does `@apply ergo-base-off` on a class you cannot add to. They
need container style queries: Chrome 111, Safari 18 or Firefox 151. In an older browser plain HTML
stays Tailwind's, and the element classes still work.

### JavaScript utilities

```js
import { trapFocus, announce, initOrientationExtended } from '@ergoui/ergoui';
import { getFocusableElements } from '@ergoui/ergoui/utils';

const release = trapFocus(dialogElement); // focus trap for a modal
const cleanup = initOrientationExtended(); // orientation, Safari included
announce('Item saved'); // screen-reader announcement
```

`@ergoui/ergoui/utils` holds the stable utilities. `@ergoui/ergoui` also exports the experimental components'
scripts: `initTabs`, `initAllTabs`, `initDropdown` and `initTooltips`.

## Features

### Device tiers

| Tier       | Applies at                      | x-height = root (1rem) |
| ---------- | ------------------------------- | ---------------------- |
| Mobile     | under 507px in either dimension | 14px                   |
| Tablet     | 507px or more in both           | 16px                   |
| Laptop     | 1200px or more wide             | 18px                   |
| Desktop    | 1537px or more wide             | 20px                   |
| Desktop 4K | 2049px or more wide             | 20px                   |

rem is the x-height, about 0.38° of visual angle (22.8 arcminutes) at each tier's typical viewing
distance, from 34–36cm for a phone to 68–73cm for a 2× desktop display. The root is in px on
purpose: rem means degrees, so the reader's lever is zoom, not the browser's font-size setting. Zoom
enlarges by less than its figure where the narrower viewport drops a tier: 200% in a 1920×950 window
draws text 1.40× (measured in Chromium, zoom emulated). A
14–20px root also keeps Tailwind's own numbers (`p-4`, `rounded-lg`, `max-w-md`) near the sizes they
were designed at.

### Type scale

Anchored on the x-height. Each step is an x-height; `ergo-text-*` sets a font-size of twice it and
`font-size-adjust: 0.5`, so the browser draws any face with its x-height on the step. There are no
font metrics to configure: a face needs only its family, in
Tailwind's `--font-*`.

```css
@theme inline {
	--font-Roboto: 'Roboto', sans-serif;
}
```

```html
<p class="font-Roboto ergo-text-base">Body text</p>
```

Scale: `xs` (8u) · `sm` (10u) · `base` (12u) · `lg` (14u) · `xl` (16u) · `2xl` (20u) · `3xl` (24u) ·
`4xl` (28u) · `5xl` (32u)

1u is 1/12 rem, so `base` is the calibrated x-height itself. Critical Print Size, the floor at which
reading speed is still maximal, is about 6u: every step clears it. No text is sized by hand: use
`ergo-text-*` in markup, and ESLint rejects Tailwind's text-size classes. `font-size-adjust` is
Baseline 2024 (Chrome 127); without it, each face falls back to its own proportions.

### Vertical rhythm

Leading is whole body lines. Text elements (`p`, `h1`–`h6`, `li`, `dt`, `dd`, `figcaption`,
`address`) are trimmed to their x-height and baseline by default, so every baseline sits on a line,
in any face. The nearest of `ergo-trim-ex-tall`, `ergo-trim-ex-compact`, `ergo-trim-cap-tall`,
`ergo-trim-cap-compact` and `ergo-trim-off` sets it for a subtree: the text is trimmed to its x-height
or its cap line, and padded to whole lines (tall) or half lines (compact, for text in a box padded by
half a line). `ergo-trim-box` trims any other box that holds text. Without `text-box` support, nothing trims.

### Colour

The eigengrau neutral ramp, twelve hue families at its luminance, and viridis for data only.
Semantic tokens (surface, raised, sunken, on-surface, muted, border) and five roles (accent, danger,
warning, success, info) are held to 4.5:1 for text and 3:1 for borders in both schemes. Light by
default, dark under the OS preference, and `data-theme="light"`, `"dark"` or `"system"` pins a
region.

### Element and form defaults

Base styles for HTML elements, importable whole, by HTML category or one element at a time: touch
targets of 3.5rem (at least 44 CSS px at every tier), keyboard-only focus rings, text on the lines,
borders tinted from the text colour so they fit any theme, and containment for images and other
replaced content.

72 of the 103 rendered elements are styled; the other 31 are deliberately unstyled, each with a
stated reason. `e2e/element-coverage.test.js` holds the ledger and fails if an element is neither.

### Orientation detection

CSS variants for extended orientation types:

```html
<div class="portrait-primary:pb-16 landscape-primary:pr-16">
	Orientation-aware safe area padding
</div>
```

Set a default in your HTML for a CSS-only fallback before JS loads:

```html
<html lang="en" data-orientation-extended="portrait-primary"></html>
```

`initOrientationExtended()` is refcounted, so several independent components can each call it. The
function it returns releases only that caller's claim; listeners come down when the last one
releases, and the attribute is restored to whatever the markup had before init, including the
fallback above.

### Focus management

```js
import { trapFocus, focusNext, focusPrevious, getFocusableElements } from '@ergoui/ergoui';

const release = trapFocus(dialogElement);
// ...later
release(); // removes the trap and restores focus to where it was
```

The trap listens on `document`, so it keeps working after focus leaves the container by a route Tab
never saw: a click on the page behind, an `<iframe>`, a stray `.focus()`. Focus is pulled back to
where it last was inside.

### Screen-reader-only content

```html
<span class="ergo-sr-only">Opens in a new tab</span>
<a href="#main" class="ergo-sr-only ergo-not-sr-only-focus">Skip to content</a>
```

Ships as CSS, so it needs nothing from your Tailwind scanner.

### Experimental: layouts, components and a theme

- **Layouts:** `ergo-lt-stack`, `-center`, `-cluster`, `-cover`, `-grid`, `-prose`, `-sidebar`,
  `-split` and `-switcher`, and the app shell, `ergo-app-shell--navbar`, which follows the thumb.
- **Components:** badge, breadcrumb, card, dialog, divider, drawer, dropdown, nav list, pagination,
  tabs and tooltip, each semantic markup plus an `ergo-*` class. Tabs, the dropdown as a menu, and
  the tooltip's WebKit fallback take one script call.
- **Theme:** `@import '@ergoui/ergoui/themes/moleskine'` after the library, then
  `data-ergo-theme="moleskine"` on `<html>` or a region: ivory paper, black ink, grey ruling, light
  only.

Their pages under `/docs/extra` show the markup.

## Development

```bash
bun install
bun run dev                              # dev server
bun run build                            # production build
bun run lint                             # Prettier and ESLint
bun run test:unit                        # unit tests (Vitest)
bun run test:e2e                         # contracts, ledgers and axe, stable parts (Playwright)
ERGO_EXPERIMENTAL=1 bun run test:e2e     # the experimental parts' tests too
bun run snapshots:record                 # local screenshots before a change...
bun run snapshots:compare                # ...compared after it
```

The argument, in 300 words and with its sources, is the
[thesis](https://ergoui.github.io/docs/thesis). Each choice and its reason is in
[`CLAUDE.md`](./CLAUDE.md).

## License

MIT
