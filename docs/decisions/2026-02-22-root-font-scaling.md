# Root Font Scaling

Decided 2026-02-22, last revised 2026-12-12.

## Decision

One rem is the x-height of body text, and that x-height subtends 0.367–0.393° (about 22.8′) at each
device tier's typical viewing distance. The root is set in px per tier, 14 / 16 / 18 / 20 / 20, on
pages that opt in with `ergo-responsive-rem`. It overrides the reader's font-size preference; the
reader's lever is browser zoom.

## Why

**The angle.** The BSR/HFES 100-2026 draft (§4.9.1) asks for an x-height of at least 16′, at least 22′
for comfortable reading, and under 30′. Normally sighted readers choose about 0.21° (Granquist et al.
2018; Bababekova et al. 2011), near the Critical Print Size. The difference is a reserve for ageing
eyes, reduced acuity, fatigue and glare.

**The distances** at which each root gives that angle are computed from makers' panel specs, as
physical width over CSS pixel width:

| Device           | Needs   | Measured in use                                            |
| ---------------- | ------- | ---------------------------------------------------------- |
| iPhone           | 34–36cm | 32–37cm (Bababekova 2011; Boccardo 2020), 29cm (Long 2017) |
| iPad             | 36–48cm | none found                                                 |
| 13–14" MacBook   | 52–56cm | none found                                                 |
| iMac 24, 27" QHD | 68–73cm | 67–71cm (Gallagher et al. 2021), 56–62cm (_Eye_ 2024)      |
| 24" 1080p        | 81–86cm | 51–99cm by free choice (Jaschinski-Kruza 1991)             |

**The preference.** It corrects for sites that do not calibrate, so applying it to a calibrated root
counts the correction twice.

**Touch targets are rem too.** A target is found by eye, and with targets and distances both in rem,
Fitts's D/W is the same at every tier. This is ErgoUI's reasoning, uncited.

## Rejected

- Not a root in percent or rem, because the preference would rescale the calibration.
- Not fluid `clamp()`, because a 1200px laptop and an 1199px phone would get nearly the same root.
- Not 0.425°, because 0.380° is closer to 22′.
- Not an angle chosen to fit whole pixels: a sweep over thirteen devices was near chance.
- Not two x-heights to the rem, because Tailwind's numbers then render at 1.75–2.5 times their design
  size; at one they are within 0.875–1.25.
- Not a larger 4K root, because it would need 75–80cm.
- Not touch targets in px as physical sizes, because reaches would get harder on larger tiers.

## Costs

- The band has no margin: its foot is 22.0′, so a device held further away falls below comfort.
- Distances are typical, not the reader's. A 14" 1920×1200 Windows laptop at 150% needs 62–66cm.
- A reader's font-size preference does nothing (measured: at 24px the mobile root stays 14px).
- Every token that states an angle must be recomputed when a rem's angle changes.
- **Untested:** the line width, 19.6–21.0°, assumes a comfortable line is one the eyes cross without
  turning the head, up to about 30°, a figure from memory. If it fails, the angular line keeps only
  its independence from the typeface.
