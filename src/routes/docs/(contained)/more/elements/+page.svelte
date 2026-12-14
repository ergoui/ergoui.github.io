<script>
	import ScrollRegion from '../../../ScrollRegion.svelte';
</script>

<svelte:head>
	<title>Element Defaults | ErgoUI</title>
</svelte:head>

<header class="docs-page-header">
	<h1 class="docs-page-title">Element Defaults</h1>
	<p>
		All elements below use <strong>zero utility classes</strong> for styling. They rely entirely on
		ErgoUI's <code>defaults.css</code> base layer.
	</p>
</header>

<section>
	<h2>Headings</h2>
	<h1 role="none">Heading Level 1</h1>
	<h2 role="none">Heading Level 2</h2>
	<h3 role="none">Heading Level 3</h3>
	<h4 role="none">Heading Level 4</h4>
	<h5 role="none">Heading Level 5</h5>
	<h6 role="none">Heading Level 6</h6>
</section>

<hr />

<section>
	<h2>Paragraph & Inline Text</h2>
	<p>
		This is a standard paragraph. Good typography makes reading effortless. When text is properly
		sized, spaced, and styled, readers can focus on content rather than struggling with the medium.
	</p>
	<p>
		Text can contain <strong>strong emphasis</strong>, <em>regular emphasis</em>,
		<b>bold text</b>, <i>italic text</i>, <small>small text</small>,
		<mark>highlighted text</mark>, and <a href="#links">hyperlinks</a>.
	</p>
	<p>
		Technical content uses <code>inline code</code>, <kbd>Ctrl</kbd>+<kbd>S</kbd> keyboard
		shortcuts, and <samp>sample output</samp>. Abbreviations like
		<abbr title="HyperText Markup Language">HTML</abbr>
		show a dotted underline. Chemical formulas use H<sub>2</sub>O and math uses x<sup>2</sup>.
	</p>
</section>

<hr />

<section>
	<h2 id="links">Links</h2>
	<p>
		Links are <a href="#links">underlined by default</a> to ensure they're identifiable without
		relying solely on color (WCAG 1.4.1). The underline
		<a href="#links">thickens on hover</a> for additional feedback.
	</p>
</section>

<hr />

<section>
	<h2>Unordered List</h2>
	<ul>
		<li>First item in the list</li>
		<li>
			Second item with more detail
			<ul>
				<li>Nested item (circle marker)</li>
				<li>
					Another nested item
					<ul>
						<li>Deeply nested (square marker)</li>
					</ul>
				</li>
			</ul>
		</li>
		<li>Third item</li>
	</ul>

	<h2>Ordered List</h2>
	<ol>
		<li>First step</li>
		<li>
			Second step
			<ol>
				<li>Sub-step A</li>
				<li>Sub-step B</li>
			</ol>
		</li>
		<li>Third step</li>
	</ol>

	<h2>Description List</h2>
	<dl>
		<dt>Perceptual Ergonomics</dt>
		<dd>Visual hierarchy, contrast, and legibility for effortless reading.</dd>
		<dt>Motoric Ergonomics</dt>
		<dd>Touch targets, keyboard navigation, and focus management for physical comfort.</dd>
		<dt>Cognitive Ergonomics</dt>
		<dd>Predictability and reduced cognitive load for mental ease.</dd>
	</dl>
</section>

<hr />

<section>
	<h2>Blockquote</h2>
	<blockquote>
		<p>The details are not the details. They make the design.</p>
	</blockquote>
	<p>— Charles Eames</p>
</section>

<hr />

<section>
	<h2>Code Blocks</h2>
	<p>Inline: use <code>@import '@ergoui/ergoui'</code> in your CSS.</p>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<pre tabindex="0"><code
			>{'@layer base {\n  h1 { font-size: calc(24 / 12 * 1em); font-weight: 700; } /* 3xl */\n  h2 { font-size: calc(20 / 12 * 1em); font-weight: 700; } /* 2xl */\n  h3 { font-size: calc(16 / 12 * 1em); font-weight: 700; } /* xl */\n}'}</code
		></pre>

	<h3>Keyboard Input</h3>
	<p>Press <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>P</kbd> to open the command palette.</p>
</section>

<hr />

<section>
	<h2>Table</h2>
	<ScrollRegion label="ErgoUI type scale based on Critical Print Size">
		<table>
			<caption>ErgoUI type scale, in x-height units of 1/12 rem</caption>
			<thead>
				<tr>
					<th>Name</th>
					<th>Units</th>
					<th>x-height</th>
					<th>Notes</th>
				</tr>
			</thead>
			<tbody>
				<tr>
					<td>xs</td>
					<td>8u</td>
					<td>8/12 rem</td>
					<td>Labels — under the draft’s 16′ minimum</td>
				</tr>
				<tr>
					<td>sm</td>
					<td>10u</td>
					<td>10/12 rem</td>
					<td>Secondary text — under 22′</td>
				</tr>
				<tr>
					<td>base</td>
					<td>12u</td>
					<td>1rem</td>
					<td>Body text — the calibrated x-height</td>
				</tr>
				<tr>
					<td>lg</td>
					<td>14u</td>
					<td>14/12 rem</td>
					<td>h4</td>
				</tr>
				<tr>
					<td>xl</td>
					<td>16u</td>
					<td>16/12 rem</td>
					<td>h3</td>
				</tr>
				<tr>
					<td>2xl</td>
					<td>20u</td>
					<td>20/12 rem</td>
					<td>h2</td>
				</tr>
			</tbody>
		</table>
	</ScrollRegion>
</section>

<hr />

<section>
	<h2>Figure</h2>
	<figure>
		<div
			role="img"
			aria-label="Placeholder image demonstrating figure defaults"
			class="flex h-96 w-full items-center justify-center rounded-lg bg-ergo-surface-sunken text-ergo-on-surface-muted"
		>
			Image placeholder
		</div>
		<figcaption>Figure 1: A placeholder demonstrating figure/figcaption defaults.</figcaption>
	</figure>
</section>

<hr />

<section>
	<h2>Details & Summary</h2>
	<details>
		<summary>What is Critical Print Size?</summary>
		<p>
			Critical Print Size (CPS) is the smallest print size at which reading speed reaches its
			maximum. Below CPS, reading speed decreases as text gets smaller. ErgoUI's base text size
			targets CPS for optimal readability.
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
</section>

<hr />

<section>
	<h2>Dialog</h2>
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
		<p>This is a native dialog with ErgoUI default styling.</p>
		<form method="dialog">
			<button class="rounded-lg bg-eigengrau-800 px-8 py-4 text-white">Close</button>
		</form>
	</dialog>
</section>

<hr />

<section>
	<h2>Fieldset & Legend</h2>
	<fieldset>
		<legend>Contact Information</legend>
		<p>Form fields would go here. The fieldset provides visual grouping.</p>
	</fieldset>
</section>

<hr />

<section>
	<h2>Address</h2>
	<address>
		123 Ergonomic Way<br />
		San Francisco, CA 94102<br />
		United States
	</address>
</section>

<hr />

<section>
	<h2>Horizontal Rule</h2>
	<p>Content above the rule.</p>
	<hr />
	<p>Content below the rule. The rule provides a subtle thematic break.</p>
</section>
