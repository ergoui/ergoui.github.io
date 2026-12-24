# Hue Families

Decided 2026-10-11.

## Decision

Twelve families, each one OKLCH hue from 50 to 950 and named by its angle on a 15° grid. Each stop
has the WCAG luminance of the same eigengrau stop. Roles: accent 255, danger 30, warning 60, success
150, info 225. The hues and their count are taste, chosen from rendered previews; the rest is
derived.

## Why

- **One hue**, so a role stays one colour in both schemes.
- **Eigengrau's luminance**, because WCAG contrast depends on nothing else: one contrast table
  serves every family.
- **Maximum chroma from 300 to 950**, because it separates neighbours. 50–200 are capped, or alert
  backgrounds turn neon.
- **sRGB and Display P3 are solved separately**, because clipping moves luminance.
- **Twelve, unevenly spaced:** the closest neighbours are 2.25 JND apart in P3 and 1.69 in sRGB
  (measured, taking OKLab ΔE 0.02 as one JND: a yardstick, not a citation).
- **Info at 225, not 195**, because it is further from every other alert under red-green colour
  blindness (simulated, Machado, Oliveira and Fernandes 2009).

## Rejected

- Not 24 hues, because neighbours between blue and violet fall below one JND.
- Not free placement (2.66 JND), because a round angle makes the name the hue.
- Not warning at amber 75, because it leaves the set's widest gap beside red.
- Not red past 30, because pure screen red is 29° and beyond it reads as rust.
- Not hue drift for yellow, because drift is what disqualified
  [viridis](./2026-10-10-viridis-is-for-data.md).

## Costs

- Under red-green colour blindness the warm half merges, and equal luminance makes it worse, so
  status always needs a word or icon.
- Dark orange is bronze and dark yellow is olive.
- Info is close to accent: 2.35 JND, 0.43 under colour blindness.
