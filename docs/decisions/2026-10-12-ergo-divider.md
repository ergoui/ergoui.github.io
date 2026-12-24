# ergo-divider and the `hr`

Decided 2026-10-12, last revised 2026-12-23.

## Decision

`ergo-divider` is a label with a rule either side, on the element the label already is. A break with
no label is an `<hr>`: one line of flow, its rule centred on the ruler line it starts at. An `<hr>`
with `aria-orientation="vertical"` is a rule between groups in a row. All draw the divider colour at
1px; a theme can set the `hr`'s colour and thickness.

## Why

- **The class goes on the label's own element**, because an `<hr>` is void and the label already has
  a meaning. A heading there takes the size of the text around it, not to read as a section.
- **The vertical rule is drawn from the attribute**, so the rule drawn is the rule announced.
- **The rule sits on a line**, because halfway between two ruled lines it read as off the grid.
- **The `hr` is themed by token**, because an `hr` in prose has no class for a variant to reach.

## Rejected

- Not `role="separator"`, because its children are presentational and the label would not be read.
- Not an `<hr>` beside a label element, because that is two elements for one break.
- Not an `ergo-divider--vertical` class, because it can disagree with what is announced.
- Not text colour at reduced opacity, because forced colours keeps opacity, which left the rule at
  about 1.8:1.

## Costs

- The space above an `hr` is only the margin of the block before it, so after a block with none the
  rule touches it.
- A vertical rule needs a flex row, and can land alone where one wraps.
- The divider is a flex container, which the trim cannot reach, so its label is off the lines.
