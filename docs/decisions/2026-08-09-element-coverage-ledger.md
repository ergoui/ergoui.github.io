# Every element is styled or opted out

Decided 2026-08-09, last revised 2026-10-12.

## Decision

Every rendered HTML element is either styled by a unit or listed in `OPT_OUT` with a reason, never both.
`e2e/element-coverage.test.js` holds this against a checked-in inventory of the HTML specification's
elements. Units are grouped by the specification's content categories.

## Why

- **The claim "all HTML elements" was false and nothing could catch it.** Measured, the library covered
  48 of about 103 elements, and none of the 13 embedded ones.
- **Without a list, an element nobody thought of looks the same as one skipped on purpose.** Under the
  specification's names, a missing element is a gap in a known list.
- **Page tests cannot find it.** When the embedded elements were added, the whole suite passed without
  exercising them, because no docs page contained an image or a video.
- **Some rules would be worse than none:** browsers choose the quotation marks for `q` from the page's
  language, and `time` has no visual role.

## Rejected

- Not one defaults file with the gaps filled, because the count would drift again unseen.
- Not categories of ErgoUI's own, because only the specification's have an authoritative membership, so
  "is anything missing?" had no answer.
- Not part of the contract suite, because "has this been considered?" and "does this rule work?" fail for
  different reasons.
- Not an inventory fetched at test time, because it would depend on the network and on someone else's
  parsing, and could not be reviewed.

## Costs

- Adding an element takes a second step: style it, or give a reason.
- The ledger proves an element was considered, not that its rule works; contracts do that.
- Reasons age. Nothing rechecks one that rests on what browsers allow today.
