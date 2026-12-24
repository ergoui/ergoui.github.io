# ErgoUI

An ergonomic UI library in three parts: a Tailwind 4 CSS library, JS utilities, and a SvelteKit site
of living spec pages. Svelte components are planned, not built.

The principles are perceptual (hierarchy, contrast, legibility), motoric (touch targets, keyboard,
focus), cognitive (predictability, low load) and semantic (ARIA, screen readers).

This file holds the project's fundamental choices, each with its reason. It holds no CSS or JS: the
code says how, and the records in `docs/decisions/` say why at length and keep the history.

## Purpose

**ErgoUI is a demonstration of its thesis first and a library second:** its first reader judges
whether angular units and measured ergonomics beat pixel and character conventions, and adoption
comes later. So success is a claim true in the built output and asserted by a test, an argument a
newcomer can follow, and a correction made in public.

- **The site has two jobs, judged separately:** the landing persuades, and the spec pages are
  reference and the fixtures the contracts and axe run against.
- **The site is built from ErgoUI alone**, with Tailwind on the library's palette, so anything it
  cannot do is a finding about ErgoUI, fixed there, not a reason to reach for another kit.
- **Nothing is invented:** there are no adopters, testimonials, case studies, download counts or
  benchmarks, and no page or reply suggests otherwise. The spec site is public, at
  https://ergoui.github.io/, and the library is on npm as `@ergoui/ergoui`: scoped, not `ergoui`,
  because npm refuses a name that `ergo-ui` already holds once punctuation is removed.
- **A received convention is checked against the premise before it is applied:** "never set the
  root font-size in px" and "touch targets are physical" were each imported whole and retracted
  (see [root-font-scaling](./docs/decisions/2026-02-22-root-font-scaling.md)).

## Hard Rules — read these before writing anything

**No text is sized by hand.** Every text size is a step of the type scale. The scale makes the
browser draw any face with its x-height on the step, so a size in rem or px is a different x-height
in every face (a 1rem font-size measured as a 0.56rem x-height in B612, 0.51rem in San Francisco,
0.45rem in Times New Roman), on no step. So:

- markup uses `ergo-text-*`, never Tailwind's text-size classes or an inline font-size. ESLint
  rejects them with no autofix, because the nearest step is a different size;
- an element default applies `ergo-text-*`, or is the size of its context;
- body text is the base step;
- nothing sets `font-size-adjust` but the scale and the opt-out boundary: it inherits, so one reset
  takes every face below it off the scale, and so does the `font` shorthand.

rem is the grid unit (spacing, leading, widths, targets), never a text size. Do not reason about a
text size from the root font-size, and do not call 1rem or 2rem a text size anywhere.
`e2e/type-scale-ledger.test.js` reads every font-size in the library and the docs; the few that are
not text are named there with reasons, and a new exemption needs a reason as good.

**Every figure is computed or measured, never recalled.** A px, mm, angle, distance, x-height or
font-size goes into code, docs or a reply only after a script has computed it from cited specs, or a
browser has measured it, and the text says which. A guess is labelled a guess. Prose has mis-stated
the calibration with device pixels counted as CSS pixels, an invented pixel density, a 16:9 panel
assumed for a 16:10 one, and a system face's x-height assumed rather than read from its font file.

## Prose

Applies to everything a person or agent reads: commit messages, ADRs, CLAUDE.md, spec-page text,
JSDoc, CSS and JS comments.

**Reader rule.** Write for someone with the code and the ADR one click away. Say what changed for
them, and leave out what the code, an ADR or `git log` already holds. The exception is CLAUDE.md,
whose reader is an agent with the repo open and no history.

**Two project rules outrank the cuts below.** A figure keeps its source (see Hard Rules), so cut the
run log around it, never the "measured" or "computed by". History lives in ADRs as dated addenda.
Everywhere else, state the current decision, and give a rejected alternative as "not X, because Y",
which stops the next reader proposing it again.

| Kind              | Limit                                                                                                                                            |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Commit subject    | `feat:` / `fix:` / `docs:` / `test:` and one line on what changed for the library's or the docs' reader. No closing period.                      |
| Commit body       | Optional. 1–3 sentences on what was wrong and what the change does, then any figure that moved, with its source.                                 |
| Merge subject     | `Merge <what changed>`, with the phase or decision in parentheses.                                                                               |
| ADR               | The sections in `docs/decisions/README.md`. The one place for history and dates; a revision is a dated addendum.                                 |
| CLAUDE.md         | Solid fundamental choices, each with its reason, and the traps behind them. No CSS or JS code. Keep ADR, file and test names as search keys.     |
| CSS or JS header  | What a consumer needs: what it is, its markup, its variants, and any oddity someone would "fix" back into a bug. Link the ADR for the reasoning. |
| Inline comment    | Only where someone would otherwise simplify the code back into the bug. 1–2 lines.                                                               |
| JSDoc             | What it does, its arguments, its return value, what it throws. 1–3 lines.                                                                        |
| Spec-page section | What it does, when it matters to the reader, how to opt out. Under 10 lines; the specimen shows the rest.                                        |

**Cut these:**

- How the code works inside, unless the caller has to know it.
- History outside an ADR: "until 2026-12-05", "was 0.875", "previously", "the roadmap's", quotes of
  the user.
- Test tallies ("1328 passed"), snapshot counts, OS and tool versions. A browser version stays where
  a bug was seen in it.
- Text that repeats the code, an ADR or another comment. Link the ADR instead.
- Hedges and asides: "note that", "notably", chains of "e.g.".
- Every affected file, token or selector when one category name will do.

**Process:** draft; cut against the table and the list, counting sentences; delete any sentence the
reader would answer with "I knew that" or "so what". First drafts run long even when told to be
short, so don't skip the cut.

**Example, CLAUDE.md.** Before: "**One size, from the text:** 1em of its context (0.875 until
2026-12-03); the fill, round ends and weight set it apart, not size. The roadmap's sm size is gone,
and a relative badge already has every size." After: "**One size:** 1em of its context. The fill,
round ends and weight set it apart, and a relative badge already has every size, so there is no
`--sm`."

**Example, comment.** Before, in `tabs.js`, six lines on why roles are not in the markup. After:
"Roles come from `initTabs()`, not the markup: a static `role="tab"` promises a keyboard model
nothing provides."

## rem Means Degrees

**One rem is the x-height of body text, and that x-height is an angle: 0.367–0.393° (~22.8′)** at
the typical viewing distance of each device tier, at the foot of the 22–30′ the BSR/HFES 100-2026
draft (§4.9.1) gives body text. So every ergonomic claim (x-height, line width, spacing, leading,
targets) is stated once, in rem, and renders at about the same perceived size on a phone at ~36cm
and a desktop display at ~70cm, with no sizing media queries.

| Tier       | Applies at                      | Root, in CSS px |
| ---------- | ------------------------------- | --------------- |
| Mobile     | under 507px in either dimension | 14              |
| Tablet     | 507px or more in both           | 16              |
| Laptop     | 1200px or more wide             | 18              |
| Desktop    | 1537px or more wide             | 20              |
| Desktop 4K | 2049px or more wide             | 20              |

The distances follow from physical width over CSS width on a typical device of each tier: 34–36cm
for a phone, 36–48cm for an iPad, 52–56cm for a 13–14" MacBook, 56–62cm for a 15–16" one, 68–73cm
for a 24–32" 2× display (81–86cm for a 24" 1080p), which match measured viewing distances. The band
is ±3.4%, as wide as whole-pixel rounding.

- **0.380°, not 0.425°:** closer to the draft's 22′ for comfortable reading. The cost is no margin at
  the band's foot, and `xs` under the draft's 16′ minimum: it is for labels.
- **A reserve, not what typical readers pick.** Normally sighted readers choose ~0.21°, about the
  Critical Print Size. Do not cite that to shrink the calibration.
- **Every pixel in the calibration is a CSS pixel.** Mixing in device pixels has halved and doubled
  the distances. Check any angle against a whole screen (a 13.6" MacBook Air at 50cm is ~32°).
- **The root's font-size is in px and discards the reader's browser font-size preference**
  (measured: with the default at 24px, the mobile root stays 14px). The root is the channel the
  calibration travels on, and the preference corrects for sites that do not calibrate, so applying
  it on top double-counts. Not percentages, because that removes the calibration. The reader's lever
  is zoom, which scales type, spacing, targets and line width together.
- **The calibration is opt-in, on `<html class="ergo-responsive-rem">`** (`core/responsive-rem-utilities`), which `ergo-yolo`, the whole library's umbrella in `index.css`, brings in: overriding
  the reader's preference is the page's decision, so the page says it out loud. Without the class,
  rem is the browser's. The docs put it in `src/app.html`.
- **Anything not in rem opts out of the calibration**, invisibly at the default tier, so spacing and
  leading are rem-only and held by source ledgers, and a raw em is a defect. px is right only for
  borders and ring widths.
- **Touch targets are angles too:** 3.5rem, 49 / 56 / 63 / 70 / 70px across the tiers, at least 44
  CSS px everywhere (WCAG 2.5.5). A target is found by eye, and with targets and distances both in
  rem, Fitts's D/W is the same at every tier. Not px (withdrawn, 2026-10-10 addendum).
- **The cost, accepted:** a 390px phone is 27.9rem wide, about 28 characters a line in B612
  (measured). Long words wrap and hyphenate (never in code), wide tables scroll in a labelled region,
  and a flex or grid item holding an unbreakable word needs a zero minimum width.

See [root-font-scaling](./docs/decisions/2026-02-22-root-font-scaling.md) and
[breakpoint-system](./docs/decisions/2026-02-22-breakpoint-system.md).

## Type Scale

**Anchored on the x-height.** 1u is 1/12 rem, so `base` (12u) is the calibrated x-height. Critical
Print Size is a floor for normal sight, not a target, and every step clears it.

**Octaves:** 2u a step up to 16u, 4u a step above it, so every doubling holds four steps and the
ratios between neighbours repeat. Every step is whole u, and its leading is whole body lines. Not
linear, because at +2u a step the top steps are nearly indistinguishable.

| Name | Units | ~visual angle |
| ---- | ----- | ------------- |
| xs   | 8u    | 0.25°         |
| sm   | 10u   | 0.32°         |
| base | 12u   | 0.38°         |
| lg   | 14u   | 0.44°         |
| xl   | 16u   | 0.51°         |
| 2xl  | 20u   | 0.63°         |
| 3xl  | 24u   | 0.76°         |
| 4xl  | 28u   | 0.89°         |
| 5xl  | 32u   | 1.01°         |

`xs` (15.2′) and `sm` (19′) are under the draft's minimum and comfort figures: labels and secondary
text, not reading.

- **The browser draws each face on the step** (`font-size-adjust`), measuring the face itself, so a
  face needs only its family and no metrics are configured. Without support (before Baseline 2024)
  each face is drawn at its nominal size.
- **A canvas ignores the adjust**, so a test measuring ink measures at the drawn size, read from
  layout.
- **Element defaults apply the scale's own utilities**, so a heading is its step wherever it sits.
  `h1`–`h6` are 24 / 20 / 16 / 14 / 12 / 12u; `h6` matches `h5` and differs by style, because
  smaller would drop below its paragraph. No heading is smaller than body text.
- **Text smaller than body needs a reason beside it.** `small` (the element means smaller) and
  `sub`/`sup` (a raised full-size glyph reads as baseline text) have one. Inline code, `pre`,
  captions, badges and tooltips are the size of their context; hierarchy comes from colour, weight
  and position.

See [typography-scale-design](./docs/decisions/2026-02-21-typography-scale-design.md) and
[element-defaults-on-the-type-scale](./docs/decisions/2026-08-10-element-defaults-on-the-type-scale.md).

## Spacing, Leading and Rhythm

- **One grid.** 1u is 1/12 rem, and Tailwind's spacing step is 3u, so Tailwind's spacing scale is on
  the grid and usable. A body line is 3rem: 36u, twelve Tailwind steps.
- **No em in any scale:** an em token renders a different angle in a heading than in a caption.
  Four glyph-relative tokens stay in em (the underline offset, the rule thickness, the sub and sup
  offsets), named in `spacing-scale.test.js`.
- **The spacing bridge is root-scoped**, a limitation: a Tailwind spacing step set lower down does
  not retune ErgoUI spacing.
- **Leading is spacing, so it is rem, in whole body lines:** body one line, `h1` and `h2` two,
  `h3`–`h6` one. The body line is `--ergo-line`, derived from the leading, and `--ergo-half-line` half of it. The trim rounds to it, and every
  margin, leading and padding that means a line or half a line is written from it, never as a spacing step, so
  the two cannot drift apart. Every absolute font-size states its own leading, because a length inherits as a
  length (body's leading once overlapped the largest step, measured). A step's
  leading is three of its x-heights to the nearest whole line, so a heading needs none of its own.
- **No runtime collision floor.** A contract measures rendered ink in three faces instead. What
  collides is cap height plus descender, not ascent plus descent, which is mostly empty.
- **An inline run in another face or box takes half a rem less leading than its line** (`small`,
  code, bold, badges), or it grows the line box. Rounded down, because Chromium rounds a fractional
  half-leading outward.
- **A hairline is paid out of the padding beside it**, inside the box, because margins collapse and
  utilities replace them. Not a shadow, which forced colours removes. An `hr` is one line, the
  rule centred on the ruler line it starts at and its thickness paid out of its own padding; a theme
  sets its colour and thickness (`--ergo-hr-color`, `--ergo-hr-thickness`).

**Vertical rhythm is whole lines** (the user's model):

- Untrimmed text is whole lines by itself: every line box is its leading.
- A block's margin is whole lines. A heading has none, so its text starts on the next line
  and the block before it keeps a line away. Not half a line below, which put all that followed between the lines.
- **Text elements trim by default** (`p`, `h1`–`h6`, `li`, `dt`, `dd`, `figcaption`, `address`):
  text is trimmed to its x-height and baseline with all its padding on top, the whole lines that
  hold its capitals less its x-height. So the box is whole lines and every baseline sits on a ruler
  line, in any face, with margins left free. Without `text-box`, nothing trims.
- **The nearest of five utilities sets it for a subtree,** each naming the edge the text is trimmed
  to (`ex` or `cap`) and the lines its padding rounds to (`tall`, whole lines, or `compact`, half
  lines, for text in a box padded by half a line): `ergo-trim-ex-tall`, `ergo-trim-ex-compact`,
  `ergo-trim-cap-tall`, `ergo-trim-cap-compact`, and `ergo-trim-off`. `ergo-trim-rest`, on a box padded by half a line (the card and the region apply it), has each compact block give its half line back below. `ergo-trim-box` trims any
  other box holding text, never one holding text elements, whose padding would add to its own.
  Components opt their lists and titles out.
- **A cap trim draws the same box and baselines as an x-height trim** (measured, within 1/64px), so
  it looks like a no-op and is not one: the padding takes back what the trim takes off, and only the
  content box starts higher, at the capitals, for anything that reads it, such as a consumer's own
  top padding. Its cost: Chromium and WebKit can lay a block out 1/64px short where its edge is not a
  whole layout unit, which a cap edge rarely is, so a long cap-trimmed flow drifts about twice as far
  (measured). Not fixed by rounding the padding up, which overshoots in Chromium and Firefox.
- **An `li`, `dd` or `address` holding a block stays untrimmed:** the trim cannot end its own text, and the
  block below would start off the lines by the face's descent, which CSS cannot compute.
- **A container owns its spacing:** half a line of padding keeps it whole lines.
- **The trim wraps prettily as a repair, not a style:** Chromium drops a trimmed block's start trim
  after an edit inside it, and pretty wrapping avoids it (measured).
- The trim does not reach a flex container's text; `ergo-trim-box` on the item does.

See [spacing-scale-in-rem](./docs/decisions/2026-08-09-spacing-scale-in-rem.md) and
[rendered-vertical-rhythm](./docs/decisions/2026-10-10-rendered-vertical-rhythm.md).

## Line Width

**`--ergo-line-width` is 54rem, an angle: 19.6–21.0° wherever it fits** at the calibrated
distances (28.0° on a 24" 1080p at 60cm), inside the ~30° oculomotor ceiling `tokens-theme.css` states as
a working hypothesis. A retune that changes what a rem subtends must recompute it. The laptop line
is 972px, the whole rem nearest the ~960px the user set. Measured: 60.4 characters a line in B612
and 64.1 in Roboto at the base step, inside the ≤70 review consensus.

**The angular framing of line length is ErgoUI's own extension, not a cited result.** Reading studies
report characters per line, and the strongest modern result (Atilgan, Xiong & Legge 2020) is a floor
of 13 with no upper bound. The argument for degrees (character count depends on the face) is stated
in `tokens-theme.css` so it can be argued with.

## Colour

Colour is extra, `@ergoui/ergoui/extra/colors`, and still held by its contracts. Three palettes,
aggregated by `extra/colors/colors.css`:

- **Eigengrau** is the neutral ramp, in OKLCH, its lightness deliberately uneven: 50–300 close
  together for several surfaces, 300–500 carrying the big steps. See
  [eigengrau-lightness-distribution](./docs/decisions/2026-08-09-eigengrau-lightness-distribution.md).
- **Viridis is for data visualisation only:** never text, a surface, a control, an accent, a status
  or a brand colour, and no token derives from it. Its hue moves with its lightness, so it has no
  darker version of any colour. See [viridis-is-for-data](./docs/decisions/2026-10-10-viridis-is-for-data.md).
- **Twelve hue families**, named by OKLCH angle, each stop at the WCAG luminance of the same
  eigengrau stop, so eigengrau's contrast table is every family's. `hues.css` is generated: change
  `scripts/generate-hues.js` and run `bun run generate:hues`, never the file. Under red-green colour
  blindness the warm half all but merges, so status always needs a word or icon. See
  [hue-families](./docs/decisions/2026-10-11-hue-families.md).

**Semantic tokens** (surface, raised, sunken, on-surface, muted, border) are held by contract to
4.5:1 for text and 3:1 for borders on every surface in both schemes. Each has a raw value per
scheme, which is what a theme overrides. Five roles: accent, danger, warning, success, info, each
with its colour, its text colour and its surface.

- **Regions:** light on the root and `[data-theme="light"]`, dark under the OS preference and on
  `[data-theme="dark"]`; `data-theme="system"` follows the OS inside a pinned subtree. Every themed
  element declares its scheme and paints itself, because a widened scheme with nothing painting is
  half dark.
- **The Tailwind colour utilities read the token on the element, not on the root**, or the root's
  scheme is carried into every region. That is why the theme block is `inline`.
- **Not `light-dark()`:** a custom property holding it resolves where it is declared, so a dark
  subtree under a light root stays light (measured). So the dark mapping is written twice, once per
  trigger, and a contract asserts both agree.
- **Dark is not an inversion:** surfaces keep their order in both schemes, because in dark lightness
  is the only elevation cue.
- **Muted text is a position between text and surface, not a stop**, because the stops do not mirror
  across schemes.
- **The tint budget is 10%.** A tint of the text colour behind text is spent from that text's
  contrast; a contract asserts every text token clears 4.5:1 on it, and the palette ledger that
  nothing paints a heavier one.
- **Opacity-muted text** is held by contract in both schemes, because opacity composites differently
  per surface.
- **Grouping lines stay derived from the text colour**, with no 1.4.11 floor; form borders are the
  border token.
- **`::selection` is never inside `:where()`**, where a pseudo-element is invalid and silently
  dropped.
- **A theme preset is a file of token overrides on `[data-ergo-theme]`** (`@ergoui/ergoui/themes/moleskine`,
  experimental), imported after the library. Its overrides are in the
  base layer, which beats the `theme` layer the tokens are in.
- **The docs wear the moleskine theme, light in every OS setting,** so a `data-theme="light"` region
  inside shows the theme's paper. Colour that names a role is a token or a tint of the text; palette
  colours belong only on specimens that paint their own surface and text.

See [semantic-token-layer](./docs/decisions/2026-10-10-semantic-token-layer.md).

## Focus

**The ring is a box-shadow, not an outline**, for control over offset and colour, and **every ring is
paired with a transparent outline, never none**: forced colours removes shadows and repaints
outlines, so the outline is the ring there. The ring's gap is the system colour Canvas, resolved at
the focused element, deliberately: a token on the root would bake the root's surface into every
themed region. The page fallback has zero specificity, so a component's ring always wins. A range
input takes an outline in the ring's tokens instead, because a box-shadow wraps a slider's track
awkwardly. See
[focus-ring-box-shadow](./docs/decisions/2026-02-22-focus-ring-box-shadow.md).

## Integration

**Tailwind 4, preflight included, is assumed.** What preflight supplies is not duplicated, and a
consumer who skipped it is not tested for.

**A rule on an element reaches markup the page did not write, so each way of integrating is its own
entry point**, in layers that lean only on those below
([core-more-extra](./docs/decisions/2026-12-14-core-more-extra.md)):

- **core** (`src/lib/styles/core/`): its parts are each an entry point, `@ergoui/ergoui/core/<part>`.
  The `-theme` parts hold the tokens, in Tailwind's `theme` layer so an override in any layer wins;
  the others are utilities (`-utilities`) and variants (`-variants`), each after the theme it reads. Each suffix has a hub, imported in this order: `core/theme`, `core/variants`, `core/utilities`.
  Inert until named, `ergo-responsive-rem` included. A part never imports another; the parts each needs are
  recorded in `e2e/entry-points.test.js`, read from the source.
- **more** (`src/lib/styles/more/`): `more/base` (tokens, line width, the control,
  overlay and screen-reader utilities), imported once before any unit and inert; then `more/focus`, and
  one unit per element (`more/hr`), grouped in the HTML specification's content
  categories (`more/grouping`, folders of the same name); `more/elements` is every unit.
- **extra:** colour (`@ergoui/ergoui/extra/colors`: the palettes, the semantic tokens, the regions
  and the scheme) and the experimental layouts, components and themes. Colour comes before more in
  the whole library because the element units still read its tokens.

The `exports` map in `package.json` is the interface; the file layout is not.

- **Importing a unit styles nothing.** Each element has a class (`ergo-hr`), and its plain tag takes
  that class inside `ergo-base` or under `ergo-yolo`. `data-ergo-defaults="off"` stops the units on a
  subtree and gives back what markup without them would inherit. Not `@scope`, because its proximity
  outranked a consumer's later rules (measured, both engines).
- **A consumer's utility beats an element's class.** Tailwind orders utilities by property, so every
  element class starts with its sort key, `--tw-sort`, and a nested condition is in `:where()`;
  without either, `ergo-p m-0` keeps its margin (measured).
- **A component depends on core, the colours and `more/base` only** and renders the same with no element rules
  (`e2e/experimental/entry-points.test.js`).
- **A unit is written in utilities on core's tokens** (`@apply` of `ergo-text-*`, `font-bold`,
  `mb-(--ergo-half-line)`), and a declaration by hand is for what no utility says.
- **An element rule lives in its element's unit, or in more's focus unit**, never in a component or layout. A
  declaration several units share is a `more/base` utility, never a copy.
- **A unit never imports what comes before it:** Tailwind does not deduplicate imports (measured), and a
  copy after a theme resets the theme.
- **No `!important` inside a layer:** it reverses the layer order and beats everything a consumer
  writes.

See [granular-opt-in-and-opt-out](./docs/decisions/2026-10-12-granular-opt-in-and-opt-out.md).

## Experimental

**Experimental is built, shipped and shown, but not held to its claims.** Every layout and
component and the theme presets are extra, in `src/lib/styles/extra/`, their scripts in
`src/lib/experimental/utils/`, and their pages under `/docs/extra`, so the stable scope is core and
more. Experimental is a status, not a folder: colour is extra too, and held. **A page's status is
`nav.js`'s, never its URL's** (`isExperimental()`): an experimental section marks all its pages, and a
link can mark one.

- **One build:** `@ergoui/ergoui` imports the experimental CSS and scripts after the stable parts, and no
  other entry point does but `@ergoui/ergoui/themes/*`. Not a separate entry, because a consumer would have
  to know which import holds what.
- **Out of the default test run:** their tests are in `e2e/experimental/` and beside their scripts,
  and `ERGO_EXPERIMENTAL=1` runs them; axe skips the experimental pages without it, and nothing
  snapshots them. The source ledgers read them anyway, because a ledger guards the whole library.
- **The semantic layer, eigengrau and the hue families are held**, though their pages are
  experimental: the element defaults still resolve through them.
- **The docs draw their own breadcrumb, pager and covers with experimental classes**, so a change to
  those shows on every page.
- **The docs index lists no experimental page:** its Extra section is a linked title, and
  `/docs/extra` lists them all.

## Element Defaults

- **Every rendered element is styled or opted out with a reason** (`e2e/element-coverage.test.js`),
  so an unstyled element is a gap in a known list. See
  [element-coverage-ledger](./docs/decisions/2026-08-09-element-coverage-ledger.md).
- **Keyboard-only rings** (`:focus-visible`), targets at least a touch target, native checkboxes and
  radios, and borders tinted from the text colour so they fit any theme.
- **Shared declarations are utilities** (the ring, the field box, the disabled look), so the controls
  cannot drift apart and a page can use them without the element units.
- **The select's arrow is a token per scheme**, not `light-dark()`, which the build ties to a page
  unit.
- **Words wrap inside the line:** body text hyphenates, code never does (a hyphen in an identifier
  reads as part of it).
- **Opted out because the rule would be worse than none:** `q` (the browser picks quotation marks by
  language) and `time` (no visual role).
- **Preflight caps only images and video**, so the embedded unit caps the rest.
- **Only a link wears a plain solid underline**, because with the link colour inheriting, the
  underline is all that marks it: `ins` is doubled, `abbr` dotted, `u` wavy.
- **Generated content is announced**, so a decorative glyph carries empty alternative text.
- **A scrollable `pre` or a framed page needs markup CSS cannot add** (focusability, a role, a
  name).

## Layouts and Components

All experimental (see Experimental): this is their design so far.

**Layouts** are ten primitives in `src/lib/styles/extra/layouts/` that accept Tailwind gap and alignment
utilities as overrides: stack, center, cluster, cover, grid, prose, sidebar, split, switcher, and the
app shell. The centre keeps its padding out of the content width; the grid and the switcher stay
inside narrow screens without media queries. **The app shell follows the thumb:** a bottom bar in
portrait, a side bar on the side of the hand in landscape, a top bar two body lines tall from laptop
up, so the content starts on a line.

**Navigation (breadcrumb, nav list, pagination)** is semantic markup and a class, no JS.

- **Inside a navigation landmark the underline rule inverts:** discrete targets in a list drop it at
  rest. See [navigation-underline-inversion](./docs/decisions/2026-08-09-navigation-underline-inversion.md).
- **A nested nav list indents the label, not the box**, so the deepest targets keep their full size.
  The active bar is on every item, so marking one never reflows.
- **Pagination sets a minimum width too**, or a one-digit page is a target one glyph wide. The
  ellipsis is not a link, and on the first page the previous control is absent, not disabled.

**Tabs** are the APG pattern, with behaviour from `initTabs()`.

- **Roles come from the code that implements them**: the markup is a working table of contents
  without script. See [aria-roles-from-behaviour](./docs/decisions/2026-08-09-aria-roles-from-behaviour.md).
- **Selection is styled from `aria-selected`**, so what looks selected is what is announced.
- **Automatic activation by default**; manual for expensive panels. Vertical needs both the class
  and the attribute: the script does not infer behaviour from class names.

**Dialog** is a native `<dialog>` opened modally, so the platform supplies modality, focus
containment and Esc.

- **Labelling is mandatory and no tool enforces it** (axe never evaluates it on a native dialog).
- **A click outside closes it**: `closedby="any"` is in the documented markup, because CSS cannot
  change behaviour and the platform's light dismiss needs no script. Leaving it off opts out.
- **The scroll lock applies only while a modal dialog is open**, not to a non-modal one, with a
  stable gutter so the page does not shift. `ergo-no-scroll-lock` on a dialog opts out; the drawer
  always locks.
- **Its surface is the raised token, not the system Canvas**, which in dark is the engine's colour.
- **The overlay dims and blurs the page, with no variable to tune it:** Tailwind's `backdrop:`
  variant does that on one dialog, and its utilities outrank the library's layers.
- **A transparent border, not none**, so forced colours draws an edge.
- **Its width is a task surface, not a reading measure**, so it is not capped at the line width.

**Drawer** is a modal dialog against an edge.

- **No `:dir()` anywhere in the library:** the build rewrites it as language selectors. Direction
  comes from logical properties.
- **A strip of page always shows**, at least a touch target wide, and every drawer needs a close
  button, because WebKit cannot close one from the strip. No drag handle, because nothing drags.

See [ergo-drawer](./docs/decisions/2026-10-11-ergo-drawer.md).

**Dropdown** is a popover held against its button by anchor positioning.

- **A disclosure without script, a menu only on request:** enhancing a list of links would make it an
  application menu, so there is no enhance-all.
- **Its position keywords follow the region's direction**, not the viewport's.
- **Its edge is the border token**, the only line that holds on every surface.
- **Open:** a menu taller than the space on both sides of its button runs off the screen.

See [ergo-dropdown](./docs/decisions/2026-10-11-ergo-dropdown.md).

**Tooltip** is a native hint popover shown on interest, with a script fallback where the platform
lacks it (WebKit), on Chromium's timings. It meets WCAG 1.4.13 in both paths, spans its trigger
rather than centring on it (a wide hint would overflow), has no arrow (which would point wrong after
a flip), uses inverse colours, and is body size, because it is read. See
[ergo-tooltip](./docs/decisions/2026-10-11-ergo-tooltip.md).

**Card** is a box on the raised surface, with an edge, that spaces what is in it.

- **A container owns its spacing:** half a line of padding on every side is the whole inset (the
  first and last children lose their outer margins), so an empty card is one line tall and a card of
  whole lines is whole lines; one line below it. Children keep the margins and trim they have
  anywhere else.
- **The edge is the divider colour, not the border token** (a card in the control colour reads as a
  field), drawn over the content so it takes no space.
- **Regions** (header, body, footer) are `ergo-region` and `ergo-action-zone`, shared with the
  dialog so the two cannot drift. A card holding them gives up its padding and becomes a column, so
  its footer sits at the bottom of a stretched card; a card without them stays a block, where
  margins collapse.

See [ergo-card](./docs/decisions/2026-10-12-ergo-card.md).

**Badge** is a word or number set apart in a line. **One size:** 1em of its context. It keeps the
line's height, has round ends so it does not look like a button, and is a label, not a control. No
accent variant: accent is the colour of links and buttons. See
[ergo-badge](./docs/decisions/2026-10-12-ergo-badge.md).

**Divider** is a label with a rule either side, on the element the label already is. No separator
role, which would hide the label from screen readers. A vertical rule is drawn from
`aria-orientation`, so the rule drawn is the rule announced. The rule is a colour, not an opacity,
which forced colours would keep. See [ergo-divider](./docs/decisions/2026-10-12-ergo-divider.md).

## JS Utilities

- **`announce()` inserts an empty live region before its text**, because screen readers must
  register the region first, and styles itself inline so it works without the CSS. Under a modal
  dialog the region goes inside it, because the rest of the page is inert.
- **`trapFocus` listens on the document**, not the container, or the trap ends the moment focus
  leaves by a route it did not mediate. Traps stack and only the newest acts, because two that both
  pull focus back recurse.
- **`getFocusableElements` returns tab order, not DOM order**, or wrapping goes wrong whenever a
  positive tabindex is present.
- **Orientation:** the Screen Orientation API with a Safari fallback that polls, because Safari fires
  the change event before the value updates. Initialisation is refcounted, and teardown restores the
  attribute, because markup may hardcode it as the pre-script fallback. See
  [orientation-detection](./docs/decisions/2026-02-22-orientation-detection.md).

## Browser Traps That Shape Choices

- **The build rewrites selectors** to older targets (`:dir()` becomes language selectors,
  `light-dark()` custom properties), and the dev server does not, so contracts run against the
  build.
- **WebKit resolves rem at 16px in the root element's own properties**, so nothing rem-sized goes on
  the root except custom properties.
- **Mobile viewport height jumps with the address bar**, so heights use the dynamic viewport unit.

## The Docs Site

- **`src/routes/docs/nav.js` is the single source of truth for navigation**, in reading order, not
  scanned from the filesystem; a test holds the two equal. Its sections follow the layers: Getting
  started, Core, More, JS utilities, Extra.
- **A page's URL is its source path** under `src/lib/styles` (`/docs/core/text-scale`,
  `/docs/more/forms/input-text`, `/docs/extra/components/card`), so a URL names its layer and entry.
  A core page is named for its topic, without the `-theme`, `-utilities` or `-variants` of its files.
  A page that covers more than one unit sits under the nearest one until it is split.
- **The docs dogfood the library's navigation**: a breadcrumb above every page and a pager below.
- **Chrome is classes in `src/routes/layout.css`**, not utility strings, and **no card wrappers**: a
  section is bare on the page surface.
- **The page is `.docs-paper`,** over the cover's colour on the root, inside glowing-ice's
  `PageTransitions`, so each page brings its own paper while two pass; on `<body>` they would show
  through each other. It draws its rhythm on `.docs-paper::before`, masked to the centred line
  width: a solid line at each body line, `0.1rem` thick (3.3% of a line; Moleskine's ruling measured
  3.2–3.5%), the first line skipped. The moleskine ruling is darker than the tint budget, 1.32:1 on the paper, and every text colour still clears
  4.5:1 where a line crosses it (computed). The chrome is whole lines, and the pager's text is
  trimmed, but the pager sits a line below the page body, so it is on the lines only where the body
  ends on one: CSS cannot round a height to whole lines, and a script that pads the body was
  declined.
- **The landing and the 500 page are a notebook's cover** (`.docs-cover`), the 404 its first page
  (`.docs-lost`). Leaving the landing opens the cover, with sound (`cover-sound.js`): glowing-ice
  keeps both pages on screen (`transition-rules.js`), and `layout.css` moves them. Its traps:
  - Playwright's WebKit draws the cover's 3D turn unlike Chromium, so how it looks in Safari is
    checked by hand; `e2e/cover-transition.test.js` holds the rest.
  - Nothing may make `.glowing-ice-page` a stacking context at rest (`z-index`, `isolation`), or the
    cover closes underneath the docs.
  - The move is named on each page's element, not on the root, where a move that ends late would
    cut the next one short.
  - Back and forward carry no gesture, so they sound only once a click has started the audio
    (`e2e/cover-sound.test.js`): audio resumed without a gesture plays late, at the next click.
  - `/500` is a `+page.js` only, and the route walk counts any `+page` file, so the suites that
    walk the routes find it. The 404 is no route, so `e2e/snapshots.config.js` lists it, and
    `e2e/error-pages.test.js` covers both pages.
- **Every other move between pages plays cuelume-svelte's `navigate` sound**, falling on Back, from
  `InteractionSounds` in the root layout. The cover is left out, because it has its own sounds. A dev
  dependency, so the library ships no sound.
- **Spec pages open alike:** a title with no margins, the lede on the next line, then an `hr`, so
  the lede sits on a ruler line. The index has no lede.
- **Faces:** B612 for text, B612 Mono for code, Atkinson Hyperlegible Next for headings, one cut in
  both schemes. The adjust draws them all at the x-height of the sentence they are in.
- **Spec pages do not override the type scale:** the element defaults size their headings.
- **The core pages and every `more` page but `base`, `focus`, `elements` and the forms are markdown** (`+page.svx`, mdsvex, opened by `DocsTemplate.svelte` from their
  frontmatter's title and lede), so their prose is bare elements and only the element defaults can
  style it: a default that looks wrong there is fixed in the library, not on the page. A class on one
  is `ergo-*` or a specimen's, named with its reason in `e2e/docs-markdown.test.js`. Every fence
  needs `label="…"`, its region's name. mdsvex 1.2.0 writes the closing tag twice for a Svelte block
  opened and closed on one line (pngwn/MDsveX#1345, open), so a block goes on lines of its own.
- **The dials are a devtool, in the dev server only** (`src/devtools/dials/`, mounted by the root
  layout): dialkit's panel on every page sets the root's rem unit, spacing step, leading and line
  width, and the page's trim, from the page's own measured values, and overlays the spacing grid in
  thin blue. Outside `src/lib` and behind `import.meta.env.DEV`, so neither the package nor the
  build holds dialkit (`e2e/devtools.test.js`). Its entry in the Vite DevTools dock, in the Svelte
  tools' group, opens it in a browser the dock trusts; one it does not trust keeps dialkit's own
  button, which is why the layout still mounts it. No Save: a moved figure goes into the tokens by
  hand, with its record. See [tuning-bench](./docs/decisions/2026-12-15-tuning-bench.md).
- **A specimen heading is `role="none"`**, so a page's outline is its own title and sections, and a
  full-width demo, which has no title on screen, has a visually hidden `h1`.
- **A wide table goes in `ScrollRegion.svelte`**, which gives the scrolling box its focus, role and
  name.
- **The site is static files for GitHub Pages** (`adapter-static`, `.github/workflows/pages.yml`):
  every page is rendered at build time, and `404.html` boots the app for any other URL, so the 404
  and `/500` (which only throws, so it is not prerendered) render in the browser. A link to a
  missing anchor fails the build on a stable page; the experimental pages are exempt.
- **SvelteKit 3:** no `svelte.config.js` (options go to the Vite plugin), and the docs import
  `#lib/…`, not `$lib`.

## Testing

- **Contracts over snapshots:** computed values asserted in `e2e/contracts.test.js` are the
  load-bearing suite. See
  [contract-tests-over-snapshots](./docs/decisions/2026-08-09-contract-tests-over-snapshots.md).
- **Snapshots are a local tool, not a gate:** no baselines are committed, and
  `e2e/snapshots.test.js` is out of the default run. `npm run snapshots:record` before a change,
  `npm run snapshots:compare` after. It walks every stable route, in both schemes at every tier,
  plus the states in `e2e/snapshots.config.js`; a page's files are in its URL's folders, and shots
  leave out the ruler, breadcrumb and pager, which have shots of their own. Not committed baselines
  yet: while the design changes daily, every run was regenerate-and-approve, and the tree was 115MB
  in git.
- **Ledgers read the source**, because an opted-out value renders identically at the default tier:
  element coverage, spacing, type scale, palette, entry points.
- **Resolve a token by measuring it on a probe**, not by parsing its text.
- **axe runs on every route, in both schemes, read from `src/routes`**, never a hand-kept
  list (the experimental pages only under `ERGO_EXPERIMENTAL=1`). It cannot see non-text contrast, placeholders, closed dialogs or a native dialog's name, and
  it passes text the colour of its background, so those claims belong in contracts.
- **A snapshot's per-pixel threshold is blind to a change of grey** under about 53 levels (computed
  from pixelmatch), so measure such changes instead.
- **The focus trap and `announce()` are tested in a browser** (`e2e/js-utilities.test.js`), because
  jsdom moves no focus on Tab, computes no visibility and has no modal dialogs.
- **Chromium runs everything; WebKit re-runs the contracts**, because `:has()`, `color-mix()`,
  `:modal`, the scrollbar gutter and starting styles are load-bearing and one engine cannot vouch
  for them.
- **Playwright cannot emulate device orientation**, so tests set the attribute by hand.
- **Light checks between small steps**, full suites only at a checkpoint.

## Svelte

Use the Svelte MCP server for Svelte 5 and SvelteKit documentation, and run its autofixer on any
Svelte code written until it reports no issues.
