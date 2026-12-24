# ergo-badge

Decided 2026-10-12, last revised 2026-12-03.

## Decision

A badge is a word or a number set apart inside a line of text: 1em of its context, with a fill,
round ends and a heavier weight. The bare badge is a 10% tint of the text it sits in; four variants
wear a status role on its surface.

## Why

- **One size, from the text.** In a heading a badge is part of the heading, so a relative size
  already gives every size it needs.
- **It must not move the line.** It is an inline box, whose padding takes no space in the line, and
  takes the reduced leading of every inline run
  ([rendered-vertical-rhythm](./2026-10-10-rendered-vertical-rhythm.md)).
- **Round ends say label.** Buttons here have corners, and a badge with the same ones looks like
  something to press.
- **The bare badge claims no colour**, because it has no status. Its tint is within the tint budget,
  so text on it keeps 4.5:1, and it works on any surface.
- **The word carries the status and the colour repeats it.** The roles are equally light, so in
  greyscale they are one colour.

## Rejected

- Not size modifiers, because they would be a second scale beside the type scale.
- Not an accent variant, because accent is the colour of links and buttons.
- Not `inline-block`, because its padding and border would make the line taller.
- Not a sunken fill, because it disappears on the sunken surface.
- Not a role-coloured border, because its contrast holds only on the three surfaces.

## Costs

- A count needs words around it, and a status needs its word; nothing checks either.
- It is far below a touch target, so a filter or a removable tag must be a button.
