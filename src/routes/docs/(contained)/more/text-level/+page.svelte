<script>
	import DocsHead from '../../../DocsHead.svelte';
</script>

<DocsHead
	title="Text-level"
	description="Links, emphasis, code, keys and the rest of the phrasing elements. Each says what its text is, and its style says it again."
/>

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
		A link takes the colour of its text, so its underline is all that marks it (WCAG 1.4.1). The
		offset, 0.15em, and the thickness, <code>max(1px, 0.0625em)</code>, are in em because they
		belong to the glyphs above them; hover thickens the line to <code>max(2px, 0.25rem)</code>. Set
		<code>--ergo-link-color</code> for a second channel.
	</p>
	<div class="rounded-lg border border-current/10 p-6">
		<p>
			Here is a <a href="#links">link</a> in a paragraph, and
			<a href="#links">another that thickens on hover</a>.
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
		<code>strong</code> and <code>b</code> are weight 700, with half a rem less leading than their line,
		so a bold face's own ascent and descent cannot grow it.
	</p>
	<div class="rounded-lg border border-current/10 p-6">
		<p>
			This text contains <strong>strong emphasis</strong> for importance and <b>bold text</b>
			for attention.
		</p>
	</div>
</section>

<section>
	<h2>Italics, and italics inside italics</h2>
	<p class="text-ergo-on-surface-muted">
		<code>em</code>, <code>i</code>, <code>cite</code>, <code>dfn</code> and <code>var</code> are italic,
		and upright again inside another italic, so emphasis inside emphasis still shows. They are declared
		italic, as the browser already draws them, so the inner rule has a style to turn from.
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
	<p class="mb-8 text-ergo-on-surface-muted">
		<code>small</code> is 0.875em of the text around it, because the element means smaller. It takes half
		a rem less leading than its line, so it does not grow the line.
	</p>
	<div class="rounded-lg border border-current/10 p-6">
		<p>Regular text followed by <small>small text for fine print or side comments</small>.</p>
		<p>
			<small>
				This entire paragraph is wrapped in small, as a disclaimer or a copyright notice might be.
			</small>
		</p>
	</div>
</section>

<section>
	<h2>Mark (Highlight)</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		<code>mark</code> paints in the system colours Mark and MarkText, with a little padding and a 0.25rem
		radius.
	</p>
	<div class="rounded-lg border border-current/10 p-6">
		<p>
			Search results might <mark>highlight matching terms</mark> in the document.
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
		An <code>abbr</code> with a <code>title</code> has a dotted underline, never a link's solid one, and
		the help cursor.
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
		<code>sub</code> and <code>sup</code> are 0.75em, lowered 0.25em or raised 0.5em: at full size a
		raised glyph reads as baseline text. <code>line-height: 0</code> keeps them from pushing the lines
		apart.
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
		Inline code is the size of its sentence, 1em: the inherited adjust draws the monospace face at
		the sentence's x-height, so a smaller size would set it below the text. It sits on a 7% tint of
		the text colour, takes half a rem less leading than its line, and never hyphenates.
	</p>
	<div class="rounded-lg border border-current/10 p-6">
		<p>
			Use <code>@import '@ergoui/ergoui'</code> to include all styles. The main entry point is
			<code>src/lib/styles/index.css</code> which imports all submodules.
		</p>
		<p>
			Variables like <code>--ergo-ring-width</code> and <code>--ergo-touch-min</code> are defined in
			<code>tokens-theme.css</code>. Use <code>color-mix()</code> for theme-agnostic borders.
		</p>
		<p>
			Run <code>bun run dev</code> to start development, or <code>bun run build</code> for production.
		</p>
	</div>
</section>

<section>
	<h2>Keyboard Input</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		<code>kbd</code> is drawn as a key: a 1px border at 25% of the text colour and a 1px shadow below,
		at the size of its sentence.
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
		<code>samp</code>, a program's output, is the size of its sentence, in the monospace face.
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
		Inline code, keyboard input and sample output together.
	</p>
	<div class="rounded-lg border border-current/10 p-6">
		<p>
			Type <code>npm install @ergoui/ergoui</code> and press <kbd>Enter</kbd>. Then add
			<code>@import '@ergoui/ergoui'</code> to your CSS and run <code>bun run dev</code>; Vite
			prints
			<samp>Local: http://localhost:5173/</samp>. Press <kbd>Ctrl</kbd>+<kbd>C</kbd> to stop it.
		</p>
	</div>
</section>
