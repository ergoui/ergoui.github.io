# Element defaults are sized from the type scale, absolutely — except where relative is the semantic

## Decision

`h1`–`h6` are sized in the x-height scale's units — `12u / 10u / 8u / 7u / 6u / 6u` — written as
**ratios to the 6u base step**:

```css
h1 {
	font-size: calc(12 / 6 * 1em);
} /* 12u against the 6u base */
```

Ratios, not absolute u-sizes. See the addendum: the first version of this record decided absolute,
and that was wrong.

`small`, `sub`/`sup`, inline `code`/`kbd`/`samp`, `pre`, `figcaption` and `caption` stay **relative**,
via named ratios rather than repeated literals.

## Rationale

Fifteen element-default rules set `font-size` with ad-hoc `em` multiples — `2em`, `1.5em`, `1.25em`,
`1.125em`, `0.875em`, `0.75em` — and not one of them touched `--ergo-text-*`, the CPS-anchored scale
that is this library's headline feature. The scale was published, documented at length, contract-
tested, and applied to nothing the library itself rendered.

Reading them as one problem is the mistake. They are three:

### 1. Headings were genuinely wrong

Six numbers chosen by eye. Worse than arbitrary: `2em / 1.5em / 1.25em / 1.125em / 1em / 1em` is a
_ratio_ hierarchy, which is a different design idea from an x-height hierarchy, sitting inside a
library that argues at length for the second one.

Now `12u / 10u / 8u / 7u / 6u / 6u`. The units were picked to land within ~5% of what the `em`
multiples rendered against a 1rem parent, so this is a **re-derivation of the existing design, not a
redesign of it** — the visual result is nearly unchanged and the reasoning behind it now exists.

`h6` matches `h5` and separates by style, as before. Six distinguishable sizes is more than the scale
should carry at the small end, where steps are 1u apart and `h5` is already at body size: a smaller
`h6` would fall below CPS, the fluency floor the scale is anchored to.

### 2. Absolute vs relative is the real decision

An `em` heading is sized by whatever contains it. A scale heading is sized by the reader's eye.

`root-rem.css` makes rem the angular unit, so **absolute is what makes a heading subtend the same
angle wherever it appears** — the same argument that put spacing in rem, applied to the category next
door. The cost is real and accepted: a heading inside a small-print region no longer shrinks with it.

**But absolute is wrong for a second group, and applying it uniformly would have broken them.**
`small` means "smaller than the text around it" — that is the entire semantic of the element, and an
absolute size cannot express it. Inside an `h1`, an absolute `small` would render _larger_ than
nothing and _smaller_ than its own context by accident rather than by rule. Inline `code`, `kbd` and
`samp` are the same case: code in a heading that dropped to body size reads as broken markup.

So these stay `em`. What they stop being is anonymous: `0.875` appeared at five unconnected sites
with nothing tying them together, and is now `--ergo-text-relative-small`.

`pre`, `figcaption` and `caption` stay relative too, for a different reason — they _could_ be
absolute, but the nearest scale steps are ±9% away (0.875rem sits almost exactly between 5u at 0.792
and 6u at 0.950). Moving them would be a redesign, and nobody asked for one.

### 3. The close button is not type

`.ergo-dialog-close` was `1.5em` — a `×` glyph inside a button whose box is already fixed by
`--ergo-touch-min`. That is an icon dimension. It is deliberately **not** on the x-height scale: that
scale is calibrated for sustained reading, and a close affordance is neither read nor measured
against CPS. It gets its own rem token.

## Architecture

### Why the utility could not just be used

`ergo-text-*` is a Tailwind `@utility` and is unavailable from `@layer base`. Two mechanisms then
had to be worked around, both measured rather than assumed:

**`@theme inline` tree-shakes the tokens.** `--ergo-text-*` is declared in `@theme inline`, which
inlines values into utilities rather than emitting custom properties. Inspecting the built CSS: only
`--ergo-text-base` survives, because it is the only one referenced directly. `var(--ergo-text-3xl)`
in base CSS would resolve to nothing.

**A ratio on `:root` would freeze `:root`'s metrics.** So the computation is expressed as:

- `--ergo-u: calc(1rem / 12)` — the x-height unit as a length; rem is root-relative so it means the
  same thing wherever it is read.
- `--ergo-x-ratio: calc(var(--ergo-font-upm) / var(--ergo-font-x-height))` — declared on `:root`
  **and re-declared inside `ergo-font-*`**.

The re-declaration is load-bearing. A `var()` inside a custom property resolves on the element that
_declares_ the property, so a ratio defined only on `:root` keeps `:root`'s metrics forever and
ignores a font scoped further down — a heading inside `ergo-font-Georgia` would size itself with
system-ui's x-height and silently break the one guarantee the scale exists to give. This is the same
substitution-timing mechanism recorded for `light-dark()` in Phase 2 Stage 0 and for the `--spacing`
bridge, now encountered a third time. A contract asserts a Georgia-scoped `h2` is larger than an
unscoped one, since Georgia's smaller x-height demands more font-size to reach the same target.

### The compounding bug

`pre` was one step down and `code` inside it applied a second: `0.875 × 0.875 = 0.766`, a size
nothing chose and nothing documented. `pre > code` now inherits.

This is relative sizing's characteristic failure — each rule is defensible alone and they multiply —
and it was **found by naming the ratio, not by looking for it**. Two rules that both said `0.875em`
looked like agreement. Two rules that both say `--ergo-text-relative-small` make the double
application obvious. That is an argument for naming values beyond the usual one.

## Consequences

- **Headings no longer respond to a container's font-size.** Deliberate, and the reverse of what CSS
  authors usually expect from headings. Anyone wanting a scaled-down heading cluster must size it
  explicitly.
- **The scale grew a step.** `5xl` at 12u exists because `h1` needed it. Linear +1u continuation, not
  a new idea, but the published table in CLAUDE.md now runs 4u–12u.
- **Two vocabularies for size.** Units (absolute) and relative ratios. The split is semantic, not
  stylistic, and the contracts assert both halves — including that relative elements stay relative,
  so the split is not "fixed" in the wrong direction later.
- **Body text is still not on the scale**, and is now the last place the scale is claimed but not
  applied. `p` sets no font-size, so body is the UA's 1rem while `ergo-text-base` renders ~0.95rem.
  Every heading unit above was chosen against the 1rem the page actually uses, so closing that gap
  later means revisiting these numbers. Recorded in ROADMAP rather than folded in here.

## Alternatives Considered

- **Convert all fifteen sites to absolute units.** The consistent-looking answer, and it breaks
  `small`, `sub`/`sup` and inline code — elements whose size is defined against their surroundings by
  specification, not by convention. Consistency of unit would have cost correctness of meaning.
- **Leave headings relative and just name the multiples.** Cheapest, and it keeps a ratio hierarchy
  inside a library that argues for an x-height hierarchy. The names would have documented the
  inconsistency rather than removed it.
- **Move `pre`/`figcaption`/`caption` onto the scale as well.** Tempting for uniformity, rejected
  because the nearest steps are ±9% away — a visible redesign smuggled in under a refactor, which is
  exactly the failure the heading-margin work in the spacing ADR caught.
- **Emit `--ergo-text-*` outside `@theme inline` so base CSS can read them.** Would remove the
  `--ergo-u` / `--ergo-x-ratio` indirection, at the cost of duplicating the scale into two places or
  giving up the inlining that keeps utility output small. The indirection also turned out to be the
  better expression: `calc(10 * var(--ergo-u) * var(--ergo-x-ratio))` states the unit count, which is
  the thing the design is actually about, where `var(--ergo-text-3xl)` states a name.

---

## Addendum, 2026-08-10 — ratios, not absolute sizes: u-sizing requires a choice of font

This record originally specified **absolute** sizing, `calc(12 * var(--ergo-u) * var(--ergo-x-ratio))`,
and argued it from the angular thesis: rem is the angular unit, so absolute is what makes a heading
subtend the same angle wherever it appears.

That argument is sound and the premise was false. **It was corrected by the observation that
`ergo-text-base` is a non-default, and that u-sizing requires a choice of font.**

### Absolute sizing needs metrics the defaults cannot have

`--ergo-x-ratio` is `upm / x-height`, and without `ergo-font-*` those come from the `:root` fallback
— `1078 / 2048`, an **approximation of system-ui**. It is a guess about whatever the browser
actually renders, and it is the right guess to make for `ergo-text-*`, which a consumer opted into by
name and which would otherwise silently inherit. It is the wrong guess to impose on every `<h2>` on
the page: that sizes an entire document from an assumption about a font nobody chose.

### And it overrode the reader

Body text is the user agent's `1rem`. That is not an absence of a decision — it is the **reader's**
decision, a browser or OS font-size preference. An intermediate version of this work set
`body { font-size: 6u }` using the fallback metrics, which computed to ~0.95rem and therefore
**reduced the reader's chosen size by 5%**. Absolute headings have the same defect in a milder form:
they ignore the preference rather than shrinking it.

Ratios inherit it. A reader who raises their default gets larger headings, which is the behaviour the
old `em` multiples had and the one thing they got right.

### What survives, and why the fix still works

**A ratio between two steps is font-independent.** `12u / 6u = 2` whatever the metrics are, because
the `upm / x-height` factor appears in both numerator and denominator and cancels. Only an
_absolute_ u-size needs to know the font.

So the scale's units still drive the hierarchy — the numbers `12 / 10 / 8 / 7 / 6 / 6` are unchanged
— and the ad-hoc multiples are still gone. What changed is that they are expressed as ratios, which
needs no metrics at all. A contract asserts the ratios are identical under `ergo-font-Georgia`, whose
x-height (917) is far from the fallback's (1078).

**Body is the base step by definition, not by measurement.** Measured against the fallback metrics,
`1rem` body is ~6.32u — on no step of the scale. The ratios describe the hierarchy; genuine u
calibration arrives only when a consumer supplies real metrics via `ergo-font-*`, and the ratios
continue to hold when it does.

**`--ergo-u` and `--ergo-x-ratio` are removed.** Nothing needs them, and an unused token that looks
load-bearing is the aspirational-API problem this library keeps finding.

### The rule this establishes

**UA-sized typography is the default; u-sized typography is what you get when you choose a font.**

### What this says about the method

The absolute version was argued from a principle the library genuinely holds — rem is the angular
unit — applied one category too far. The angular argument is about _lengths the library controls_.
Body text is not one of those: it is set by the reader, and a library that computes over it is
overriding a person, not a default.

Two contracts would have caught it and neither existed: one comparing a heading to the text around
it, and one asserting the reader's font-size preference propagates. Both exist now. The six original
contracts all passed while `h5` rendered smaller than its own paragraph, because every one of them
compared headings **to the scale** and none compared a heading **to its context**.

---

## Addendum, 2026-08-14 — the reader argument above is false; the decision stands on the other one

The addendum above gives **two** reasons for ratios over absolute u-sizes:

1. Absolute sizing needs metrics the defaults cannot have — without `ergo-font-*` the `:root`
   fallbacks are an approximation of system-ui, a guess about a font nobody chose.
2. "Body text is the user agent's `1rem`. That is not an absence of a decision — it is the
   **reader's** decision, a browser or OS font-size preference."

**The second reason is false in this library.** `breakpoints/root-rem.css` declares the root
font-size in `px` per device tier, which discards the reader's preference before it can reach
anything. Measured: with the browser default set to 24px, the root at the mobile tier is 16px.

And that is not a bug. It is the responsive-rem mechanism: `rem` here means **degrees**, not "the
user's font size", and a root that deferred to a font-size preference would multiply the angular
calibration by a number chosen for unrelated reasons — one the reader picked to correct for sites
that do _not_ calibrate. The reader's lever is browser zoom, which scales `px` and therefore scales
the whole system in proportion. See the 2026-08-14 addendum on
[root-font-scaling](./2026-02-22-root-font-scaling.md).

**Reason 1 is sufficient and unaffected**, so ratios remain correct and nothing about the
implementation changes. What changes is the argument: the claim "a reader who raises their default
gets larger headings" should not appear, and the sentence in the addendum above about the earlier
`body { font-size: 6u }` attempt "reducing the reader's chosen size by 5%" is better stated as
reducing every document by 5% to match a guess.

Likewise the contract described above as "asserting the reader's font-size preference propagates"
does no such thing — it asserts headings stay proportional to their surrounding text, which is the
property that actually matters and the one that caught `h5` rendering smaller than its own paragraph.

**Worth keeping as a method failure.** The reader argument is the received rule — _never set html
font-size in px_ — imported whole into a library that has explicitly rejected the premise it rests
on. It was persuasive precisely because it is standard, and it was repeated across five files and two
records before anyone checked whether the premise held here. Reaching for the orthodox answer is the
same error as validating a change against the old rendering: both substitute an external reference
for the system in front of you.

---

## Addendum, 2026-12-03 — text smaller than body needs a reason

`--ergo-text-relative-small` (0.875) sized `small`, inline `code`/`kbd`/`samp`, `pre`, `figcaption`
and `caption`, and `ergo-badge`; `ergo-tooltip` used the `sm` step. The bar is now that **nothing is
set below the text around it without a stated reason**, and three pass it:

- `small` — the element means smaller, so a page that writes it has asked for it.
- `sub`/`sup` (`--ergo-text-relative-fine`) — a raised or lowered glyph at full size reads as
  baseline text and pushes the lines apart.
- the avatar's initials — a picture sized to its circle, `aria-hidden`, never read.

The rest had conventions, not reasons. Monospace "looks larger": the scale anchors on x-height, and
monospace faces mostly share or undercut their companion's x-height (B612 Mono matches B612's
exactly), so the shrink made code read smaller than its sentence. Captions and tooltips are
"secondary": being secondary is not a reason to be harder to read, and colour already sets them apart.
They are now 1em of their context (the tooltip 1rem, with body leading). Inline code is still relative
— in a heading it is the heading's size — but no longer smaller.

The one-step-less leading for inline runs stays on `code`, `kbd`, `samp` and `ergo-badge`: at 1em
another face's ascent and descent can still push the line, which is what that rule prevents.

The docs site held itself to the same bar: about 150 paragraphs, lists, tables and labels were set at
`ergo-text-sm`/`xs` and are body size now. The only sub-body text left in the docs is the specimens
of the `xs` and `sm` steps themselves, each marked as such.

## Addendum, 2026-12-05 — body is the base step; no text is sized in rem

> **Superseded in part the same day.** The mechanism below — body's step computed from San
> Francisco's metrics, read from `SFNS.ttf` — was replaced within hours by `font-size-adjust: 0.5`,
> which needs no metrics at all; see the 2026-12-05 addendum on
> [the type-scale ADR](./2026-02-21-typography-scale-design.md). What stands: body is the base step,
> and text is sized by the scale everywhere. What no longer applies: the fallback metric table, and
> the accepted cost at the end (a face set without a step now keeps the step, because the adjust
> inherits). The x-height-at-1rem table is corrected there from measurement: B612's x is 0.56rem at
> 1rem, not 0.55, and Times New Roman's 0.45, not 0.44.

**The body unit applies `ergo-text-base`.** Body text is the base step, computed from the metrics of
the face in scope. The heading ratios and every other element default are unchanged, and are now
ratios around a size the scale chose. The rule of 2026-08-10, "UA-sized typography is the default;
u-sized typography is what you get when you choose a font", is replaced by: **text is sized by the
scale everywhere**:

- the base step on body;
- ratios between steps in element defaults;
- `ergo-text-*` in markup.

`e2e/type-scale-ledger.test.js` reads every `font-size` in the library and the docs and holds them
to that. It names, with reasons, the few that are not text: the root, the dialog's close glyph and
the avatar's initials.

### Why the guessed-metrics argument no longer holds

The 2026-08-10 revert rested on two grounds:

- that 1rem was the reader's size, which was withdrawn on 2026-08-14;
- that sizing body from fallback metrics sizes the document from a guess.

**1rem is a guess too.** It assumes a face's x-height is half its font-size. Since rem became two
x-heights (2026-12-03), the root is the grid unit, and a font-size of 1rem is a different x-height
in every face, from the faces' own metrics:

| Face            | x-height at 1rem |
| --------------- | ---------------- |
| B612            | 0.55rem          |
| Roboto          | 0.53rem          |
| San Francisco   | 0.51rem          |
| Times New Roman | 0.44rem          |

No face is on the base step by construction.

**The fallback is no longer a guess where it can be measured.** It is now San Francisco's metrics,
read from macOS's `SFNS.ttf`:

| Metric     | Old  | New  |
| ---------- | ---- | ---- |
| x-height   | 1078 | 1040 |
| cap height | 1456 | 1443 |
| ascender   | 1950 | 1980 |
| descender  | 420  | 432  |

All values are in 2048ths of the em. The old values matched no system face. Measured in both
engines: system-ui at a 32px font-size has a 16.25px x-height, which is 1040/2048 of 32.

- **macOS:** the base step is exact, and 1rem body was 1.6% over it.
- **Android:** Roboto (x-height 1082) renders 4% over the step.
- **Windows:** Segoe UI has not been measured.

### The boundary, and the cost

**The boundary:** font-size inherits, so a `data-ergo-defaults="off"` region gets back what it would
inherit without the body unit, `font-size: 1rem`. That is the only text in the library sized in rem,
and the ledger names it.

**Accepted:** `ergo-font-*` on a descendant, without a step, keeps the font-size it inherits, so its
x-height is off the step by the ratio of the two faces' x-height proportions. B612 under the system
fallback is 8.3% over. To avoid it:

- choose the face on `html` or `body`, where body's step is computed from it;
- or pair the face with an `ergo-text-*` step.

The docs shell does the second.

"Why the utility could not just be used" (above) no longer describes the units. They have applied
infrastructure utilities with `@apply` since they split (`ergo-field`, `ergo-ring`), and body now
applies `ergo-text-base` the same way.

## Addendum, 2026-12-12 — the root's leading is the body line, so 1rlh is one line

**The body unit sets `html`'s line-height to `calc(var(--ergo-leading-x-heights) * 1em)`**, three
times the root's font-size: the body line, 42 / 48 / 54 / 60 / 60px across the tiers. `rlh` is the
root's line-height, so `1rlh` is now one line of body text anywhere on the page, in any stylesheet,
and unlike `lh` it does not change inside a heading or small text. Before, it was preflight's `1.5`
times the root, half a line (21–30px), with nothing in the library saying so.

- **`1em`, not `1rem`.** On the root, `em` is the root's own font-size, so the two mean the same.
  WebKit 27.2 resolves `rem` in the root's own properties against 16px: `3rem` there is 48px on a
  20px root, where `3em` is 60px in both engines (measured).
- **In the body unit, not `page/calibration.css`.** Without the body unit, text is at the root's
  font-size, and a root leading of three roots would double-space it (42px on 14px text at mobile,
  where preflight's `1.5` gives 21px). From the body unit, the root's leading is the line exactly
  where body text has that line. Inside an `off` boundary, the give-back stays preflight's `1.5`,
  which is again what markup without the element units gets.
- **Not on an opted-in root.** With `<html data-ergo-defaults="off">`, the root keeps preflight's
  ratio and `1rlh` is half a line, even inside an "on" region, whose line is its own.
- **Not unitless `3`:** a number inherits as a ratio, so text that inherits it gets three times its
  own size (120px for text at twice a 20px root, measured). Not `2`: `1rlh` would be two-thirds of a
  line.

`Contract: 1rlh is one body line` holds it at four tiers in both engines, and the opted-in root. With
`1rem` in place of `1em`, it fails in WebKit (48px against a 42px line at mobile) and passes in
Chromium. `entry-points.test.js` lists the rule among those a unit may state outside the boundary,
and `html` left the coverage ledger's opt-outs.

## Addendum, 2026-12-23 — headings apply the scale's utilities, not ratios

`h1`–`h6` apply `ergo-text-3xl` to `ergo-text-base`. They were ratios to the text around them because
an absolute size once needed the face's metrics; since `font-size-adjust` a step is the same x-height
in any face with nothing configured, so the ratio restated a utility the library already has.

**What changes:** a heading inside text of another size keeps its step, where its size grew and its
leading did not, so its lines could overlap.
At the base step the sizes are the same to within 0.003px (measured in Chromium and WebKit).

`h2`–`h4` state their leading, because their steps' own is not whole lines.
