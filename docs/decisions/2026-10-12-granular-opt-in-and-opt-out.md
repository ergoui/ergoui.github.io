# Granular opt-in and opt-out

## Decision

**Each way of integrating ErgoUI is its own import entry point.** The CSS falls into three kinds, kept
apart:

- **infrastructure**, which does nothing until a page names it;
- **the page**, rules on the root and on everything;
- **elements**, one element at a time.

A project imports the entry points for what it wants, at the grain it wants: the whole library, a
kind, a category, one element. `@import 'ergoui'` stays the whole library.

### The three kinds

- **Infrastructure.** Importing it changes no pixel. It contains:
  - custom properties: the palettes, the semantic tokens and their mapping per scheme, spacing, type
    metrics;
  - utilities: `ergo-text-*`, `ergo-container`, `ergo-sr-only`;
  - variants: the device tiers and orientation;
  - `[data-theme]` regions, which apply only where the attribute is written.

  Layouts and components are classes built on it, equally inert until named, with entry points of
  their own.

- **The page.** Four units, each its own decision:
  - `calibration`: the root font size per tier, which makes rem mean degrees;
  - `scheme`: `color-scheme: light dark`, the root painted from the tokens, font smoothing and
    `::selection`;
  - `focus`: the fallback ring;
  - `motion`: the reduced-motion stop.
- **Elements.** One unit per element. Exceptions, each because the elements cannot be split:
  - **An element with the children that exist only inside it:**
    - `table`: caption, colgroup, col, thead, tbody, tfoot, tr, th, td;
    - `dl`: dt, dd;
    - `figure`: figcaption;
    - `details`: summary;
    - `fieldset`: legend;
    - `dialog`: its backdrop, and the scroll lock it sets on the root.
  - **Lists:** `ul`, `ol` and `menu` share `li` and the rules for nested lists.
  - **Controls that must look alike:**
    - `button` covers `<button>` and `input` of type button, submit and reset;
    - `input-text` covers every text-like input type and `input` with no type.

    Checkbox, radio, range, colour and file inputs are units of their own.

  That makes about sixty units, where there are fifteen files today (eight category files,
  `rhythm.css` and six form files).

### The entry points

| Entry point             | What it brings in                                                                                |
| ----------------------- | ------------------------------------------------------------------------------------------------ |
| `ergoui`                | Everything, as today                                                                             |
| `ergoui/infrastructure` | The inert vocabulary. Imported first, exactly once, by every project that does not take `ergoui` |
| `ergoui/page`           | All four page units; `ergoui/page/calibration` and so on, one at a time                          |
| `ergoui/elements`       | Every element unit; `ergoui/elements/tabular`, by HTML category; `ergoui/elements/hr`, one alone |
| `ergoui/layouts`        | Every layout; `ergoui/layouts/stack`, one alone                                                  |
| `ergoui/components`     | Every component; `ergoui/components/card`, one alone                                             |

Some ways in:

- **The whole thesis:** `ergoui`.
- **An existing app** that keeps its own element styles and rem: infrastructure, layouts and
  components. Nothing changes until it writes a class.
- **Hand-picked:** infrastructure, `page/calibration`, `elements/table`, `elements/hr` and
  `components/card`.

`package.json`'s `exports` maps each name to a file. **The file layout stops being the interface**:
the `ergoui/styles/*` paths that expose raw files today are withdrawn, so files can move without
breaking a consumer.

### The boundary in markup

Some markup the page did not write, such as a third-party widget or a CMS fragment, needs to be left
alone. For that there is a subtree grain:

- `data-ergo-defaults="off"` stops the element units inside a wrapper.
- `"on"` starts them again further in.
- On `<html>`, `"off"` makes the elements opt-in, one region at a time.
- Setting nothing means what happens today.

Page units are page-wide by definition and are left out by import only.

### Rules for everything written from now on

1. **A component depends on infrastructure and nothing else.** It renders correctly with no page or
   element units loaded.
2. **No `!important` inside a layer.** Important declarations reverse the layer order, so an
   `!important` in `@layer base` outranks everything a consumer can write except an inline style.
3. **A declaration shared by several units is written once**, as an infrastructure utility that each
   unit applies with `@apply`, and never copied.
4. **A unit's entry point never imports infrastructure.** Tailwind does not deduplicate imports, so
   every unit would carry its own copy of the tokens. Worse, a copy imported after a theme would
   reset the theme.
5. **Every element rule stops at the boundary**, held by a source ledger.

Recorded before it is built. Built the same day, with departures: see the addendum at the end.

## Rationale

**Tailwind leaves elements bare for a reason, and the reason applies here.** Preflight strips the
browser's styles rather than replacing them, so a utility string is the whole of an element's style.
With a library's defaults underneath, the same string becomes a set of changes to the library's
choices, and the consumer has to know those choices to write it. Tailwind also keeps its own global
layer optional: 4.3.2 exports `tailwindcss/preflight` separately from `theme` and `utilities`. Its
ecosystem styles elements by region instead, with the typography plugin's `prose` and `not-prose`.

**Cascade layers took care of one cost, not all of them.** The defaults are in `@layer base`, so any
utility and any unlayered rule beats them, whatever the specificity. Three costs remain:

- **An override works one property at a time, and the consumer has to know which properties were
  set.** `<hr class="my-4">` still gets the `hr` default's top padding, which the utility never
  mentioned.
- **Upgrades reach into the consumer's components.** When a default changes, every component that
  never set that property changes with it.
- **Defaults reach markup the page did not write.** A widget built against preflight gets ErgoUI's
  buttons, tables and form controls whether or not it was built for them. A widget in shadow DOM is
  untouched, except by what inherits.

**Infrastructure has to be apart from elements, because only infrastructure is safe to include
anywhere.** Today the two are mixed in the same files:

- `colors/semantic.css` declares the tokens and also paints the root with them;
- `theme.css` holds `@theme` durations and safe-area insets next to `color-scheme`, the focus ring
  and the motion stop.

So a project that wants only the tokens gets a page that follows the OS into dark. Separated, the
tokens can sit under a page that has its own design, its own reset and its own rem.

**Elements have to be units, because a category is still a blanket.** A project that wants the
library's tables but not its form controls should not get lists with them. The categories stay, as
aggregate entry points, named for the HTML specification's content categories (see
[element-coverage-ledger](./2026-08-09-element-coverage-ledger.md)).

**Entry points, not switches.** Every scenario is a list of imports, and a rule that is not imported
does not exist on the page. The alternatives in the last section all ship every rule and then try
to stop it.

**The list of rules that style without being asked is short and can be named.** Everything with a
class name is opt-in already. What is not:

| Today                      | What it does to a page that imports it                                                                                                             | Becomes                                                            |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| `breakpoints/root-rem.css` | Sets the root font-size per tier, 16 to 32px. Every rem moves, the consumer's Tailwind spacing included: `p-4` is 20px on a tablet and 32px at 4K. | `page/calibration`; it is the root, so no scope                    |
| `colors/semantic.css`      | Declares the tokens, and paints `:root` and every `[data-theme]` element with them                                                                 | Infrastructure, plus the root painting in `page/scheme`            |
| `theme.css`                | `@theme` values; `html { color-scheme: light dark }`; font smoothing; the `:where(:focus-visible)` ring; `::selection`; the reduced-motion stop    | Infrastructure, plus `page/scheme`, `page/focus` and `page/motion` |
| `defaults/*`               | 71 elements, `body`'s leading and the `:root:has(dialog:modal)` scroll lock among them                                                             | Element units                                                      |

**One of those rules could not be opted out of at all.** The reduced-motion stop is
`*, *::before, *::after { transition-duration: 0.01ms !important; … }` inside `@layer base`. Measured
in Chromium and WebKit, a Tailwind `!important` utility, an unlayered `!important` rule and an
ordinary rule all lose to it. Only `style="… !important"` on the element wins, so a progress spinner,
whose motion carries information, has no way back. Moved out of the layer and still `!important`, the
rule stops every ordinary declaration as before, and any `!important` the consumer writes overrides
it. That was measured in both engines too. Fixed first, before the rest is built: `Contract: reduced motion` holds both
halves.

## Architecture

### Shared declarations are utilities

Several elements share rules today:

- `strong, b`;
- `sub, sup`;
- `small, kbd, samp`;
- the italic toggle across `em`, `i`, `cite`, `dfn` and `var`;
- the box every form control draws;
- the containment of embedded content.

Split into units, each such rule is written once as an `@utility` in infrastructure, and each unit
applies it. Measured with Tailwind 4.3.2: `@apply` of a custom utility works in `@layer base`,
inside `@scope`, and with nested states such as `&:focus-visible`; and no class is emitted unless the
markup uses it.

The utilities are classes as well, so a page that takes no element units can give one element a
default's look by class. That makes their names public, and they are documented like any other
class.

### Rhythm moves into each element

`rhythm.css` sets the block margin for thirteen elements at once. Each element's unit now carries its
own margin, from the same token, so taking `ul` takes its margin. The coverage test stays the list
of every element; `rhythm.css`'s role as the list of block elements ends (an addendum on
element-coverage-ledger records this). Leading and the rendered-rhythm contract are unaffected.

### Known breaks of rule 1

`ergo-dialog` and `ergo-drawer` rely on the `dialog` defaults for the surface, the transparent
border, the backdrop and the scroll lock. Whether the other eleven components render correctly with
no defaults has never been tested. Both are fixed when this is built, and a contract renders every
component with only infrastructure loaded.

### The boundary

`@scope (:root:not([data-ergo-defaults="off"]), [data-ergo-defaults="on"]) to ([data-ergo-defaults="off"])`
wraps every element unit. Measured in Chromium and WebKit:

- the nearest attribute wins at every depth: "off", then "on" inside it, then "off" again;
- the element carrying either attribute is outside the defaults itself, so the attribute goes on a
  wrapper.

**It stops ErgoUI's rules, not inheritance or rem.** Inside "off", text still inherits the page's
colour and `body`'s leading. That leading is a length, so a widget that enlarges its text without a
leading of its own gets lines too tight for it (see
[rendered-vertical-rhythm](./2026-10-10-rendered-vertical-rhythm.md)). So the boundary sets
`line-height` back to preflight's ratio, `1.5`, on itself. Every rem inside is still the calibrated
one.

**The cost of `@scope`:**

- It is newer than all three build targets (Chrome 111, Safari 16.4, Firefox 128).
- Lightning CSS passes it through unchanged (measured).
- So an engine without it drops every element unit, not just the boundary.

Rule 1 makes that a clean fallback: such a browser gets preflight's bare elements, with every
layout and component still working. Engine support is checked again when this is built.

## Consequences

- **Rem cannot be opted out below the root.** A page that takes `page/calibration` takes it
  everywhere. A page that leaves it out loses the angular claims: ErgoUI's sizes are then in the
  reader's rem, still in proportion to each other, but no longer constant in visual angle.
- **More configurations to test.** Contracts still run against the whole library. New ones cover:
  - a page with infrastructure alone, which renders exactly what preflight alone renders;
  - each entry point compiled with infrastructure alone, changing nothing outside its unit;
  - every component with only infrastructure;
  - an element inside "off", which computes preflight's values;
  - "on" inside "off";
  - the boundary's leading.

  Source ledgers hold rules 2 to 5.

- **`@import 'ergoui'` keeps its meaning,** and the docs site renders as today. A spec page lists
  the entry points and shows the boundary around a foreign widget.
- **The defaults are rewritten, not moved.** Shared rules are pulled out into utilities and
  `rhythm.css` is dissolved, which touches every element rule. The rendered output must not change,
  and the existing contracts and snapshots are the check that it has not.

## Alternatives Considered

**Keep the blanket import and document how to override it.** Rejected. An override needs the consumer
to know which properties were declared, it shifts on every upgrade, and it cannot single out a
third-party widget.

**Units by HTML category only.** This was this record's first draft. Rejected, because a category
is still a blanket: tables come with lists, and inputs with buttons.

**One entry point with switches**: custom properties that turn units off, or a plugin option.
Rejected. CSS cannot delete a rule by a variable, so every rule would ship and then have to be
neutralised, and the neutralising is the same override problem again. A plugin option would also
move configuration out of CSS, against Tailwind 4's CSS-first design.

**Opt-in only, like `prose`, as the default.** Rejected. ErgoUI's argument is that bare HTML should
be ergonomic without a class. `data-ergo-defaults="off"` on `<html>` gives the opt-in to any page
that wants it.

**Unit entry points that import infrastructure themselves**, so that any unit works alone. Rejected,
because Tailwind does not deduplicate imports (measured: three copies from three imports), and a
copy after a theme would reset the theme.

**A class as the boundary (`ergo-not-defaults`, like `not-prose`).** Rejected. The boundary is a
setting that takes a value and nests, like `data-theme`. As with `data-theme="system"`, an "off" with
no "on" would be a one-way door.

**Zero specificity everywhere (`:where()`).** Rejected, because layers already make specificity
irrelevant across layers, and it does nothing for the three remaining costs.

## Addendum, 2026-10-12: as built

Built the same day, on `feat/entry-points`. Where the build departed from the decision above:

**The boundary is a selector condition, not `@scope`.** Measured in Chromium and WebKit: scope
proximity outranks order of appearance, so a consumer's own `@layer base { h2 { … } }`, written after
the library, lost to the library's scoped rule (40px where the consumer wrote 7px). That is the
ordinary Tailwind way to customise an element, and a boundary that broke it would have added exactly
the override cost this record exists to remove. So each unit wraps its rules in one condition, by CSS
nesting, and names each rule's subject with `&`:

```css
:where(:root:not([data-ergo-defaults='off']) *, [data-ergo-defaults='on'], [data-ergo-defaults='on'] *)
:not(:where(:not(:root)[data-ergo-defaults='off'], :not(:root)[data-ergo-defaults='off'] *)) {
	h2& { … }
}
```

`:where()` and `:not(:where())` add no specificity, and a contract holds that a consumer's later rule
still wins. It also works at every build target, so the fallback cost recorded for `@scope` is gone.
The price is in the semantics: plain selectors cannot find the nearest attribute at any depth.

- `off` stops the element units on an element and everything inside it, and nothing inside restarts
  them.
- On `<html>`, `off` makes them opt-in, and `on` marks the regions that get them.
- An `off` inside such a region stops them again.

The element carrying the attribute is itself on the side the attribute names (under `@scope` it
would have been outside either way). The body unit gives a boundary preflight's leading back, as
decided, and gives an opt-in region the body's leading.

**The units.** 59, not about sixty. Checkbox and radio share one (`input-checkbox-radio`), and so do
`sub` and `sup` (`sub-sup`), because each pair must look alike. Every block element's unit carries its
own margin, and `rhythm.css` is gone (see the addendum on element-coverage-ledger).

**Rule 3, as built: a single value several units share is a token; a group of declarations they
must keep identical is an infrastructure utility.** There are five utilities:

- `ergo-ring`, `ergo-field` and `ergo-disabled`, in controls.css;
- `ergo-dialog-surface` and `ergo-scroll-lock`, in overlays.css.

`strong` and `b`, the italics and the smaller inline runs each repeat a one-line declaration whose
value is a token.

**Infrastructure took two corrections.**

- The root's OS-dark mapping moved to `page/scheme`. Following the OS is the page's decision, and
  without the page unit the root stays light and the components with it. The dark mapping is now
  written three times, and a contract compares all three.
- The select's arrow became the token `--ergo-select-arrow`. It had been `light-dark()`, which the
  build lowers to custom properties that exist only beside a `color-scheme` declaration, a page unit.

**Rule 1 is held by a contract.** It builds each component's spec page without the page and element
units and compares the component's own boxes.

- **Red first:** `ergo-dialog` and `ergo-drawer` took their edge, surface, shadow, backdrop and scroll
  lock from the `dialog` unit. The dialog title also took its size from its heading level, and now
  takes h3's at any level, as the card title does.
- **Two boxes are exempt by design:** the card's stretched link and the dropdown's trigger are the
  page's own link and button, and their look stays the link's and the button's.

**Exports.** 80 entries.

- Every unit, category, page unit, layout and component has one, and a contract compiles each by
  its package name.
- `ergoui/styles` stays as an alias of `ergoui`.
- `ergoui/styles/*` is withdrawn.

**The reduced-motion stop** was fixed first, as recorded above, and is now `page/motion`.

---

## Addendum (2026-12-04) — the boundary gives back wrapping as well as leading

The body unit now sets `overflow-wrap: break-word` and `hyphens: auto` (a phone at the retuned
calibration holds about twenty characters a line; see the 2026-12-04 addendum on
[root-font-scaling](./2026-02-22-root-font-scaling.md)). Both inherit, so, like body's leading, they
would reach through a `data-ergo-defaults="off"` boundary into markup that asked for no defaults. The
boundary rule gives back `overflow-wrap: normal` and `hyphens: manual` beside preflight's leading,
and an opt-in region takes the body's values again. The boundary contracts compare every inherited
property, so a third inherited declaration on `body` needs the same pair of rules.

The component comparison now renders the "alone" page at the root the docs page had. Without
`page/calibration.css` the root is whatever the reader's is; the two renders matched without being
told to only while the mobile root was 16px, the browser default.

## Addendum (2026-12-13) — the package is `@ergoui/ergoui`

The package is published as `@ergoui/ergoui`, under the `ergoui` npm organization, and every entry
point above keeps its path under that name: `@ergoui/ergoui/infrastructure`,
`@ergoui/ergoui/elements/hr`. Not the unscoped `ergoui`, because npm refuses a new name equal to an
existing one once punctuation is removed ([npm's rule](https://blog.npmjs.org/post/168978377570/new-package-moniker-rules);
not tried), and `ergo-ui`, a React component library, is on npm.
