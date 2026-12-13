# Named Leading Tokens

## Decision

Define named leading tokens (`tight`, `snug`, `normal`, `relaxed`, `loose`) that express line-height as a **clear gap between lines**, measured in **x-height units**.

## Rationale

### Why gap-based, not line-box-based

Ergonomics standards (ANSI/HFES 100-2007, ISO 9241) define interline spacing as the **clear vertical space** between the bottom of one line's descenders and the top of the next line's ascenders. CSS `line-height` conflates the gap with the glyph content area. By expressing leading as gap, we align with how standards actually measure it.

### Why x-height as the unit

The entire ErgoUI type scale is built on x-height (1 unit = 1/12 rem). Cap-height is roughly 1.0-1.33x of x-height across practical fonts — close enough that it doesn't warrant a separate unit system for line spacing. Once CPS (Critical Print Size) is met, line-height is design territory, not ergonomic prescription. One unit system for everything.

### Standards basis

Sources consulted for gap recommendations:

| Source                 | Recommendation                               | Measurement |
| ---------------------- | -------------------------------------------- | ----------- |
| ANSI/HFES 100-2007     | Minimum: 1 stroke width (~15% of cap-height) | Clear gap   |
| ANSI/HFES 100-2007     | Recommended: ~50% of cap-height              | Clear gap   |
| Bailey (HF guideline)  | Preferred: 66% of cap-height                 | Clear gap   |
| Cakir et al. (1980)    | Recommended: 100% of cap-height              | Clear gap   |
| Cakir et al. (1980)    | Generous: 150% of cap-height                 | Clear gap   |
| WCAG 1.4.12 (Level AA) | line-height >= 1.5 x font-size               | CSS ratio   |

Converting cap-height percentages to x-height multiples (cap/x ≈ 1.2 for typical fonts):

- 15% of cap ≈ 0.18 x-heights
- 50% of cap ≈ 0.6 x-heights
- 66% of cap ≈ 0.8 x-heights
- 100% of cap ≈ 1.2 x-heights
- 150% of cap ≈ 1.8 x-heights

## Formula

```
line-height = 1 + N × x-height / height
```

Where:

- **N** = gap in x-height multiples (the token value)
- **x-height** = `var(--ergo-font-x-height)` from `ergo-font-*`
- **height** = `var(--ergo-font-height)` (ascent + |descent|) from `ergo-font-*`
- **1** = the glyph content area (ascent + descent span)

In CSS:

```css
line-height: calc(1 + N * var(--ergo-font-x-height) / var(--ergo-font-height));
```

## Tokens

| Token     | N (x-height gap) | Use case                         | Standards basis                  |
| --------- | ---------------- | -------------------------------- | -------------------------------- |
| `tight`   | 0.5              | Headings, display text           | Above ANSI/HFES absolute minimum |
| `snug`    | 0.75             | UI text, compact layouts         | Near Bailey preferred            |
| `normal`  | 1                | Body text default                | ANSI/HFES recommended range      |
| `relaxed` | 1.5              | Sustained reading, accessibility | Meets WCAG 1.4.12 for most fonts |
| `loose`   | 2                | Enhanced readability, low-vision | Cakir generous range             |

## Absolute examples

All examples at `ergo-text-base` (x-height target = 5/12 rem = 6.67px at 16px root).

### Roboto

Metrics: x-height=1082, cap-height=1456, ascent=1900, descent=500, height=2400. Font-size: 14.79px.

| Token   | N    | Gap     | Line box | CSS line-height |
| ------- | ---- | ------- | -------- | --------------- |
| tight   | 0.5  | 3.33px  | 18.12px  | 1.2254          |
| snug    | 0.75 | 5.00px  | 19.79px  | 1.3381          |
| normal  | 1    | 6.67px  | 21.45px  | 1.4508          |
| relaxed | 1.5  | 10.00px | 24.79px  | 1.6763          |
| loose   | 2    | 13.33px | 28.12px  | 1.9017          |

### Inter

Metrics: x-height=1118, cap-height=1490, ascent=2388, descent=640, height=3028. Font-size: 18.06px.

| Token   | N    | Gap     | Line box | CSS line-height |
| ------- | ---- | ------- | -------- | --------------- |
| tight   | 0.5  | 3.33px  | 21.39px  | 1.1846          |
| snug    | 0.75 | 5.00px  | 23.06px  | 1.2769          |
| normal  | 1    | 6.67px  | 24.72px  | 1.3692          |
| relaxed | 1.5  | 10.00px | 28.06px  | 1.5538          |
| loose   | 2    | 13.33px | 31.39px  | 1.7384          |

### EB Garamond

Metrics: x-height=400, cap-height=650, ascent=1007, descent=298, height=1305. Font-size: 21.75px.

| Token   | N    | Gap     | Line box | CSS line-height |
| ------- | ---- | ------- | -------- | --------------- |
| tight   | 0.5  | 3.33px  | 25.08px  | 1.1533          |
| snug    | 0.75 | 5.00px  | 26.75px  | 1.2299          |
| normal  | 1    | 6.67px  | 28.42px  | 1.3065          |
| relaxed | 1.5  | 10.00px | 31.75px  | 1.4598          |
| loose   | 2    | 13.33px | 35.08px  | 1.6130          |

### Key observation

The **gap in pixels is identical** across all three fonts at the same token. The CSS `line-height` ratio differs because each font has a different glyph span (ascent + descent). This is correct behavior: the system produces consistent clear space regardless of font anatomy.

## WCAG 1.4.12 note

WCAG requires `line-height >= 1.5` as a CSS ratio of font-size. The minimum N to meet this varies by font:

| Font        | height/x-height | Min N for WCAG 1.5 |
| ----------- | --------------- | ------------------ |
| Roboto      | 2.22            | 1.11               |
| Inter       | 2.71            | 1.35               |
| EB Garamond | 3.26            | 1.63               |

Fonts with large ascender/descender spans relative to x-height need higher N values. `relaxed` (N=1.5) meets WCAG for Roboto and Inter but falls just short for EB Garamond (1.46 vs 1.5 required). `loose` (N=2) meets WCAG for all fonts tested.

Consumers targeting WCAG 1.4.12 compliance should verify against their specific font's metrics.

## Changes

1. **`typography.css`** — Added `@theme inline` tokens for named gap values.
2. **Test page** — Updated typography test page to demonstrate named tokens.
3. **`CLAUDE.md`** — Updated typography section.

### 2026-03-15: Removed all line-height helpers

Both the standalone `@utility ergo-leading-*` and the `/modifier` syntax on `ergo-text-*` were removed. The `--ergo-leading-*` theme tokens and line-height calculation were removed from `typography.css`. `ergo-text-*` now sets font-size only. Line-height is left to element defaults or standard Tailwind `leading-*` utilities. The custom line-height system added complexity without sufficient value — the ergonomic defaults in `headings.css` and `text.css` cover the common cases.

### 2026-08-09: Worked examples superseded

The font-size values in the per-font tables above (Roboto 14.79px, Inter 18.06px, EB Garamond
21.75px at `ergo-text-base`) were computed with a defective font-size formula that divided by
`ascent + |descent|` instead of `unitsPerEm`, and with `base` at 5u rather than its current 6u. The
correct values are 15.14px, 14.65px and 20.00px. All derived columns — gap, line box, CSS
line-height — shift accordingly. See
[2026-02-21-typography-scale-design.md](./2026-02-21-typography-scale-design.md).

The leading formula itself is unaffected. `line-height = 1 + N × x-height / height` correctly uses
`height` = ascent + |descent|, because there `1` denotes the glyph content span rather than the em
square. That distinction is precisely what the font-size formula got wrong, and it is why
`--ergo-font-height` is still emitted by `ergo-font-*` even though the type scale no longer consumes
it.

### 2026-08-10: Leading ships as rem on the spacing scale; this system stays parked, and the WCAG claim above is wrong

Element defaults now declare `line-height` in rem, from `--ergo-space-*`:

```css
h1 {
	line-height: var(--ergo-space-10);
} /* 2.5rem */
body {
	line-height: var(--ergo-space-6);
} /* 1.5rem */
```

This does **not** supersede the gap-based system described above. It occupies the tier below it, and
the two are answering different questions.

#### Why the defaults could not use this record's formula

`line-height = 1 + N × x-height / height` needs `--ergo-font-x-height` and `--ergo-font-height`.
Without `ergo-font-*` those come from the `:root` fallbacks, which are an **approximation of
system-ui** — a guess about whatever the browser actually renders. The rule established the day
before applies unchanged: **UA-sized typography is the default; metric-derived typography is what you
get when you choose a font.** A gap-based leading computed from guessed metrics produces a gap that
is right for a font nobody selected.

So this record's system remains the correct answer for the opt-in tier, where the metrics are real,
and is still parked pending the helpers removed on 2026-03-15.

#### What was actually wrong with the leading that shipped

Every `line-height` in the library was **a multiple of `font-size`** — `1.25` on all six headings,
`1.625` on `pre`. And `font-size` is precisely the quantity this library argues cannot be trusted:
the entire x-height scale exists because font-size is disconnected from how large the glyphs are. A
leading defined against it inherits that defect exactly. `1.25` is a different physical gap in every
font, and it reaches the responsive-rem tier calibration only by accident.

A baseline-to-baseline distance is geometry. `root-rem.css` makes rem the angular unit, and every
other distance in the library is already on that grid; leading was the one distance that was not.
Putting it there also makes it commensurable with the margins around it — a heading's leading and its
`margin-top` are now the same kind of number, which they were not when one was `1.25 × font-size` and
the other was `var(--ergo-space-6)`.

**`body` had no leading at all.** Tailwind's preflight sets `html { line-height: 1.5 }`, so the docs
site rendered correctly and the gap was invisible — but preflight is optional, and without it every
paragraph fell back to the UA's `normal`, which is computed from the font's own ascent, descent and
line gap. Body leading was not a default; it was whichever of those two arrived. It is now `1.5rem`,
which is what preflight rendered, so nothing moves for anyone who had it.

Values are the previous rendering rounded to the 0.25rem grid: h1 40px→40px, h5/h6 20px→20px, widest
move h3 at +5%. A re-derivation, not a redesign — the same standard applied to the heading units.

#### The collision floor was considered and rejected

An absolute leading can in principle be shorter than the glyphs it must clear, which argues for
`line-height: max(1.25em, var(--ergo-space-7))`. Rejected on three grounds:

1. **It cannot be computed honestly.** A real floor needs the glyph span, which needs metrics the
   defaults do not have. The alternative is a magic constant, which is the guessing this library
   removed from font-size one day earlier.
2. **It engages silently.** The grid would break with no signal — a workaround that hides its own
   activation, against this repo's stated preference for recorded limitations.
3. **The risk was overstated, by an argument from the wrong metric.** The first version of this
   analysis cited `ascent + |descent|` (0.9–1.5em) and concluded a 1.25 ratio was unsafe for Inter.
   That span is mostly empty padding. What collides is `cap-height + descender`, 0.88–1.04em across
   the families this library ships metrics for, which a 1.25 ratio clears by 1.20× even for Inter.
   **`ascent + |descent|` has now misled twice in this repository** — once as the font-size
   denominator, where it inflated every size by 11–48%, and once here. It is a real metric that
   answers a question nobody is asking.

The guard is a contract instead: `contracts.test.js` measures the ink the browser actually renders,
via canvas `actualBoundingBoxAscent/Descent` on the computed font, and asserts every leading element
clears it. That catches the defect at authoring time and names the element, rather than absorbing it
at runtime.

#### The consequence, stated

`font-size` on a heading is `em` and leading is `rem`, so a container that scales its own font-size
scales the type and not the leading. This is the **same trade already accepted for the heading
margins**, for the same reason: what rem protects is the _angular calibration_, which arrives through
the root font-size and therefore moves leading with the device tier and with browser zoom. (An
earlier version of this sentence said "the reader's size". False here — the root is declared in px
per tier, deliberately; see the 2026-08-14 addendum on
[root-font-scaling](./2026-02-22-root-font-scaling.md).) An author scaling a subtree is doing
typography and sets its leading — one declaration. A contract pins both halves so neither is "fixed"
by accident.

The failure is louder here than for margins — overlap rather than a wrong gap — which is why the ink
clearance is measured rather than assumed.

#### The WCAG 1.4.12 rows above are a misreading

Two places in this record treat WCAG 1.4.12 as an author requirement to **set** `line-height >= 1.5`:
the "Standards basis" table row, and the whole "WCAG 1.4.12 note" section, which grades tokens as
meeting or falling short of it.

**That is not what 1.4.12 says.** Text Spacing is a requirement that content survive a **user
override**: no loss of content or functionality when the reader sets line-height to at least 1.5×
font size, paragraph spacing to 2× font size, letter-spacing to 0.12em and word-spacing to 0.16em. It
constrains what an author's _layout_ must tolerate, not what an author's _typography_ must be. A page
set at 1.3 passes 1.4.12 if nothing clips when the override is applied; a page set at 1.5 fails it if
something does.

So `relaxed` does not "meet WCAG 1.4.12", `loose` does not meet it "for all fonts tested", and
EB Garamond does not "fall short" of it. No leading token can meet or fail this criterion, because
compliance is a property of the layout under override. The table row and the note section stand as
written above only as a record of the error.

What the criterion actually asks for is testable and is not tested: apply all four overrides to every
route and assert nothing clips or overlaps. Recorded in ROADMAP as follow-up rather than folded in
here.

The gap-based reasoning in the body of this record is untouched by any of this — ANSI/HFES and
ISO 9241 do measure interline spacing as clear gap, and that is why this system exists.

#### `ergo-text-*` had to gain a leading, and the constant is not a taste value

Making body leading a **length** changed how it inherits. A unitless `line-height` inherits as a
_ratio_ and is recomputed against each element's own font-size, so text that enlarges itself gets
proportional leading for nothing. A length inherits as a _length_: `body`'s 1.5rem reached
`ergo-text-5xl` as 1.5rem, against type twice that size. Measured, `4xl` and `5xl` overlapped under
the fallback metrics and `2xl` upward overlapped under Georgia.

This was not anticipated and was found by extending the ink contract to the utilities. It is the
general obligation the change creates: **every absolute font-size in the library must now state its
own leading**, exactly as `h1`–`h6` do.

So the utility sets one:

```css
@utility ergo-text-* {
	font-size: calc(--value(--ergo-text-*) * var(--ergo-font-upm) / var(--ergo-font-x-height));
	line-height: calc(var(--ergo-leading-x-heights) * --value(--ergo-text-*));
}
```

**`--ergo-leading-x-heights: 3` is forced, not chosen.** A step's x-height target is `n/12` rem, so
three of them is `n/4` rem — exactly `n` steps of the 0.25rem spacing grid, at every step of the
scale. 4 would put `xs` and `lg` off the grid; 3.5 puts all of them off it. 3 is the only small
integer that keeps the whole scale on it.

Which surfaces the `1 step = 3u` identity a third time: **leading in grid steps equals size in
x-height units.** `ergo-text-base` is 6u and gets 6 steps, which is 1.5rem — the same leading `body`
gets, reached from the other direction. A contract measures that agreement rather than trusting the
arithmetic.

**Note what this trades against the system above.** A multiple of the x-height _target_ is a rem
length, so the line box is identical in every font at a given step and the **clear gap is what
varies** — Georgia gets ~0.46 x-heights of gap where system-ui gets ~0.8. This record's formula does
the reverse: constant gap, varying box. That formula is still the better answer where real metrics
exist, and this is not an argument against it; it is the grid asking for the other invariant. The two
can coexist, with the gap-based system as the opt-in tier.

### 2026-12-05: The metrics this system needs are no longer configured

The type scale no longer reads font metrics: `font-size-adjust: 0.5` lets the browser size each face
(see the 2026-12-05 addendum on [the type-scale ADR](./2026-02-21-typography-scale-design.md)), and
`--ergo-font-x-height`, `--ergo-font-height` and the per-face tokens behind them are removed. The
gap-based formula above, `1 + N × x-height / height`, has no inputs left in the library. Reviving it
would mean either restoring per-face metric tokens for this alone, or measuring the face at runtime;
the opt-in tier described in the 2026-08-10 entry no longer exists to host it.
