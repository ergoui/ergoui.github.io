<script>
	import DocsHead from '../../../DocsHead.svelte';
	import ScrollRegion from '../../../ScrollRegion.svelte';

	// The steps core/text-scale.css declares, in units of 1/12 rem. Each class is
	// written out, so Tailwind finds it.
	const steps = [
		{ name: 'xs', u: 8, cls: 'ergo-text-xs' },
		{ name: 'sm', u: 10, cls: 'ergo-text-sm' },
		{ name: 'base', u: 12, cls: 'ergo-text-base' },
		{ name: 'lg', u: 14, cls: 'ergo-text-lg' },
		{ name: 'xl', u: 16, cls: 'ergo-text-xl' },
		{ name: '2xl', u: 20, cls: 'ergo-text-2xl' },
		{ name: '3xl', u: 24, cls: 'ergo-text-3xl' },
		{ name: '4xl', u: 28, cls: 'ergo-text-4xl' },
		{ name: '5xl', u: 32, cls: 'ergo-text-5xl' }
	];
	// A rem subtends 0.380° at each tier's distance, the middle of core/responsive-rem's band.
	const angle = (u) => ((u / 12) * 0.38).toFixed(2);

	const fonts = [
		{ name: 'B612', class: 'ergo-font-B612' },
		{ name: 'B612 Mono', class: 'ergo-font-B612_Mono' },
		{ name: 'Signika', class: 'ergo-font-Signika' },
		{ name: 'Roboto', class: 'ergo-font-Roboto' },
		{ name: 'Inter', class: 'ergo-font-Inter' },
		{ name: 'EB Garamond', class: 'ergo-font-EB_Garamond' }
	];
</script>

<DocsHead
	title="Text scale"
	description="Every text size is a step of the scale, named for its x-height, so a step is the same size in any face."
/>

<svelte:head>
	<link
		href="https://fonts.googleapis.com/css2?family=EB+Garamond:wght@400;500;600;700&family=Inter:wght@400;500;600;700&family=Roboto:wght@400;500;600;700&display=swap"
		rel="stylesheet"
	/>
</svelte:head>

<header class="docs-page-header">
	<h1 class="docs-page-title">Text scale</h1>
	<p class="docs-lede">
		Every text size is a step of the scale, named for its x-height, so a step is the same size in
		any face.
	</p>
</header>

<hr />

<section>
	<h2>Steps</h2>
	<p>
		Each step names the x-height of its text: <code>base</code> is 12u, one rem. Up to 16u a step is
		2u bigger, above it 4u, so every doubling holds four steps. Each sets its own leading, three of
		its x-heights. The angles are at 0.380&deg; a rem; <code>xs</code> and <code>sm</code> are under the
		HFES draft's minimum and comfort figures, for labels and secondary text, not reading.
	</p>
	<p>
		A step sets a font-size of twice its x-height and <code>font-size-adjust: 0.5</code>, which
		inherits: a 14px font-size set by hand below it is a 7px x-height, on no step. Use a step, or
		<code>1em</code> for the size of the context.
	</p>
	<ScrollRegion label="Type scale steps">
		<table class="whitespace-nowrap">
			<thead>
				<tr>
					<th scope="col">Class</th>
					<th scope="col">x-height</th>
					<th scope="col">Angle</th>
					<th scope="col">Specimen</th>
				</tr>
			</thead>
			<tbody>
				{#each steps as step (step.name)}
					<tr>
						<td><code>{step.cls}</code></td>
						<td>{step.u}u</td>
						<td>{angle(step.u)}°</td>
						<td><span class={step.cls}>xHp</span></td>
					</tr>
				{/each}
			</tbody>
		</table>
	</ScrollRegion>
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
