# Roadmap

What is postponed, and until when. The choices already made, with their reasons, are in `CLAUDE.md`.

## After 0.10.0

### Nested lists: the defaults, and how they meet the trim

A list held by an `li`, a `dd` or an `address` sits on the lines, and so does the text above it
(`ergo-trim-holder`, measured in Chromium and WebKit). What is left to look at:

- **Text beside a paragraph or a heading in the same holder is off the lines**, as in
  `<li>Loose<p>…</p></li>`: by 0.89rem in B612 at the laptop tier (measured). The holder leaves the
  trim to the block, so its own text is untrimmed.
- **The pull-up assumes the list has its holder's face, size and leading.** A nested list set in
  another step or face has not been measured.
- **Margins differ by nesting.** A `ul` or `ol` inside a list has none; a `dl` inside an `li`, and
  any list inside a `dd` or an `address`, keeps its line above.
- **Firefox has not been measured.**
