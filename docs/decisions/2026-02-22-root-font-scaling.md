# Root Font Scaling

## Decision

Scale root `font-size` per device tier so that `1rem` approximates the same visual angle across all devices.

## Rationale

CSS has no access to viewing distance. We can't measure visual angle directly. But visual angle (degrees) is the true ergonomic unit — what matters is how large something appears to the eye, not its pixel size.

By inferring device tier from screen resolution (see breakpoint-system ADR), we can scale root font-size to approximate angular consistency. This makes `rem` a practical stand-in for degrees.

Inspired by ANSI/HFES 100-2007 (Human Factors Engineering of Computer Workstations). We don't follow it to the letter but share its spirit of basing UI dimensions on visual angle rather than arbitrary pixel values.

## Architecture

Base unit = 4px, multiplied by tier (4 through 8):

| Tier       | Multiplier | Root font | Typical distance | Visual angle  |
| ---------- | ---------- | --------- | ---------------- | ------------- |
| Mobile     | x4         | 16px      | ~30cm            | ~1rem ≈ 0.42° |
| Tablet     | x5         | 20px      | ~40cm            | ~1rem ≈ 0.42° |
| Laptop     | x6         | 24px      | ~50cm            | ~1rem ≈ 0.42° |
| Desktop    | x7         | 28px      | ~60cm            | ~1rem ≈ 0.42° |
| Desktop 4K | x8         | 32px      | ~70cm            | ~1rem ≈ 0.42° |

Result: 1° ≈ 2.4rem across all tiers. Practical dimensions:

- Portrait mobile width: ~24rem ≈ 10°
- Body text max-width: 40rem ≈ 16.7° (comfortable reading without head movement)

Implementation: single `@apply` in `:root` using responsive text utilities from the breakpoint system. Breakpoint pixel values must stay in sync with `devices.css` (see sync comments in `root-rem.css`).

## Alternatives Considered

- **Fluid `clamp()`**: `font-size: clamp(16px, 1.5vw, 32px)`. Smooth scaling but doesn't match discrete device tiers — a 1200px laptop and 1199px phone would get nearly identical sizes despite very different viewing distances and interaction models.
- **User preference**: Let users set their own root font-size. Respectful but doesn't solve the viewing-distance problem. Our scaling provides sensible defaults; users can still override.
- **Media queries with `em`**: Traditional responsive typography. Doesn't account for viewing distance.

---

## Addendum (2026-08-09) — the angular constant was never measured

Phase 0 Stage 7. The `~1rem ≈ 0.42°` column above, and the `1° ≈ 2.4rem` result derived from it, do
not survive measurement. They appear to have been assumed rather than computed: no derivation for
0.42° exists anywhere in the repo, and the figure is not reproducible from the tier distances in the
same table.

Measured as physical display width / CSS pixel width, at those distances, for a representative
device per tier:

| Tier    | Device            | mm/CSS px | °/rem     |
| ------- | ----------------- | --------- | --------- |
| Mobile  | iPhone 14         | 0.167     | **0.509** |
| Tablet  | iPad Air 10.9"    | 0.192     | **0.550** |
| Laptop  | MacBook Air 13.6" | 0.197     | **0.542** |
| Desktop | 27" QHD           | 0.234     | **0.624** |

**~0.55°/rem, so 1° ≈ 1.8rem.** The documented 2.4rem/° is about 33% too coarse.

**The decision itself stands, and is in fact better supported than the write-up claimed.** What this
ADR set out to achieve was angular consistency across tiers, and that is what the measurement shows:
0.509 / 0.550 / 0.542 across mobile, tablet and laptop is a tight band from three unrelated device
geometries. Desktop at 0.624 runs ~13% high, which is the honest limit of the approximation — a 27"
display is the tier where the assumed viewing distance is least reliable, since it varies most with
desk depth.

Only the constant and the figures derived from it were wrong:

- `~24rem ≈ 10°` → ~12.4° at mobile, and in practice viewport-bound at 390px.
- `40rem ≈ 16.7°` → 21.7° tablet, 21.4° laptop, 24.6° desktop. Computed with `tan()`, because at
  40rem the small-angle approximation no longer holds.

Note that the line-length angle is **not constant across tiers**, unlike °/rem. Quoting one number
for it is wrong regardless of which number is chosen.

The parenthetical "(comfortable reading without head movement)" **stands, as a working hypothesis.**
It was briefly withdrawn on the grounds that no source was recorded for it; that was the wrong test.
No citation is not the same as unfounded, and it is the same distinction the decision to keep
`--ergo-line-width` at 40rem already turned on.

The hypothesis: a comfortable line is one the reader traverses by moving the eyes alone, and past
some angular width the head must rotate to follow it — a postural cost paid at every line break.

This is also the strongest available argument for the angular unit itself. If the binding constraint
is oculomotor, it is a property of the eye and neck, and characters per line cannot express it at
all: a cpl limit would need re-deriving for every typeface, size and viewing distance to approximate
one fixed fact about the reader.

What bears on it is the **oculomotor** literature, not the reading literature. The customary
oculomotor range — the span within which gaze shifts are normally made by eye movement alone — is
usually put at roughly ±15° from primary position, ~30° total. Measured line widths sit inside that:
~12.4° mobile, 21.4° laptop, 21.7° tablet, 24.6° desktop.

**Not yet verified to primary source.** The ±15° figure is quoted from memory, and reading a line is
a sequence of saccades rather than a single gaze shift, so the range may not transfer to this task.
It is the thing to check, not support already banked. Tracked in ROADMAP Phase 0 Stage 7.

See `tokens.css` for the separate question of what the _reading_ literature supports on line length —
briefly: it reports characters per line, not degrees, and the strongest modern result is a floor of
13 cpl with no upper bound.

Corrected in `root-rem.css`, `devices.css`, `tokens.css`, `containers.css`, `layouts/center.css`,
`VISION.md`, and the four spec pages that restated the figures.

---

## Addendum (2026-08-14) — the root belongs to the calibration, and "users can still override" is false

The **User preference** entry under _Alternatives Considered_ says: "Let users set their own root
font-size. Respectful but doesn't solve the viewing-distance problem. Our scaling provides sensible
defaults; **users can still override**."

The rejection is right. The last clause is not.

### What the implementation actually does

```css
:root {
	@apply text-[16px] tablet:text-[20px] laptop:text-[24px] desktop:text-[28px] desktop-4k:text-[32px];
}
```

The root element's `font-size` **is** the reader's browser or OS font-size preference — that is the
mechanism by which the preference reaches a page at all. Declaring it in `px` at author origin
discards it. Measured, with Chromium's default font size set to 24px and the viewport at the mobile
tier:

```
pref=16px -> root: 16px
pref=24px -> root: 16px      ← the preference never arrives
```

A user stylesheet with `!important` would still win, but nothing a reader can reach through normal
browser settings will.

### Why the rejection is nevertheless correct

**This is the mechanism, not a side effect.** `rem` in this library does not mean "the user's font
size"; it means _degrees_. A root that deferred to a font-size preference would not be a repaired
version of this decision — it would be the absence of it, because the angular calibration would be
multiplied by a number chosen for unrelated reasons.

And the number is worse than arbitrary. A reader sets 20px because 16px is too small **on sites that
do not do this**. Responsive-rem already gives them 24px at the laptop tier. Multiplying the two
double-counts a correction that has already been applied, in a system whose entire claim is that it
applied it correctly.

### The reader's lever is zoom, and for an angular system that is the right lever

Browser zoom scales CSS pixels, so a `px` root scales with it. A reader who zooms to 150% gets 150%
of everything — type, spacing, leading, targets, line width — and the calibrated _relationships_
between them are preserved. A font-size-only preference would enlarge the type while leaving the
geometry around it fixed, which is precisely the proportion this system exists to hold.

So the honest statement is not "users can still override" but: **users override with zoom; the
font-size preference is deliberately not honoured, because this library has already made the decision
that preference exists to make.**

### The claim this invalidates elsewhere

"Body text is the user agent's `1rem`, which is the **reader's** setting" was used repeatedly as a
justification during the 2026-08-10 type-scale work — for choosing ratios over absolute u-sizes, for
reverting `body { font-size }`, and for accepting rem leading. It is false in this library. Those
decisions all stand on their other, sufficient grounds (fallback metrics are a guess about a font
nobody chose; leading is geometry), but the reader argument was never a real one and has been removed
from `headings.css`, `document.css`, `typography.css`, `contracts.test.js` and the two ADRs that
carried it.

**How it got in:** it is the received answer — _never set html font-size in px_ — imported whole into
a library that has explicitly rejected the premise that rule rests on. The same failure as validating
a change against the old rendering: reaching for the standard answer instead of reasoning from the
system in front of you.

### What this does open: `--ergo-touch-min` is on the wrong scale

```css
--ergo-touch-min: 2.75rem; /* 44px at mobile — WCAG 2.5.5 (AAA) */
```

If `rem` means degrees, this says a touch target should subtend a constant angle. It should not. The
finger contacts the glass, so viewing distance is irrelevant to it: a touch target is a **physical**
quantity, ~9mm, and physical is exactly what `rem` in this library is not.

Multiplied out, the token is **44 / 55 / 66 / 77 / 88px** across the tiers — so a mouse-driven 4K
desktop gets an 88px minimum control, and the cited WCAG 2.5.5 figure of 44px is true at exactly one
tier. This is the thesis correctly applied to a quantity that does not belong to it.

`px` is the right unit for the genuinely physical, and this is the clearest case of it in the library.
Not changed here — it touches every form control's box and the contracts that assert them. Recorded
in ROADMAP as its own stage.

## Addendum (2026-10-10) — `--ergo-touch-min` stays in rem; the finding above was wrong

The 2026-08-14 addendum argued that a touch target is physical — "the finger contacts the glass, so
viewing distance is irrelevant" — and opened a stage to move the token to `px`. The premise is
wrong. The token stays `2.75rem`.

**Touch is visually guided.** Before the finger lands it has to be aimed: the target is found,
located and steered toward by eye, and how precisely that can be done depends on how the target
_appears_ — its visual angle — not only on how large the fingertip is. Finger size is a secondary
factor, a floor under the target rather than the quantity that governs it. That puts targets on the
angular scale with type and spacing, which is where `rem` already had them. The same holds for a
mouse; pointing is visually guided too. This is the library's reasoning, not a cited result.

**It also holds pointing difficulty constant across tiers.** Fitts's law makes the difficulty of a
reach a function of distance over width, ID = log₂(D/W + 1) (Fitts 1954; Shannon formulation,
MacKenzie 1992). Every distance in this library is `rem`, so with targets in `rem` too, D/W — and
with it the difficulty of every reach — is identical at every tier. A `px` target in a `rem` layout
would hold W fixed while D grew, making the same reach harder on exactly the large displays the
2026-08-14 argument said were over-served.

**And it never undershoots.** The root is 16px at the smallest tier and only grows, so the token
resolves to at least 44 CSS px everywhere: 44 / 55 / 66 / 77 / 88. WCAG 2.5.5 states a _minimum_ in
CSS px, so it is met at all five tiers. "True at exactly one tier" read a minimum as an equality. At
the mobile tier, where the finger floor matters most, the angular figure lands on the physical one.

**One token, one scale, both jobs.** The textarea at 2× and the multi-select at 3× size boxes to hold
lines of text, which is angular. A `px` move would have pushed those onto the wrong scale or forced a
split; with targets angular as well, there is nothing to split.

**Still true, per `tokens.css`:** a consumer who lowers the root below the shipped tiers takes the
token below 44px with it. That is the root-ownership trade above, applied to targets.

**Keep as a method failure**, the same shape as the reader-preference retraction above: a standard
framing — touch targets are physical, specified in millimetres — accepted without checking it
against this library's premise, that interaction is governed by what the eye sees.

## Addendum (2026-12-03) — rem is two x-heights, the roots are 16–24px, and rem is ~0.5° at ordinary distances

**The roots are 16 / 18 / 20 / 22 / 24px.** The x-height of body text is one unit,
`--ergo-calibration-unit` (1px by default), times the tier's multiplier, 8 to 12, and rem is two
x-heights: `font-size: calc(2 * var(--ergo-calibration-unit) * 8)`. So the base step, 6u or half a
rem, is the x-height: 8px on mobile, 12px at 4K. The roots were 16 / 20 / 24 / 28 / 32px, a 4px unit
times 4 to 8.

The unit is a CSS pixel, which is two device pixels on a 2× display. The retune was first specified
as "2px per unit" in device pixels; read as CSS px it doubled every rem (a 32px root on a phone,
~29px body type), which is the trap a future reader of `1px` is likely to walk back into.

**The angle is measured, at ordinary distances: ~0.5°/rem, so the x-height is ~0.25°.** The method
is the 2026-08-09 table's: physical display width ÷ CSS pixel width on a representative device of the
tier, at the distances this record has always used.

| Tier    | Device                   | mm/CSS px | root | distance | 1rem  | x-height |
| ------- | ------------------------ | --------- | ---- | -------- | ----- | -------- |
| Mobile  | iPhone 17e (390)         | 0.166     | 16px | ~30cm    | 0.51° | 0.25°    |
| Tablet  | iPad Air 11" (820)       | 0.192     | 18px | ~40cm    | 0.50° | 0.25°    |
| Laptop  | MacBook Air 13.6" (1470) | 0.197     | 20px | ~50cm    | 0.45° | 0.23°    |
| Desktop | 24" 1080p at 100% (1920) | 0.277     | 22px | ~60cm    | 0.58° | 0.29°    |
| 4K      | 27" QHD at 100% (2560)   | 0.234     | 24px | ~70cm    | 0.46° | 0.23°    |

(iPhone 17e: 2532 × 1170 at 460 ppi, 390 CSS px wide, per Apple's specification. A MacBook Air at its
default 1470 draws a CSS pixel with ~1.74 device pixels; the mm column includes that.)

0.45–0.51° on four tiers. The desktop tier runs high because it is the widest band: its CSS widths,
1537–2048px, hold external monitors at 100% and large laptops alike, and a 24" 1080p's pixels are
large, while a MacBook Pro 16" at its default 1728px is 0.50° at 50cm. The distances are typical, not
measured readers: a reader at another distance sees another angle.

### A draft defined the angle, and lost the device-pixel factor

A draft of this addendum, written the same day, defined the x-height as ~0.42° (1rem ≈ 0.84°) and
derived each tier's distance from it: ~18 / 24 / 27 / 42 / 38cm, which it called "about half the
distances people usually hold or sit at a device" and kept. The factor of two is the device-pixel
ratio. 0.42° is about the x-height's angle at ordinary distances while the unit was read as 2 CSS px
(a 16px x-height on a phone at ~37cm); when the unit was corrected to 1 CSS px, the angle was kept
and the distances halved to fit it.

Every angle the draft quoted was an angle at those distances. Its 24rem line "≈ 20°" is ~11° on a
laptop at 50cm, and the 48rem it rejected as "~39°" is ~21°, while the whole 13.6" screen at 50cm is
~32°. Of the three that cannot all hold — an 8–12 CSS px x-height, an x-height of 0.42°, ordinary
distances — **the angle gives.**

### The old table measured its desktop device in the wrong tier

The 2026-08-09 table used a 27" QHD for the desktop tier. At 100% it is 2560 CSS px wide, and the
desktop tier ends at 2048, so the breakpoints put it in the 4K tier at 32px, not 28. Measured at its
real tier with the old roots and distances it was 0.613°/rem, and a real desktop-tier monitor (24"
1080p at 28px, 60cm) was 0.741. "~0.55°/rem, desktop ~13% high" was really "~0.55 for three tiers,
0.61–0.74 above". It still holds in kind under the new roots: the desktop tier runs high, 0.58° on
the 24" 1080p, and the 0.55 figure should not be quoted as having held.

### What moved with it

- **The type scale against CPS.** CPS is 0.200° (Legge & Bigelow). `base` (6u) is 0.23–0.29°, 1.1–1.5×
  CPS; `sm` (5u) is 0.19–0.24°, on it; `xs` (4u) is 0.15–0.19°, below it, for UI labels rather than
  sustained reading, as the type-scale record first had it. The scale also moved to octaves (4, 5, 6,
  7, 8, 10, 12, 14, 16u); see the 2026-12-03 addendum on
  [the type-scale record](./2026-02-21-typography-scale-design.md).
- **`--ergo-line-width` is 48rem:** 768 / 864 / 960 / 1056 / 1152px. That is 21.4° on the laptop at
  50cm, 23.4° on a landscape tablet, 21.8° on the 27" QHD and 27.4° on the 24" 1080p, inside the ~30°
  oculomotor ceiling `tokens.css` states as its working hypothesis. A phone (390px) and a portrait
  tablet (820px) are narrower than 48rem, so there the line is the screen, ~12° and ~22°: not one
  angle. It was 40rem; the draft set 24rem. Measured at 48rem: 95 characters per line in B612 body
  text and 108 in Roboto at the base step (47 and 56 at 24rem), past Dyson's 55 and the ≤70
  consensus. That is the trade, stated: ~35rem is ~70 cpl in B612.
- **Touch targets never undershoot.** The mobile root is still 16px and the roots only grow, so
  `--ergo-touch-min` is at least 44 CSS px at every tier: 44 / 49.5 / 55 / 60.5 / 66. The 2026-10-10
  argument (targets are aimed by eye, and D/W is identical at every tier) is untouched.
- **Inline runs round their leading down to a whole pixel.** The grid step is 4.5px at 18px and 5.5px
  at 22px, and Chromium rounds a fractional half-leading outward: inline code in an `h1` grew its line
  by 0.5px at tablet and desktop. `line-height: round(down, calc(1lh - var(--ergo-space-1)), 1px)`
  keeps the one-step rule and drops the half pixel; see the 2026-12-03 addendum on
  [rendered-vertical-rhythm](./2026-10-10-rendered-vertical-rhythm.md).

### The unit is a token

`--ergo-calibration-unit` is declared on `:root` beside the rule that reads it, in px, unlayered. A
page that wants every tier larger or smaller sets it once (1.25px gives roots of 20 / 22.5 / 25 /
27.5 / 30px), and the tiers keep their ratios. It stays a px length: in rem or % it would carry the
reader's font-size preference into the root, which is the change the 2026-08-14 addendum refuses. The
rule no longer hardcodes the breakpoints; it uses the tier variants from `devices.css` through
`@variant`.

`Contract: the root font-size belongs to the calibration` now asserts every tier, a landscape phone
on the mobile root, and the unit moving all of them together, in both engines. Until now it asserted
only the mobile tier, so a retune could have missed one tier without a test noticing.

---

## Addendum (2026-12-04) — the x-height is asserted at 0.413–0.437°, and the distances follow

**The x-height of body text is 0.413–0.437°, about 25.5 arcminutes.** The unit is 2 CSS px, the
multipliers 8 / 9 / 10 / 11 / 11, so the x-heights are 16 / 18 / 20 / 22 / 22px and the roots, two
x-heights, 32 / 36 / 40 / 44 / 44px. The 2026-12-03 addendum above stated the angle from ordinary
distances (~0.25°); this one states the angle and derives the distances. Of its three that could
not all hold (an 8–12 CSS px x-height, 0.42°, ordinary distances), the x-height in pixels gave this
time: all three now hold for a 16–22 CSS px x-height.

### Why this angle

- **The BSR/HFES 100-2026 draft, §4.9.1:** the x-height of body text at least 16′ (0.267°);
  comfortable, efficient reading needs at least 22′ (0.367°); below 30′ (0.5°), or reading slows,
  with an exception above 30′ for presbyopia, acuity of 20/70 or worse, or poor resolution. 25.5′ is
  inside 22–30. The previous ~0.25° (15′) was under the draft's minimum on a laptop at 50cm (~13.6′).
- **It is a reserve, not what typical readers choose.** Normally sighted readers choose about 0.21°
  for themselves: Granquist et al. 2018 (1.38mm at 38.7cm on phones, tablets and computers),
  Bababekova et al. 2011 (0.21–0.25° on phones), close to the Critical Print Size. That group is
  narrower than the one that reads; the margin is for ageing eyes, reduced acuity, fatigue and glare.
  Low-vision readers in Granquist held a phone at 17cm.
- **Whole pixels cannot choose it.** A sweep of 0.300–0.450° over thirteen devices, scoring how close
  each device's x-height lands to a whole CSS pixel at a typical distance, found its best RMS error
  (0.15–0.24px) near chance (0.289px), and the optimum moved whenever the distances moved by 10%. One
  pixel at ~15px is 6.5% of the angle. So the scale is the heuristic 16 / 18 / 20 / 22, whole pixels
  by construction (and whole device pixels at 1.5×, 2× and 3×), and the band is as wide as that
  rounding: ±2.8% around 0.425° is half a pixel of an 18px x-height.

### The distances, per device

mm per CSS px is physical display width ÷ CSS pixel width, device-pixel ratio included.

| Tier    | Device                                   | mm/CSS px | x-height | at 0.413–0.437° |
| ------- | ---------------------------------------- | --------- | -------- | --------------- |
| Mobile  | iPhone, any current (460 ppi, 3×)        | 0.166     | 16px     | 35–37cm         |
| Tablet  | iPad mini (744)                          | 0.156     | 18px     | 37–39cm         |
| Tablet  | iPad Air / Pro 11" (820)                 | 0.192     | 18px     | 45–48cm         |
| Laptop  | MacBook Air 13 (1470) / Pro 14 (1512)    | 0.197     | 20px     | 52–55cm         |
| Desktop | MacBook Air 15 (1710) / Pro 16 (1728)    | 0.19–0.20 | 22px     | 55–61cm         |
| Desktop | 24" 1080p at 100% (1920)                 | 0.277     | 22px     | 80–85cm         |
| 4K      | iMac 24, Studio Display, 27" QHD, 32" 6K | 0.233     | 22px     | 67–71cm         |

Against measurement: phones at 32–37cm (Bababekova 2011; Boccardo 2020, 36.8 ± 6.6cm; Long 2017,
29.2 ± 7.3cm), desk monitors at 56–62cm in offices (_Eye_ 2024), 67–71cm across 24–40" screens
(Gallagher et al. 2021) and 51–99cm by free choice (Jaschinski-Kruza 1991); the draft's §4.2 puts a
desktop display at 50–100cm, most users preferring 75–83cm, and the eye's resting focus is about
67cm. No adult tablet or laptop measurement was found; 50cm is the draft's desktop minimum. The
outlier is a low-density screen with a scaled CSS pixel: a 14" Windows laptop at 150% (0.236mm) needs
62–65cm and is 0.54° at 50cm (a 1920×1200 panel; see the corrections below).

**4K keeps ×11.** Its displays have smaller CSS pixels and sit further away; ×12 would put an iMac 24
at 0.53°, over the draft's 30′.

A pasted table that started this retune had real densities but counted a 2-device-pixel unit as 2
CSS px, doubling every mm and distance for the then 8–12 CSS px x-height. Check any px figure fed
to the calibration against `page/calibration.css` before converting it.

### rem is the grid, not a text size

rem stays two x-heights and leading 1.5rem, three: the grid, the type scale's ratios and leading in
grid steps are unchanged. No text is "1rem": a face is sized so its x-height lands on a step, which
is what `ergo-text-*` computes from the scope's metrics (1rem of font-size is a 0.55rem x-height in
B612 and 0.53rem in Roboto). The docs shell is `ergo-font-B612 ergo-text-base`, and `ergo-tooltip`,
which set `font-size: 1rem`, now applies `ergo-text-base`. Element defaults without a chosen face stay
UA-sized, as the type-scale record has it (no longer: corrected below).

### What moved with it

- **Screen-sized tokens halved**, so they keep their pixels while the type doubles:
  `--ergo-line-width` 48 → 24rem, the container tokens 48 / 48 / 56 / 56 → 24 / 24 / 28 / 28rem, the
  layout thresholds (sidebar, split and grid 15 → 7.5rem, switcher 30 → 15rem), the navbar 4 → 2rem,
  `--ergo-dialog-width` 32 → 16rem, `--ergo-drawer-size` 20 → 10rem, the close glyph 1.5 → 0.75rem.
  Caps on a run of text keep their rem, because they hold the same characters: the tooltip's 16rem and
  the dropdown's 20rem, both already clamped to the viewport.
- **The line is 48 x-heights,** 19.6–20.7° wherever it fits, and 53 characters in B612 and 57 in
  Roboto at the base step: at Dyson's 55 and inside the ≤70 consensus, where 48rem at the old roots
  was 95–108. A phone (390–402px) is ~10–11° and a portrait tablet 17–20°: the line is the screen.
- **`--ergo-touch-min` is 1.5rem, not 1.375.** Halving 2.75rem exactly gives 44px on a phone but 5.5
  grid steps, and the rhythm contract measures the text input and the tab row in steps. 1.5rem is six
  steps and one line of body leading: 48 / 54 / 60 / 66 / 66px, never under 44. The 2026-10-10
  argument stands; `--ergo-touch-comfortable` and `-large` are 1.75 and 2rem.
- **A field pays its hairline out of its padding.** A one-line field is a line and a step of padding,
  2.5rem, which outgrew the 1.5rem minimum; while the minimum (2.75rem) governed, it absorbed the two
  border pixels. `ergo-field` and the select now subtract 1px from the block padding, as the textarea
  did; see the 2026-12-04 addendum on [rendered-vertical-rhythm](./2026-10-10-rendered-vertical-rhythm.md).
- **Words wrap inside the line.** A phone holds about twenty characters a line, so an `h1`'s
  "Documentation", an identifier in inline code and a URL are each wider than the screen. The body unit
  sets `hyphens: auto` and `overflow-wrap: break-word`; `code`, `kbd` and `samp` take `hyphens:
manual`, since a hyphen inserted into an identifier reads as part of it. Both properties inherit, so
  the `data-ergo-defaults="off"` boundary gives back `normal` and `manual`, as it gives back
  preflight's leading. `fieldset` sets `min-inline-size: 0` (the UA's `min-content` made it as wide as
  its widest unbreakable content), and a vertical `ergo-tabs` panel `min-width: 0`.
- **The docs were adapted to a twenty-character phone:** wide tables scroll in labelled regions
  (`ScrollRegion.svelte`), and rows of fixed-width columns wrap. Forty routes overflowed sideways at
  mobile before; none do at mobile, a landscape phone, tablet or desktop.

### A WebKit bug the old mobile root hid

(The condition below is wrong; see the corrections that follow.)

With Tailwind's output on a page and a `<select>` in the markup the parser meets, WebKit resolves rem
against 16px in what it styles then (body's leading among it) and keeps it until the root's font-size
changes: a resize repairs it, and a select inserted after load does not cause it. Reduced: Tailwind
alone, `html { font-size: 32px } body { line-height: 1.5rem }` and a select give 24px leading; the
preflight rules without their layers do not. Tablet and up had it before, unnoticed, because the
mobile root was 16px and every test that would have seen it ran at mobile. `Contract: rem under a
parsed <select>` holds it, marked to fail in WebKit; the entry-point comparisons bounce the root
before measuring, so they test the boundary rather than this. Not verified against shipping Safari.

### Corrections (2026-12-05)

- **Body text is the base step, not UA-sized.** The body unit applies `ergo-text-base`, and the
  fallback metrics are now San Francisco's (x-height 1040 of 2048), read from its font file. No text
  is sized in rem. See the 2026-12-05 addendum on
  [element-defaults-on-the-type-scale](./2026-08-10-element-defaults-on-the-type-scale.md).
- **The Windows laptop is a 16:10 panel, 1920×1200**, 0.236mm per CSS px at 150%. A 16:9 1920×1080
  panel at 150% is 0.242mm per CSS px and needs 64–67cm. Every distance in the table above was
  recomputed from panel specs by script on 2026-12-05 and holds.
- **The WebKit bug needs a repeat load, not just a parsed select.** Measured in Playwright's WebKit:
  - **Wrong:** a full page load of a page holding a `<select>`, when it is not the first page the tab
    has loaded, resolves every rem length (leading, padding) against 16px. Font sizes in rem resolve
    correctly. At the laptop tier, body leading is 24px against 60 and a docs card's padding 16px
    against 40. A second load from another page, a reload and history back are all wrong.
  - **Correct:** the tab's first load, a select inserted by script, and SvelteKit's client-side
    navigation to the page.
  - **How the contract was misled:** the contract passed in WebKit only because it loaded the page
    twice; it is now two tests, the first load and a repeat load.
  - **Not re-checked:** the reduction above (Tailwind alone, a 32px root and a select).
  - **Not verified:** shipping Safari.

## Addendum (2026-12-05) — the x-height is 0.367–0.393°, closer to the draft's 22′

**The asserted angle moves from 0.413–0.437° (25.5′) to 0.367–0.393° (22.8′).** The unit stays 2 CSS
px; the multipliers move from 8 / 9 / 10 / 11 / 11 to 7 / 8 / 9 / 10 / 10, so the x-heights are
14 / 16 / 18 / 20 / 20px and the roots 28 / 32 / 36 / 40 / 40px. Everything in the 2026-12-04
addendum's method stands; only the angle and its consequences move.

### Why

0.425° sat mid-band in the draft's 22–30′, a reserve above its 22′ for comfortable reading; 0.380°
moves body text toward that recommendation itself. Both are a reserve over the ~0.21° normally sighted
readers choose. The band is ±3.4%, as wide as whole-pixel rounding across the tiers (half a pixel is
3.6% of the phone's 14px x-height and 2.5% of the desktop's 20px).

### What it costs

- **No margin over 22′.** The band's foot, 0.367°, is 22.0′: a device held further than its distance
  below drops under the draft's comfortable minimum.
- **`xs` is under the draft's 16′ minimum** (4u: 15.2′ at 0.380°; it was 17′). `sm` is 19′. Both are
  for labels and secondary text, not reading.
- **Touch targets moved a step.** `--ergo-touch-min` at 1.5rem would be 42px on a phone, under WCAG
  2.5.5's 44px. It is now 1.75rem, seven grid steps: 49 / 56 / 63 / 70 / 70px. `--ergo-touch-comfortable`
  and `-large` moved up a step with it, to 2rem and 2.25rem. The 2026-10-10 argument (targets in rem)
  stands; the grid step is still the quantum.

### The distances, per device

Computed 2026-12-05 by script from the device table of the 2026-12-04 addendum (panel pixels, ppi
and CSS width from the makers' specs):

| Tier    | Device                                   | mm/CSS px | x-height | at 0.367–0.393° |
| ------- | ---------------------------------------- | --------- | -------- | --------------- |
| Mobile  | iPhone, any current (460 ppi, 3×)        | 0.166     | 14px     | 34–36cm         |
| Tablet  | iPad mini (744)                          | 0.156     | 16px     | 36–39cm         |
| Tablet  | iPad Air / Pro 11" (820)                 | 0.192     | 16px     | 45–48cm         |
| Laptop  | MacBook Air 13 (1470) / Pro 14 (1512)    | 0.197     | 18px     | 52–56cm         |
| Desktop | MacBook Air 15 (1710) / Pro 16 (1728)    | 0.19–0.20 | 20px     | 56–62cm         |
| Desktop | 24" 1080p at 100% (1920)                 | 0.277     | 20px     | 81–86cm         |
| 4K      | iMac 24, Studio Display, 27" QHD, 32" 6K | 0.233     | 20px     | 68–73cm         |

The distances barely move (−2% to +2%): the x-heights shrank by about as much as the angle. The
Windows outlier, 1920×1200 at 150%, needs 62–66cm (16:9, 64–68cm) and is 0.49° at 50cm.

**4K keeps ×10.** At ×10 its displays need 68–73cm, the measured distance of a desk monitor
(Gallagher et al. 2021, 67–71cm); ×11 would need 75–80cm.

### What moved with it

- **rem is 0.73–0.79°;** `--ergo-line-width` (24rem) is 17.6–18.9° wherever it fits, 672 / 768 /
  864 / 960 / 960px. The token is unchanged, so the line holds the same characters and is 10.6%
  narrower. A phone (390–402px) is 10–11° and 13.9–14.4rem wide; an iPad mini in portrait (744px) is
  narrower than the line, an 820px iPad Air holds it.
- **The type scale's angles,** at 0.380° for `base`: `xs` 0.25°, `sm` 0.32°, `base` 0.38°, `lg` 0.44°,
  `xl` 0.51°, `2xl` 0.63°, `3xl` 0.76°, `4xl` 0.89°, `5xl` 1.01°. Every step clears CPS, `xs` by 1.27×.
- **Every grid step is a whole pixel** at the new roots (7 / 8 / 9 / 10px).
- **The x-height page's grid** of 0.5° squares is 25/19 of an x-height a square; its 40 squares (20°)
  are 26.3rem, wider than the line, and it scrolls at every tier.

### The paddings moved two steps down (later the same day)

Tailwind's spacing quantum is `--spacing: 0.25rem`, chosen for a 16px root, where `p-4` is 16px.
Here a rem is 28 / 32 / 36 / 40px, so `p-4` is 28–40px, 1.75–2.5 times its size anywhere else.
Proportionally to the text nothing had changed (1rem of padding is two x-heights, the web's usual
ratio), but the phone had stayed 390px wide. Measured on all 57 routes at 390px in Chromium: the docs
chrome and the docs card, a rem each, left a card 278px of text; a specimen box inside it left
166–222px, and a list three deep 108px. The user: "we have gigantic paddings, they squeeze space
which is tight either way".

Every large padding moved two steps down Tailwind's own scale, so it stays on the grid:

- **Library:** `ergo-card` regions `--ergo-space-4` → `-2`; `ergo-dialog` body `-6` → `-3`, its
  header and footer `-5 -6` → `-2 -3`; a bare `dialog` `-6` → `-3`; `pre` and `fieldset` `-4` → `-2`
  (the fieldset still pays its hairline); `ergo-alert` `-3 -4` → `-2`.
- **Lists:** `ul` and `menu` indent 1.5rem → 1rem; `ol` keeps 1.5rem. The indent holds the outside
  marker, measured at the 28px root in both engines (glyph and space): a bullet 18–24px, `9.`
  28–33px, `10.` 40–49px.
- **Docs:** the chrome, `.docs-card` and `.docs-specimen` (1.25rem) to half a rem; 129 boxes padded
  `p-4` to `p-2`; the landing page's gutters `px-4` → `px-2`. The index map's overhang went from
  `--ergo-space-3` to `-2`, because the chrome's padding has to hold it.

**Not `--spacing` itself.** Halving the quantum halves every utility at once, but leading is on the
same steps (body's 1.5rem is `--ergo-space-6`), so it would halve too, and one step would stop being
3u of the type grid.

**What stayed:** a control's padding is part of its target and its look (buttons, fields, the select's
room for its arrow), and table cells, tabs, the blockquote's indent and the small components were
not large.

**Result,** measured 2026-12-05: a docs card on a phone holds 334px of text and 25.8 characters a line
in B612 (20.4 before). Elsewhere the docs now give the text the whole line; see the next section.

### Correction (later the same day): the line keeps its angle, not its rem

"What moved with it" above says the retune kept `--ergo-line-width` at 24rem, so the line was 10.6%
narrower in pixels and in angle. That was a mistake. The user: "it was not about rem; rem was proxy for
degrees of angle! ~960px on laptop is target".

**The token is an angle written in rem.** A retune that changes what a rem subtends has to recompute
every token that states an angle, or it moves the angle silently. The distances barely moved in this
retune (a 13" MacBook Air at 52–56cm, as before), so keeping the line's angle means keeping its pixels:
the ~960px a laptop had at the 0.413–0.437° calibration. 960px is 26⅔rem at the laptop root, so the token
is **27rem**, the whole rem nearest it, at the user's choice ("how about 972px on laptop then?"): 756 /
864 / 972 / 1080 / 1080px, 54 x-heights. (A first draft took 26.75rem, the nearest step of the 0.25rem
grid; a line width is not spacing, and nothing needs it on that grid.)

Computed by script from each device's panel (the makers' specs, as in the distance table above), at
the calibrated distances:

- **Wherever it fits:** 19.6–21.0° (24rem was 17.5–18.7°). A 24" 1080p at 60cm sees 28.0° (25.0°),
  still inside the ~30° ceiling `tokens.css` hypothesises.
- **Narrower than the line:** a phone (10.5–11.2°), an iPad mini in portrait (16.9–18.1°), and now an
  820px iPad Air in portrait (18.6–19.9°). There the line is the screen.
- **Characters per line,** measured in Chromium at the base step: 60.4 in B612 and 64.1 in Roboto
  (52.7 and 56.7 at 24rem). Above Dyson's 55, inside the ≤70 consensus.

What moved with it:

- **The container tokens,** which `containers.css` defines as the reading measure and a wider desktop
  frame: 24 / 24 / 28 / 28rem → 27 / 27 / 31 / 31rem (31rem is 1240px at the desktop
  root, 1232px before).
- **The docs column** is the line plus a card's padding (`.docs-shell`), so the text in a card gets
  the whole line. As `ergo-container` it was the line itself and the text a rem short (828px on a
  laptop against the 24rem line, measured). The index map is capped at two columns; a full shell would hold three.
  (Later the same day the map became one column, in reading order: two columns halved the measure and
  read down, then across. The user: "2 column layout of /docs page is idiotic choice".)
- **The x-height page's grid** (20°, 26.3rem) now fits wherever the line does, and scrolls only on a
  phone or a tablet in portrait.

**The dialog and the drawer, restored the same way** (the user: "restore the dialog and drawer widths
to their angles too"). This retune shrank a rem's angle by 10.1–11.1% (the x-height band 0.413–0.437°
against 0.367–0.393°), so keeping an angle multiplies its rem by 1.112–1.125. Computed by the same
script, whole rems:

- **`--ergo-dialog-width` 16 → 18rem:** 504 / 576 / 648 / 720 / 720px, 13.2–14.1° wherever it is not
  capped (13.2–13.9° before the retune, 11.7–12.5° at 16rem after it). A phone still caps it at
  `90dvw`.
- **`--ergo-drawer-size` 10 → 11rem:** 308 / 352 / 396 / 440 / 440px, 8.1–8.6° (8.3–8.7° before,
  7.3–7.9° at 10rem after). A 390px phone keeps an 82px strip of page, above the 49px touch minimum.

**The layouts, the same way** (the user, asked which had drifted: "sure"). The 2026-12-04 retune had
halved their defaults with the line to keep their pixels, so they were screen sizes, and this retune
had shrunk each by the same 10.1–11.1%. In characters they had not moved (text shrank with them: a
7.5rem column held 16.8 characters of B612 before and after), so this is a choice of what they
state, and the choice is the line's.

- **`--ergo-grid-min`, `--ergo-sidebar-width`, `--ergo-split-min` 7.5 → 8.5rem:** 238 / 272 / 306 /
  340px, 6.2–6.7° (6.2–6.5° before the retune, 5.5–5.9° at 7.5rem after it). Keeping the angle
  exactly needs 8.34–8.44rem.
- **`--ergo-switcher-threshold` 15 → 17rem:** 476 / 544 / 612 / 680px, 12.4–13.3° (12.3–13.1° before,
  11.0–11.7° after). Still twice the column minimum, as 15 was to 7.5.
- **`--ergo-navbar-size` 2rem → `calc(var(--ergo-touch-min) + var(--ergo-space-2))`, 2.25rem.** The
  bar holds touch targets, and that was the drift that mattered: the target grew from 1.5 to 1.75rem
  in this retune to keep its 48–49px on a phone, the bar stayed 2rem, and the room around a target
  fell from 16px to 7px of a 56px bar. 2rem had been the old target plus half a rem, so the bar is
  now written that way and follows its targets: 63px on a phone, 14px around a 49px target.

Nothing in rem is now left at an angle the retune moved by accident: text, leading and spacing moved
with the x-height on purpose, and the sizes that state an angle on screen were restored.

## Addendum (2026-12-05, later) — rem is one x-height

The root is the x-height: `calc(var(--ergo-calibration-unit) * N)`, 14 / 16 / 18 / 20 / 20px. It was
two x-heights from 2026-12-03, 28 / 32 / 36 / 40 / 40px after this morning's retune. **No angle and
no pixel moved.** Every rem number in the library, the docs and the tests doubled, so each length is
the same number of CSS pixels as before.

### Why

Tailwind writes its numbers for a 16px root, and so do the components people build with it. At a
28–40px root, `p-4`, `rounded-lg` and `max-w-md` rendered at 1.75–2.5 times the pixels they were
designed at (28/16 to 40/16), so a widget written for Tailwind was oversized inside an ErgoUI page.
At 14–20px they are within 0.875–1.25 times (14/16 to 20/16). The user noticed it ("our rem values,
are twice as big as Tailwind even on phone") and proposed the fix ("maybe 1rem = 1 recommended
x-height is a good idea?").

Two x-heights was the identity of 2026-12-03, when the x-height was 8px and two of them made the
phone's root 16px, Tailwind's own. The two retunes after it doubled the x-height and kept the
identity, which doubled the root. One x-height gives back the near-16px root without giving up the
calibration.

### What changed, and what did not

- **Rem figures doubled:** the line is 54rem, the touch minimum 3.5rem, the type-scale targets 8/12
  to 32/12 rem with `base` at 1rem, the layout minimums 17rem.
- **Tokens:** `--ergo-space-N` keeps its definition, N × 0.25rem, so every use moved to the token
  with twice the index (`--ergo-space-4` became `--ergo-space-8`). The scale is now 0-5, 1, 2, 3, 4,
  6, 7, 8, 9, 10, 12, 14, 16, 20, 24 and 32.
- **Tailwind classes doubled** (`p-2` became `p-4`, `rounded` became `rounded-lg`), and arbitrary
  values with them.
- **Ratios:** `u` is still 1/12 rem, so it is half the length it was. The scale's steps are
  8u to 32u, `base` is 12u, and heading ratios are written over 12 (`calc(24 / 12 * 1em)`).
- **Unchanged by construction:** the base step's font-size is 2rem, the same pixels as the 1rem it
  was, and the adjust still draws the x-height at half of it. The Tailwind identity holds: a grid
  step of 0.25rem is still 3u, and leading in grid steps still equals size in u.
- **The one deliberate change on screen:** the boundary. `data-ergo-defaults="off"` gives markup the
  root's font-size, `1rem`, with no adjust. That is now 14–20px rather than 28–40px, the size such
  markup was written for.

Older addenda in this record, and the other records, quote rems as they were on their date: from
2026-12-03 to this addendum one of their rems is two of today's.

### How it was checked

Element by element rather than by snapshot, because the docs text changed with the numbers. Both
builds, HEAD and the working tree, were served side by side, and every element of all 57 routes was
compared at the four tiers. The comparison covered about forty computed lengths and the box.

- **Identical:** everything except three groups.
- **`<html>` and the unrendered `<head>`:** the root itself.
- **The boundary on the integration page.**
- **Text the change edited:** figures in prose, and table columns reflowing around them.

The check found two places the conversion had missed:

- **Arbitrary class values doubled twice** (`h-[1.5rem]` had become `h-[6rem]`): a string matched
  both the class pass and the rem pass.
- **`border-spacing-0.5`:** the converter did not know the utility.

The full Playwright suite then ran in both engines against the existing snapshots: 1,197 passed and 91
failed.

- **87 were snapshots.** Every band of differing pixels in them was read back from the new build at
  its position. Each one sat on text the change edited, or below a reflow the element comparison
  had already accounted for.
- **Three tests stated the old identity:** the `<select>` contract expected body leading of 1.5
  roots, and it is 3 now.
- **One was new:** in WebKit, `entry-points.test.js` saw a `<select>`'s corner radius move from 5px
  to 6px. The engine picks a native control's size, radius included, from its font-size. Until now
  the base step's font-size was the root's, so the bare render (16px) and the render with the body
  unit matched; now body's is 32px. The test reads that step as inheritance.

## Addendum (2026-12-12) — WebKit 27.2 fixes the repeat-load bug

Playwright 1.66 moves WebKit from 26.5 to 27.2. In 27.2, a repeat load of a page holding a
`<select>` resolves rem against the root (measured: `Contract: rem under a <select>, on a repeat
load` passes in WebKit at the laptop and mobile tiers). The expected-failure annotation and the
root bounce in `entry-points.test.js` are removed, and the entry-point comparisons pass in WebKit
without the bounce. Safari before 27 is not verified either way.

The root element's own rem is not fixed: in WebKit 27.2, `padding-top: 1rem` on `<html>` with a
20px root is 16px, and `2rem` through a custom property 32px, where Chromium 160 gives 20 and 40px
(measured). Nothing rem-sized goes on `<html>` still.
