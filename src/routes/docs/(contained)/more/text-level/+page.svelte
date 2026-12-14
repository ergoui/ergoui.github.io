<svelte:head>
	<title>Inline &amp; Misc Defaults | ErgoUI</title>
</svelte:head>

<header class="docs-page-header">
	<h1 class="docs-page-title">Inline &amp; Misc Defaults</h1>
	<p class="docs-lede">
		Inline semantics, figure, details/summary, dialog, and address. Styles reinforce the semantic
		meaning of each element.
	</p>
</header>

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
	<h2>Figure &amp; Figcaption</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		Figures use flexbox column layout with centered alignment. Figcaptions are the size of the text
		around them, set apart by reduced opacity (0.7).
	</p>
	<div class="rounded-lg border border-current/10 p-6">
		<figure>
			<div
				role="img"
				aria-label="Placeholder image demonstrating figure defaults"
				class="flex h-96 w-full items-center justify-center rounded-lg bg-current/10 text-ergo-on-surface-muted"
			>
				Image placeholder
			</div>
			<figcaption>
				Figure 1: A placeholder demonstrating the figure and figcaption defaults.
			</figcaption>
		</figure>

		<figure>
			<div
				role="img"
				aria-label="Smaller placeholder image demonstrating figure centering"
				class="flex h-32 w-64 max-w-full items-center justify-center rounded-lg bg-current/10 text-ergo-on-surface-muted"
			>
				Smaller image
			</div>
			<figcaption>Figure 2: Figures center their content and captions.</figcaption>
		</figure>
	</div>
</section>

<section>
	<h2>Details &amp; Summary</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		Summary elements have font-weight 600, pointer cursor, and min-height matching the touch target
		minimum. When open, summary gets a 1rem bottom margin.
	</p>
	<div class="rounded-lg border border-current/10 p-6">
		<details>
			<summary>What is Critical Print Size?</summary>
			<p>
				Critical Print Size (CPS) is the smallest print size at which reading speed reaches its
				maximum. Below CPS, reading speed decreases as text gets smaller. Every step of ErgoUI's
				type scale clears it, and the base step is about twice it: a reserve for readers whose CPS
				is larger.
			</p>
		</details>
		<details>
			<summary>Why x-height anchoring?</summary>
			<p>
				Different fonts at the same font-size can appear very different in size because their
				x-heights differ. By anchoring to x-height, we ensure consistent apparent size regardless of
				font choice.
			</p>
		</details>
		<details open>
			<summary>This one starts open</summary>
			<p>
				Details elements can start in the open state. Notice the 1rem margin below the summary when
				open, creating space for the content.
			</p>
		</details>
	</div>
</section>

<section>
	<h2>Dialog</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		Dialogs are the raised surface, with a 1px transparent border (the edge forced colours draws),
		1rem border-radius, 1.5rem padding, a heavy box-shadow, and max-width of min(90dvw,
		var(--ergo-line-width)). The backdrop uses the theme backdrop color.
	</p>
	<div class="rounded-lg border border-current/10 p-6">
		<p>
			Click the button to open a native <code>&lt;dialog&gt;</code> element.
		</p>
		<button
			class="rounded-lg bg-eigengrau-800 px-8 py-4 text-white"
			onclick={() => document.getElementById('demo-dialog')?.showModal()}
		>
			Open Dialog
		</button>
		<dialog id="demo-dialog">
			<h3>Dialog Title</h3>
			<p>
				This is a native dialog with ErgoUI default styling. It centers on the viewport with a
				backdrop overlay.
			</p>
			<p>The constrained max-width focuses attention on the dialog content.</p>
			<form method="dialog">
				<button class="rounded-lg bg-eigengrau-800 px-8 py-4 text-white">Close</button>
			</form>
		</dialog>
	</div>
</section>

<section>
	<h2>Address</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		The address element uses font-style: normal instead of the browser default italic, improving
		readability for contact information.
	</p>
	<div class="rounded-lg border border-current/10 p-6">
		<address>
			123 Ergonomic Way<br />
			San Francisco, CA 94102<br />
			United States
		</address>

		<address>
			Contact: support@ergoui.dev<br />
			Phone: (555) 123-4567
		</address>
	</div>
</section>
