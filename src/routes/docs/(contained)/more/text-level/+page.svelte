<svelte:head>
	<title>Text-level | ErgoUI</title>
</svelte:head>

<header class="docs-page-header">
	<h1 class="docs-page-title">Text-level</h1>
	<p class="docs-lede">
		Links, emphasis, code, keys and the rest of the phrasing elements. Each says what its text is,
		and its style says it again.
	</p>
</header>

<hr />

<section>
	<h2 id="links">Links</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		Links are underlined by default (WCAG 1.4.1) with a subtle underline offset. Hover thickens the
		underline for additional feedback.
	</p>
	<div class="rounded-lg border border-current/10 p-6">
		<p>
			Here is a <a href="#links">standard link</a> within a paragraph. Links use the inherited text
			color and have an underline offset of 0.15em for legibility. The underline thickness starts at
			max(1px, 0.0625em) and
			<a href="#links">thickens on hover</a> to max(2px, 0.25rem). The offset and resting thickness are
			in em on purpose: they belong to the glyphs they sit under.
		</p>
		<p>
			Multiple links in a row: <a href="#links">First link</a>,
			<a href="#links">second link</a>, and <a href="#links">third link</a>. Each is identifiable
			without relying on color alone.
		</p>
	</div>
</section>

<section>
	<h2>Strong &amp; Bold</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		Both strong and b elements use font-weight 700 for visual emphasis.
	</p>
	<div class="rounded-lg border border-current/10 p-6">
		<p>
			This text contains <strong>strong emphasis</strong> for importance and <b>bold text</b>
			for visual attention. Both render at font-weight 700.
		</p>
	</div>
</section>

<section>
	<h2>Italics, and italics inside italics</h2>
	<p class="text-ergo-on-surface-muted">
		<code>em</code>, <code>i</code>, <code>cite</code>, <code>dfn</code> and <code>var</code> are
		declared italic rather than left to the UA, because the second rule needs a stated baseline to
		invert. Emphasis nested inside emphasis renders identically to its surroundings, so the
		distinction the author made disappears; toggling back to upright is the long-standing
		typographic answer, and it is what
		<code>grouping.css</code> already does for nested list markers.
	</p>
	<p data-testid="italic-nesting">
		<em>An emphasised clause containing <em>a further emphasis</em> that stays visible.</em>
	</p>
	<p data-testid="italic-elements">
		<cite>The Elements of Typographic Style</cite> defines <dfn>the measure</dfn> as the width of a
		text block, usually written <var>l</var>.
	</p>
</section>

<section>
	<h2>Small Text</h2>
	<p class="mb-8 text-ergo-on-surface-muted">The small element renders at 0.875em.</p>
	<div class="rounded-lg border border-current/10 p-6">
		<p>Regular text followed by <small>small text for fine print or side comments</small>.</p>
		<p>
			<small>
				This entire paragraph is wrapped in small. Useful for disclaimers, copyright notices, or
				legal text that needs to be present but not prominent.
			</small>
		</p>
	</div>
</section>

<section>
	<h2>Mark (Highlight)</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		The mark element uses system Mark/MarkText colors with subtle padding and border-radius.
	</p>
	<div class="rounded-lg border border-current/10 p-6">
		<p>
			Search results might <mark>highlight matching terms</mark> in the document. The mark element uses
			the system highlight color for consistency with OS preferences.
		</p>
		<p>
			Multiple <mark>highlighted</mark> words in <mark>one paragraph</mark> demonstrate the inline nature
			of the element.
		</p>
	</div>
</section>

<section>
	<h2>Abbreviation</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		Abbreviations with title attributes show a dotted underline and help cursor to indicate
		hoverable content.
	</p>
	<div class="rounded-lg border border-current/10 p-6">
		<p>
			<abbr title="HyperText Markup Language">HTML</abbr> is the standard markup language. Combined
			with <abbr title="Cascading Style Sheets">CSS</abbr> and
			<abbr title="JavaScript">JS</abbr>, it forms the foundation of the web.
		</p>
		<p>
			The <abbr title="Web Content Accessibility Guidelines">WCAG</abbr> provides standards for
			accessible design. ErgoUI targets
			<abbr title="Web Content Accessibility Guidelines">WCAG</abbr> compliance by default.
		</p>
	</div>
</section>

<section>
	<h2>Subscript &amp; Superscript</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		Sub and sup use 0.75em font size with relative positioning. They set line-height: 0 to prevent
		affecting the parent line height.
	</p>
	<div class="rounded-lg border border-current/10 p-6">
		<p>Water is H<sub>2</sub>O. Carbon dioxide is CO<sub>2</sub>.</p>
		<p>The equation is E = mc<sup>2</sup>. Area of a circle: A = πr<sup>2</sup>.</p>
		<p>
			Footnote references<sup>1</sup> use superscript. Chemical formulas like Fe<sub>2</sub>O<sub>
				3
			</sub> use subscript.
		</p>
	</div>
</section>

<section>
	<h2>Inline Code</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		Inline code uses a 7% background with padding and border-radius. The font size is 1em, the size
		of its sentence: here the monospace face has the same x-height as the text face (1100 of 2000).
	</p>
	<div class="rounded-lg border border-current/10 p-6">
		<p>
			Use <code>@import '@ergoui/ergoui'</code> to include all styles. The main entry point is
			<code>src/lib/styles/index.css</code> which imports all submodules.
		</p>
		<p>
			Variables like <code>--ergo-ring-width</code> and <code>--ergo-touch-min</code> are defined in
			<code>tokens.css</code>. Use <code>color-mix()</code> for theme-agnostic borders.
		</p>
		<p>
			Run <code>bun run dev</code> to start development, or <code>bun run build</code> for production.
		</p>
	</div>
</section>

<section>
	<h2>Keyboard Input</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		The kbd element renders with a 1px border, subtle box-shadow, and padding to resemble a physical
		key cap. Font size is 1em.
	</p>
	<div class="rounded-lg border border-current/10 p-6">
		<p>Press <kbd>Ctrl</kbd>+<kbd>S</kbd> to save.</p>
		<p>
			Open the command palette with <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>P</kbd> or
			<kbd>Cmd</kbd>+<kbd>Shift</kbd>+<kbd>P</kbd> on macOS.
		</p>
		<p>Use <kbd>Tab</kbd> to move focus and <kbd>Escape</kbd> to dismiss.</p>
		<p>
			Copy with <kbd>Ctrl</kbd>+<kbd>C</kbd>, paste with <kbd>Ctrl</kbd>+<kbd>V</kbd>, undo with
			<kbd>Ctrl</kbd>+<kbd>Z</kbd>.
		</p>
	</div>
</section>

<section>
	<h2>Sample Output</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		The samp element is the size of its sentence (1em) for sample program output. It inherits the
		monospace font family.
	</p>
	<div class="rounded-lg border border-current/10 p-6">
		<p>
			The compiler returned: <samp>Build successful. 0 errors, 0 warnings.</samp>
		</p>
		<p>
			If the build fails, you may see: <samp>Error: Cannot resolve module '@ergoui/ergoui'</samp>
		</p>
		<p>
			Expected output: <samp>Server running on http://localhost:5173</samp>
		</p>
	</div>
</section>

<section>
	<h2>Mixed Code Elements</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		Inline code, keyboard input, and sample output used together in context.
	</p>
	<div class="rounded-lg border border-current/10 p-6">
		<p>
			Type <code>npm install @ergoui/ergoui</code> and press <kbd>Enter</kbd>. You should see:
			<samp>added 1 package in 2s</samp>
		</p>
		<p>
			Then add <code>@import '@ergoui/ergoui'</code> to your CSS and run <code>bun run dev</code>.
			Press
			<kbd>Ctrl</kbd>+<kbd>C</kbd> to stop the server.
		</p>
	</div>
</section>
