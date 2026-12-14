<svelte:head>
	<title>Text Defaults | ErgoUI</title>
</svelte:head>

<header class="docs-page-header">
	<h1 class="docs-page-title">Text Defaults</h1>
	<p class="docs-lede">
		Block spacing, links, lists, description lists, blockquote, and horizontal rule. These styles
		provide consistent content flow and readable text structures.
	</p>
</header>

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
