<script>
	import DocsHead from '../../../DocsHead.svelte';
</script>

<DocsHead
	title="Headings"
	description="h1–h6, each a step of the type scale, with whole-line leading and half a line below. Each level is its own unit, @ergoui/ergoui/more/h1 to more/h6."
/>

<header class="docs-page-header">
	<h1 class="docs-page-title">Headings</h1>
	<p class="docs-lede">
		h1&ndash;h6, each a step of the type scale, with whole-line leading and half a line below. Each
		level is its own unit, <code>@ergoui/ergoui/more/h1</code> to <code>more/h6</code>.
	</p>
</header>

<hr />

<section>
	<h2>Heading Hierarchy</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		Each size is a ratio to body text, so a heading lands on its step in any face and follows the
		text around it. h1&ndash;h3 are bold and h4&ndash;h6 semibold. h6 is as large as h5 and set
		apart by italics: a smaller h6 would drop below the paragraph it heads.
	</p>
	<div class="rounded-lg border border-current/10 p-6">
		<h1 role="none">Heading Level 1 &mdash; 3xl, 24u, bold</h1>
		<h2 role="none">Heading Level 2 &mdash; 2xl, 20u, bold</h2>
		<h3 role="none">Heading Level 3 &mdash; xl, 16u, bold</h3>
		<h4 role="none">Heading Level 4 &mdash; lg, 14u, semibold</h4>
		<h5 role="none">Heading Level 5 &mdash; base, 12u, semibold</h5>
		<h6 role="none">Heading Level 6 &mdash; base, 12u, semibold italic</h6>
	</div>
</section>

<section>
	<h2>Heading with Content</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		A heading has no margin above and half a line below, so it sits nearer the text it introduces
		than the block before it, with no exception for a first child.
	</p>
	<div class="rounded-lg border border-current/10 p-6">
		<h1 role="none">Article Title</h1>
		<p>This paragraph follows an h1, half a line below it.</p>
		<h2 role="none">Section Heading</h2>
		<p>
			The paragraph above keeps its one line of margin, so this h2 sits nearer the text it
			introduces than the text before it.
		</p>
		<h3 role="none">Subsection Heading</h3>
		<p>The hierarchy continues with h3, one step down the scale.</p>
		<h4 role="none">Detail Heading</h4>
		<p>h4 is semibold, a step lighter than the headings above it.</p>
	</div>
</section>

<section>
	<h2>Line Height</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		Leading is whole body lines, in rem: two for h1 and h2, one for h3–h6, not a multiple of the
		font size. So a wrapped heading's baselines stay on the lines, in any face and at every tier.
	</p>
	<div class="rounded-lg border border-current/10 p-6">
		<h1 role="none">A Longer Heading That May Wrap to Multiple Lines on Smaller Viewports</h1>
		<h2 role="none">Another Heading Long Enough to Wrap, Two Body Lines to Each of Its Lines</h2>
	</div>
</section>
