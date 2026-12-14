# Granular opt-in and opt-out

## Decision

**Each way of integrating ErgoUI is its own import entry point,** at the grain a project wants: the
whole library, a layer, an HTML category, one element. The layers and their entry points are in
[core-more-extra](./2026-12-14-core-more-extra.md). This record holds the element units, the
boundary in markup, and the rules every unit keeps.

**One unit per element, 59 in all.** The exceptions are elements that cannot be split:

- **An element with the children that exist only inside it:** `table` (caption, colgroup, col,
  thead, tbody, tfoot, tr, th, td), `dl` (dt, dd), `figure` (figcaption), `details` (summary),
  `fieldset` (legend), and `dialog` (its backdrop, and the scroll lock it sets on the root).
- **Lists:** `ul`, `ol` and `menu` share `li` and the rules for nested lists.
- **Elements that must look alike:** `button` covers `<button>` and the button, submit and reset
  inputs; `input-text` covers every text-like input and `input` with no type; checkbox and radio
  share `input-checkbox-radio`, and `sub` and `sup` share `sub-sup`.

Each unit carries everything its element needs, its block margin included. The units are grouped by
the HTML specification's content categories (see
[element-coverage-ledger](./2026-08-09-element-coverage-ledger.md)).

**The boundary in markup,** for markup the page did not write, such as a third-party widget or a CMS
fragment:

- `data-ergo-defaults="off"` stops the element units on an element and everything inside it, and
  nothing inside restarts them.
- On `<html>`, `off` makes them opt-in, and `on` marks the regions that get them.
- An `off` inside such a region stops them again.
- Setting nothing applies them everywhere.

The element carrying the attribute is on the side the attribute names. The page-wide units, focus and
motion, are left out by import only.

**Rules every unit keeps:**

1. **A component depends on core, the colours and `more/base` only.** It renders the same with no
   element units loaded.
2. **No `!important` inside a layer.** Important declarations reverse the layer order, so an
   `!important` in `@layer base` outranks everything a consumer can write except an inline style.
3. **A single value several units share is a token; a group of declarations they must keep identical
   is a `more/base` utility,** applied with `@apply` and never copied: `ergo-ring`, `ergo-field`,
   `ergo-disabled`, `ergo-dialog-surface` and `ergo-scroll-lock`.
4. **A unit never imports what comes before it.** Tailwind does not deduplicate imports, so every
   unit would carry its own copy of the tokens, and a copy imported after a theme resets the theme.
5. **Every element rule stops at the boundary,** held by a source ledger.

**The package is `@ergoui/ergoui`,** under the `ergoui` npm organization. Not the unscoped `ergoui`,
because npm refuses a new name equal to an existing one once punctuation is removed
([npm's rule](https://blog.npmjs.org/post/168978377570/new-package-moniker-rules); not tried), and
`ergo-ui`, a React component library, is on npm.

## Rationale

**Tailwind leaves elements bare for a reason, and the reason applies here.** Preflight strips the
browser's styles rather than replacing them, so a utility string is the whole of an element's style.
With a library's defaults underneath, the same string becomes a set of changes to the library's
choices, and the consumer has to know those choices to write it. Tailwind keeps its own global layer
optional too: 4.3.2 exports `tailwindcss/preflight` separately from `theme` and `utilities`. Its
ecosystem styles elements by region instead, with the typography plugin's `prose` and `not-prose`.

**Cascade layers take care of one cost, not all of them.** The defaults are in `@layer base`, so any
utility and any unlayered rule beats them, whatever the specificity. Three costs remain:

- **An override works one property at a time, and the consumer has to know which properties were
  set.** `<hr class="my-4">` still gets the `hr` default's top padding, which the utility never
  mentioned.
- **Upgrades reach into the consumer's components.** When a default changes, every component that
  never set that property changes with it.
- **Defaults reach markup the page did not write.** A widget built against preflight gets ErgoUI's
  buttons, tables and form controls whether or not it was built for them. A widget in shadow DOM is
  untouched, except by what inherits.

**Elements are units, because a category is still a blanket.** A project that wants the library's
tables but not its form controls should not get lists with them. The categories stay, as aggregate
entry points.

**Entry points, not switches.** Every scenario is a list of imports, and a rule that is not imported
does not exist on the page. The rejected alternatives all ship every rule and then try to stop it.

**The reduced-motion stop is unlayered.** Inside `@layer base`, its `!important` beat a Tailwind
`!important` utility, an unlayered `!important` rule and an ordinary rule (measured in Chromium and
WebKit), so a progress spinner, whose motion carries information, had no way back. Unlayered and
still `!important`, it stops every ordinary declaration, and any `!important` the consumer writes
overrides it. `Contract: reduced motion` holds both halves.

## Architecture

### The boundary

Each unit wraps its rules in one condition, by CSS nesting, and names each rule's subject with `&`:

```css
:where(:root:not([data-ergo-defaults='off']) *, [data-ergo-defaults='on'], [data-ergo-defaults='on'] *)
:not(:where(:not(:root)[data-ergo-defaults='off'], :not(:root)[data-ergo-defaults='off'] *)) {
	h2& { … }
}
```

`:where()` and `:not(:where())` add no specificity, and a contract holds that a consumer's later rule
still wins. It works at every build target. The price is in the semantics: plain selectors cannot
find the nearest attribute at any depth, so an `off` cannot be restarted from inside.

**It stops ErgoUI's rules, not inheritance or rem.** Inside `off`, text still inherits from `body`:
its leading, a length, and its `overflow-wrap: break-word` and `hyphens: auto`. A widget that
enlarges its text without a leading of its own would get lines too tight for it (see
[rendered-vertical-rhythm](./2026-10-10-rendered-vertical-rhythm.md)). So the body unit gives the
boundary preflight's `line-height: 1.5`, `overflow-wrap: normal` and `hyphens: manual`, and gives an
opt-in region the body's values again. The boundary contracts compare every inherited property, so a
new inherited declaration on `body` needs the same pair of rules. Every rem inside is still the page's.

### Shared declarations are utilities

The utilities are classes as well, so a page that takes no element units can give one element a
default's look by class. That makes their names public, and they are documented like any other
class. Measured with Tailwind 4.3.2: `@apply` of a custom utility works in `@layer base` and with
nested states such as `&:focus-visible`, and no class is emitted unless the markup uses it.

`strong` and `b`, the italics and the smaller inline runs each repeat a one-line declaration whose
value is a token, so they need no utility.

## Consequences

- **Rem cannot be opted out below the root.** `ergo-yolo` is on `<html>` or nowhere. Without it,
  ErgoUI's sizes are in the reader's rem, still in proportion to each other, but no longer constant
  in visual angle.
- **More configurations are tested.** Contracts run against the whole library, and the entry-point
  suite adds:
  - core alone, and core with `more/base`, render exactly what Tailwind alone renders;
  - each entry point, compiled by its package name, changes nothing outside its unit;
  - every component renders the same with no element units. The dropdown's trigger is exempt,
    because it is the page's own button;
  - an element inside `off` computes what it would with no element units;
  - `on` inside `off`, and the boundary's leading and wrapping.

  Source ledgers hold rules 2 to 5.

## Alternatives Considered

- **Keep the blanket import and document how to override it:** not that, because an override needs
  the consumer to know which properties were declared, it shifts on every upgrade, and it cannot
  single out a third-party widget.
- **Units by HTML category only:** not that, because a category is still a blanket: tables come with
  lists, and inputs with buttons.
- **One entry point with switches** (custom properties that turn units off, or a plugin option): not
  that, because CSS cannot delete a rule by a variable, so every rule would ship and then be
  neutralised, which is the override problem again. A plugin option would also move configuration
  out of CSS, against Tailwind 4's CSS-first design.
- **Opt-in only, like `prose`, as the default:** not that, because ErgoUI's argument is that bare HTML
  should be ergonomic without a class. `data-ergo-defaults="off"` on `<html>` gives the opt-in to any
  page that wants it.
- **Units that import what they need themselves,** so any unit works alone: not that, because
  Tailwind does not deduplicate imports (measured: three copies from three imports), and a copy after
  a theme resets the theme.
- **`@scope` as the boundary:** not that, because scope proximity outranks order of appearance, so a
  consumer's own `@layer base { h2 { … } }`, written after the library, lost to the library's scoped
  rule (40px where the consumer wrote 7px; measured in Chromium and WebKit). That is the ordinary
  Tailwind way to customise an element. `@scope` is also newer than the build targets, and Lightning
  CSS passes it through, so an engine without it would drop every unit.
- **A class as the boundary (`ergo-not-defaults`, like `not-prose`):** not that, because the boundary
  is a setting that takes a value and nests, like `data-theme`. An `off` with no `on` would be a
  one-way door.
- **Zero specificity everywhere (`:where()`) instead of a boundary:** not that, because layers already
  make specificity irrelevant across layers, and it does nothing for the three remaining costs.
