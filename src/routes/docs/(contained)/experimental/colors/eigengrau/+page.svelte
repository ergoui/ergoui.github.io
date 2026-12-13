<script>
	import ScrollRegion from '../../../../ScrollRegion.svelte';
	import { hex, score } from 'wcag-contrast';

	const eigengrauStops = [
		{ stop: '50', hex: '#fafafb' },
		{ stop: '100', hex: '#f4f4f7' },
		{ stop: '200', hex: '#e6e6ed' },
		{ stop: '300', hex: '#d3d4df' },
		{ stop: '400', hex: '#9e9eb6' },
		{ stop: '500', hex: '#656585' },
		{ stop: '600', hex: '#54546e' },
		{ stop: '700', hex: '#424257' },
		{ stop: '800', hex: '#303040' },
		{ stop: '900', hex: '#1f1f29' },
		{ stop: '950', hex: '#16161d' }
	];

	const lightStops = ['50', '100', '200', '300', '400'];

	/** Every background against every foreground: the ratio and its WCAG score. */
	const matrix = eigengrauStops.map((bg) =>
		eigengrauStops.map((fg) => {
			const ratio = hex(bg.hex, fg.hex);
			return { ratio, score: score(ratio) };
		})
	);
</script>

<svelte:head>
	<title>Eigengrau Colors | ErgoUI</title>
</svelte:head>

<header class="docs-page-header">
	<h1 class="docs-page-title">Eigengrau Palette</h1>
	<p class="docs-lede">
		Near-neutral OKLCH ramp — the library's single neutral, 11 stops from 50 to 950
	</p>
</header>

<section>
	<h2>Swatch Grid</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		All 11 stops rendered with their CSS variable. Dark text on light swatches (50-400), light text
		on dark swatches (500-950).
	</p>
	<p class="mb-12 text-ergo-on-surface-muted">
		Lightness is not evenly spaced. 50 through 300 sit close together — 50 and 100 are 1.8% L apart
		— while 300&ndash;500 carries steps of 16.5% and 18.8%. A neutral ramp is asked for two
		different jobs at its two ends: several barely-separated <em>surfaces</em> at the light end
		(page, card, sunken, hover), and well-separated <em>text and border</em> tones through the
		middle. Even steps serve neither, and leave no near-white stop at all. This is the same
		distribution Tailwind's <code>gray</code> uses, matching at every stop.
	</p>

	<div class="grid grid-cols-2 gap-6">
		{#each eigengrauStops as swatch (swatch.stop)}
			<!-- The border is load-bearing, not decoration: 50 and 100 are near-white and
			     would otherwise have no visible edge against this white card. -->
			<div
				class="flex min-h-48 flex-col justify-between rounded-2xl border border-eigengrau-300 p-6 {lightStops.includes(
					swatch.stop
				)
					? 'text-eigengrau-900'
					: 'text-eigengrau-50'}"
				style="background-color: var(--eigengrau-{swatch.stop})"
				data-testid="swatch-{swatch.stop}"
			>
				<span class="font-medium">eigengrau-{swatch.stop}</span>
				<span class="font-mono">{swatch.hex}</span>
			</div>
		{/each}
	</div>
</section>

<section data-testid="contrast-matrix">
	<h2>WCAG Contrast Matrix</h2>
	<p class="mb-12 text-ergo-on-surface-muted">
		Every background/foreground pairing scored. Each cell uses that pairing — the text is literally
		rendered in the foreground color on the background color. Rows = background, columns =
		foreground.
	</p>

	<ScrollRegion label="WCAG Contrast Matrix">
		<table class="w-full border-collapse font-mono">
			<thead>
				<tr>
					<th
						class="sticky left-0 z-10 border border-current/10 bg-ergo-surface-sunken p-2 text-ergo-on-surface-muted"
					>
						bg \ fg
					</th>
					{#each eigengrauStops as fg (fg.stop)}
						<th
							class="border border-current/10 bg-ergo-surface-sunken p-2 text-ergo-on-surface-muted"
						>
							{fg.stop}
						</th>
					{/each}
				</tr>
			</thead>
			<tbody>
				{#each eigengrauStops as bg, rowIdx (bg.stop)}
					<tr>
						<th
							class="sticky left-0 z-10 border border-current/10 bg-ergo-surface-sunken p-2 text-right text-ergo-on-surface-muted"
						>
							{bg.stop}
						</th>
						{#each eigengrauStops as fg, colIdx (fg.stop)}
							{@const cell = matrix[rowIdx][colIdx]}
							{@const isDiagonal = rowIdx === colIdx}
							<td
								class="border border-eigengrau-200 p-2 text-center"
								style="background-color: {bg.hex}; color: {fg.hex}"
								data-testid="cell-{bg.stop}-{fg.stop}"
							>
								{#if isDiagonal}
									<span class="opacity-50">—</span>
								{:else}
									<span title={cell.score || 'Fail'}>{cell.ratio.toFixed(1)}</span>
									{#if cell.score}
										<br /><span>{cell.score}</span>
									{/if}
								{/if}
							</td>
						{/each}
					</tr>
				{/each}
			</tbody>
		</table>
	</ScrollRegion>
</section>

<section>
	<h2>Semantic Tokens</h2>
	<p class="mb-12 text-ergo-on-surface-muted">
		Color tokens with semantic meaning, defined alongside the eigengrau palette.
	</p>

	<div class="space-y-8">
		<div class="rounded-lg border border-current/10 p-4">
			<code class="mb-4 block text-ergo-on-surface-muted">--ergo-link-color</code>
			<p>
				<a href="#link-demo" style="color: var(--ergo-link-color, inherit)">
					This link uses the semantic link color token
				</a>
			</p>
			<p class="mt-2 text-ergo-on-surface-muted">
				Default: <code class="rounded-lg bg-ergo-surface-sunken px-2">inherit</code> (matches surrounding
				text)
			</p>
		</div>

		<div class="rounded-lg border border-current/10 p-4">
			<code class="mb-4 block text-ergo-on-surface-muted">--ergo-backdrop-color</code>
			<!--
				Two bases, since a translucent token over one shows little. The label
				is outside: white text on the backdrop over a white card measured below
				4.5:1. The overlay is inside the grid, not a sibling pulled up with a
				negative margin: grid items paint after the backgrounds of in-flow
				blocks, so the bases would cover it.
			-->
			<div
				class="relative mt-4 grid h-40 grid-cols-2 overflow-hidden rounded-lg"
				data-testid="backdrop-specimen"
			>
				<!-- Absolute, not tokens: the point is one light and one dark base in either scheme. -->
				<div class="bg-white"></div>
				<div class="bg-eigengrau-900"></div>
				<div
					class="absolute inset-0"
					style="background-color: var(--ergo-backdrop-color, rgb(0 0 0 / 0.5))"
				></div>
			</div>
			<p class="mt-4 text-ergo-on-surface-muted">
				The backdrop over a light base (left) and a dark one (right). Being translucent, what it
				produces depends on what is behind it.
			</p>
			<p class="mt-2 text-ergo-on-surface-muted">
				Default: <code class="rounded-lg bg-ergo-surface-sunken px-2">rgb(0 0 0 / 0.5)</code>
			</p>
		</div>
	</div>
</section>

<section>
	<h2>Usage</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		Eigengrau colors are available as Tailwind utilities and CSS custom properties.
	</p>

	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<pre
		class="overflow-x-auto rounded-lg bg-ergo-surface-sunken p-4"
		tabindex="0"
		role="region"
		aria-label="Usage example"><code
			>{`/* Tailwind utilities */
.bg-eigengrau-100 { }
.text-eigengrau-900 { }
.border-eigengrau-200 { }

/* CSS custom properties */
color: var(--eigengrau-700);
background: var(--eigengrau-50);`}</code
		></pre>
</section>
