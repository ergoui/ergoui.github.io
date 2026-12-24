# Links drop their underline inside a navigation landmark

Decided 2026-08-09.

## Decision

The nav list and pagination show no underline at rest; it returns on hover, and the focus ring covers
the keyboard. Everywhere else a plain solid underline means "link", and nothing else wears one. The
breadcrumb keeps its underlines.

## Why

- **In prose the underline is all that marks a link,** because a link inherits the text's colour.
  Removing it there fails WCAG 1.4.1.
- **In a navigation list the layout marks the link:** each item is a separate block, at least a touch
  target tall, in a list of the same. WCAG 1.4.1 is about links within blocks of text, so it does not
  apply.
- **Ten stacked underlines read as rules** dividing the list into sections the markup does not have.

The test for a new navigation component is whether its layout sets its links apart from surrounding
text without help. A breadcrumb is one run of text with separators, so it does not. Its current page
has no underline because it is not a link.

## Rejected

- Not underlines everywhere, because that applies a rule about prose to something that is not prose.
- Not colour instead of the underline, because colour alone is what WCAG 1.4.1 prohibits.
- Not the nav list only, because pagination's targets are blocks too, a touch target in both
  directions.
- Not an underline at rest that hover removes, because hover should add a signal.

## Costs

- The rule now depends on where a link is, so the condition has to be stated wherever the rule is.
- If a second rule comes to depend on its landmark, the two need a shared vocabulary rather than
  separate exceptions.
