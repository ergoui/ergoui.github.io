<svelte:head>
	<title>Grouping | ErgoUI</title>
</svelte:head>

<header class="docs-page-header">
	<h1 class="docs-page-title">Grouping</h1>
	<p class="docs-lede">
		Paragraphs, lists, quotations, figures, preformatted text and the rule: the blocks text is
		grouped in, each with a margin of whole lines.
	</p>
</header>

<hr />

<section>
	<h2>Paragraphs</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		Paragraphs have a 2rem bottom margin (<code>--ergo-space-8</code>), on the grid, whatever the
		text size.
	</p>
	<div class="rounded-lg border border-current/10 p-6">
		<p>
			This is the first paragraph. Good typography makes reading effortless. When text is properly
			sized, spaced, and styled, readers can focus on content rather than struggling with the
			medium.
		</p>
		<p>
			This is the second paragraph. The bottom margin between paragraphs creates a clear visual
			separation without being too wide. The spacing should feel natural and rhythmic.
		</p>
		<p>
			This is the third paragraph. Notice the consistent spacing between each paragraph block,
			providing a predictable reading experience.
		</p>
	</div>
</section>

<section>
	<h2>Unordered Lists</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		Unordered lists use disc markers with 2rem of padding on the start side. Nested lists change
		marker style: disc, circle, then square.
	</p>
	<div class="rounded-lg border border-current/10 p-6">
		<ul>
			<li>First item with disc marker</li>
			<li>
				Second item with nested list
				<ul>
					<li>Nested item with circle marker</li>
					<li>
						Another nested item
						<ul>
							<li>Deeply nested item with square marker</li>
							<li>Another deeply nested item</li>
						</ul>
					</li>
				</ul>
			</li>
			<li>Third item back at top level</li>
			<li>Fourth item</li>
		</ul>
	</div>
</section>

<section>
	<h2>Ordered Lists</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		Ordered lists use decimal markers with 3rem of padding on the start side. Nested ordered lists
		maintain numbering.
	</p>
	<div class="rounded-lg border border-current/10 p-6">
		<ol>
			<li>First step in the process</li>
			<li>
				Second step with sub-steps
				<ol>
					<li>Sub-step A</li>
					<li>Sub-step B</li>
					<li>Sub-step C</li>
				</ol>
			</li>
			<li>Third step continues the sequence</li>
			<li>Fourth step completes the process</li>
		</ol>
	</div>
</section>

<section>
	<h2>Mixed Nested Lists</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		Ordered and unordered lists can be nested within each other. Nested lists have reduced top and
		bottom margins (0.5rem).
	</p>
	<div class="rounded-lg border border-current/10 p-6">
		<ol>
			<li>
				Choose a framework
				<ul>
					<li>Svelte</li>
					<li>React</li>
					<li>Vue</li>
				</ul>
			</li>
			<li>
				Set up the project
				<ul>
					<li>Install dependencies</li>
					<li>Configure tooling</li>
				</ul>
			</li>
			<li>Start building</li>
		</ol>
	</div>
</section>

<section>
	<h2>Description Lists</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		Description lists pair bold terms (dt) with indented descriptions (dd). Terms have 1.5rem top
		margin for grouping; the first term has no top margin.
	</p>
	<div class="rounded-lg border border-current/10 p-6">
		<dl>
			<dt>Perceptual Ergonomics</dt>
			<dd>Visual hierarchy, contrast, and legibility for effortless reading.</dd>
			<dt>Motoric Ergonomics</dt>
			<dd>Touch targets, keyboard navigation, and focus management for physical comfort.</dd>
			<dt>Cognitive Ergonomics</dt>
			<dd>Predictability and reduced cognitive load for mental ease.</dd>
			<dt>Semantic Ergonomics</dt>
			<dd>ARIA roles, screen reader support, and meaningful markup for accessibility.</dd>
		</dl>
	</div>
</section>

<section>
	<h2>Blockquote</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		Blockquotes have a 0.5rem border with 2rem of padding on the start side, and reduced opacity
		(0.85), to separate quoted content from body text.
	</p>
	<div class="rounded-lg border border-current/10 p-6">
		<blockquote>
			<p>The details are not the details. They make the design.</p>
		</blockquote>
		<p>&mdash; Charles Eames</p>

		<blockquote>
			<p>
				Good design is obvious. Great design is transparent. When interfaces are truly ergonomic,
				users don't notice the design at all &mdash; they simply accomplish their goals.
			</p>
		</blockquote>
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
	<h2>Code Blocks</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		Pre-formatted code blocks have a 7% background, 1rem padding, 0.75rem border-radius, horizontal
		scrolling for overflow, 1em font size, and 3rem leading.
	</p>
	<div class="rounded-lg border border-current/10 p-6">
		<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
		<pre tabindex="0" role="region" aria-label="Heading defaults code example"><code
				>{'@layer base {\n  h1 { font-size: calc(24 / 12 * 1em); font-weight: 700; } /* 3xl */\n  h2 { font-size: calc(20 / 12 * 1em); font-weight: 700; } /* 2xl */\n  h3 { font-size: calc(16 / 12 * 1em); font-weight: 700; } /* xl */\n  h4 { font-size: calc(14 / 12 * 1em); font-weight: 600; } /* lg */\n  h5 { font-size: calc(12 / 12 * 1em); font-weight: 600; } /* base */\n  h6 { font-size: calc(12 / 12 * 1em); font-weight: 600; font-style: italic; }\n}'}</code
			></pre>

		<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
		<pre tabindex="0" role="region" aria-label="Design tokens code example"><code
				>{'// ErgoUI design tokens\n:root {\n  --ergo-ring-width: 2px;\n  --ergo-ring-offset: 2px;\n  --ergo-ring-color: currentColor;\n  --ergo-ring-offset-color: Canvas;\n  --ergo-touch-min: 3.5rem;\n}'}</code
			></pre>
	</div>
</section>

<section>
	<h2>Long Code Lines</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		Code blocks use overflow-x: auto so long lines scroll horizontally instead of breaking the
		layout.
	</p>
	<div class="rounded-lg border border-current/10 p-6">
		<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
		<pre tabindex="0" role="region" aria-label="Long code line example"><code
				>{'a { color: var(--ergo-link-color, inherit); text-decoration: underline; text-underline-offset: 0.15em; text-decoration-thickness: max(1px, 0.0625em); }'}</code
			></pre>
	</div>
	<p class="mt-8 text-ergo-on-surface-muted">
		This block carries <code>tabindex="0"</code>, <code>role="region"</code> and an
		<code>aria-label</code>. A scrollable region that cannot take focus cannot be scrolled by
		keyboard, so its overflowing content is unreachable without a pointer (WCAG 2.1.1). Chrome and
		Firefox now focus overflowing containers automatically; Safari does not, and CSS cannot add
		<code>tabindex</code> — so the library documents this rather than fixing it. See
		<code>more/grouping/pre.css</code>.
	</p>
</section>

<section>
	<h2>Horizontal Rule</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		Horizontal rules are a 1px top border in the divider colour (<code>
			--ergo-border-subtle-color
		</code>): 3rem above, half a rem of padding (less the 1px) and 2.5rem below, so the break is
		6rem tall, on the grid.
	</p>
	<div class="rounded-lg border border-current/10 p-6">
		<p>Content above the horizontal rule. This section discusses one topic.</p>
		<hr />
		<p>Content below the horizontal rule. A new topic begins here.</p>
		<hr />
		<p>Another section separated by a horizontal rule.</p>
	</div>
</section>
