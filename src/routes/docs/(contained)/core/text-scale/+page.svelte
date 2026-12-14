<script>
	const fonts = [
		{ name: 'B612', class: 'ergo-font-B612' },
		{ name: 'B612 Mono', class: 'ergo-font-B612_Mono' },
		{ name: 'Signika', class: 'ergo-font-Signika' },
		{ name: 'Roboto', class: 'ergo-font-Roboto' },
		{ name: 'Inter', class: 'ergo-font-Inter' },
		{ name: 'EB Garamond', class: 'ergo-font-EB_Garamond' }
	];
</script>

<svelte:head>
	<title>Text scale | ErgoUI</title>
	<link
		href="https://fonts.googleapis.com/css2?family=EB+Garamond:wght@400;500;600;700&family=Inter:wght@400;500;600;700&family=Roboto:wght@400;500;600;700&display=swap"
		rel="stylesheet"
	/>
</svelte:head>

<header class="docs-page-header">
	<h1 class="docs-page-title">Text scale</h1>
	<p class="docs-lede">
		Every text size is a step of the type scale, the same in any face, and every line of text is
		whole body lines.
	</p>
</header>

<hr />

<section>
	<h2 class="mb-0">Headings</h2>
	<p>Each level a step of the scale, with its default margins.</p>
	<h1 role="none">Heading level 1</h1>
	<h2 role="none">Heading level 2</h2>
	<h3 role="none">Heading level 3</h3>
	<h4 role="none">Heading level 4</h4>
	<h5 role="none">Heading level 5</h5>
	<!-- The specimens end on a mid-line; a line and a half below puts the next section
	     back on a line. -->
	<h6 role="none" class="mb-18">Heading level 6</h6>
</section>

<section>
	<h2 class="mb-0">Faces</h2>
	<p>The same step in six faces: each is drawn at the same x-height.</p>
	<!-- Each face trimmed on its own, so mixed faces do not stretch the line. -->
	<div class="flex flex-wrap items-end gap-x-6 gap-y-12">
		{#each fonts as font (font.name)}<span class="{font.class} ergo-trim-box">xHp</span>{/each}
	</div>
	<p>{fonts.map((font) => font.name).join(', ')}</p>
</section>

<section>
	<h2 class="mb-0">Line spacing</h2>
	<p>
		Single spacing, the default. Each line sits one body line below the last, so every baseline
		lands on a ruler line, however the column wraps the text.
	</p>
	<p class="leading-24">
		Double, with <code>leading-24</code>. Each line sits two body lines below the last, leaving an
		empty ruler line between every pair of lines.
	</p>
	<p class="leading-18">
		One and a half, with <code>leading-18</code>. Each line sits a line and a half below the last,
		so the baselines fall on the ruler lines and the dotted mid-lines in turn.
	</p>
</section>
