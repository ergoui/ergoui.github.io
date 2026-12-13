<svelte:head>
	<title>Heading Defaults | ErgoUI</title>
</svelte:head>

<header class="docs-page-header">
	<h1 class="docs-page-title">Heading Defaults</h1>
	<p class="docs-lede">
		Size-based hierarchy for h1&ndash;h6 with consistent vertical rhythm. Headings use margin-top
		for spacing between sections and margin-bottom for proximity to content.
	</p>
</header>

<section>
	<h2>Heading Hierarchy</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		All six heading levels with their step of the type scale and their weight. Each size is a ratio
		to body text, so a heading lands on its step in any face. h1&ndash;h3 use font-weight 700,
		h4&ndash;h6 use 600, and h6 is italic.
	</p>
	<div class="rounded-lg border border-current/10 p-6">
		<h1 role="none">Heading Level 1 &mdash; 3xl, twice body, bold</h1>
		<h2 role="none">Heading Level 2 &mdash; 2xl, 10/6 of body, bold</h2>
		<h3 role="none">Heading Level 3 &mdash; xl, 8/6 of body, bold</h3>
		<h4 role="none">Heading Level 4 &mdash; lg, 7/6 of body, semibold</h4>
		<h5 role="none">Heading Level 5 &mdash; base, body size, semibold</h5>
		<h6 role="none">Heading Level 6 &mdash; base, body size, semibold italic</h6>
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
		<p>
			h4 uses slightly lighter weight (600 instead of 700) to further differentiate it from
			higher-level headings.
		</p>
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
		<h2 role="none">
			Another Multi-Line Heading Example Demonstrating the Compact Line Height for Visual Cohesion
		</h2>
	</div>
</section>
