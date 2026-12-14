<script>
	import DocsHead from '../../../../DocsHead.svelte';
	import ScrollRegion from '../../../../ScrollRegion.svelte';
	import { resolve } from '$app/paths';
	import { hex as contrastHex } from 'wcag-contrast';
	import { contrastOf } from '../../../../measured-color.js';

	const rawStops = [
		{ stop: '50', hex: '#fde725' },
		{ stop: '100', hex: '#dae319' },
		{ stop: '200', hex: '#90d743' },
		{ stop: '300', hex: '#4ec36b' },
		{ stop: '400', hex: '#25ab82' },
		{ stop: '500', hex: '#21918c' },
		{ stop: '600', hex: '#2b758e' },
		{ stop: '700', hex: '#375a8c' },
		{ stop: '800', hex: '#443983' },
		{ stop: '900', hex: '#481668' },
		{ stop: '950', hex: '#440154' }
	];

	/** OKLCH lightness and hue of an sRGB hex (Ottosson's OKLab matrices). */
	function oklch(hex) {
		const [r, g, b] = [1, 3, 5].map((i) => {
			const c = parseInt(hex.slice(i, i + 2), 16) / 255;
			return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
		});
		const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
		const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
		const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
		const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
		const bAxis = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
		return {
			lightness: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
			hue: ((Math.atan2(bAxis, a) * 180) / Math.PI + 360) % 360
		};
	}

	/*
	 * Labels are the neutral ink or paper, whichever separates further from the
	 * swatch, not viridis's own extremes: each stop is a different hue, so a
	 * viridis label is a second data value painted on the first.
	 * eigengrau-950 and white clear 4.5:1 on every stop.
	 */
	const INK = { hex: '#16161d', cls: 'text-eigengrau-950' }; // eigengrau-950
	const PAPER = { hex: '#ffffff', cls: 'text-white' };

	const viridisStops = rawStops.map((s) => ({
		...s,
		...oklch(s.hex),
		label: contrastHex(s.hex, INK.hex) >= contrastHex(s.hex, PAPER.hex) ? INK : PAPER
	}));

	const hueSpan = Math.round(viridisStops.at(-1).hue - viridisStops[0].hue);

	const SURFACES = [
		{ key: 'light-page', theme: 'light', cls: 'bg-ergo-surface', label: 'page' },
		{ key: 'light-raised', theme: 'light', cls: 'bg-ergo-surface-raised', label: 'raised' },
		{ key: 'light-sunken', theme: 'light', cls: 'bg-ergo-surface-sunken', label: 'sunken' },
		{ key: 'dark-page', theme: 'dark', cls: 'bg-ergo-surface', label: 'page' },
		{ key: 'dark-raised', theme: 'dark', cls: 'bg-ergo-surface-raised', label: 'raised' },
		{ key: 'dark-sunken', theme: 'dark', cls: 'bg-ergo-surface-sunken', label: 'sunken' }
	];

	/** WCAG 1.4.11: a graphical object needs 3:1 against what is next to it. */
	const MARK_FLOOR = 3;
	const TEXT_FLOOR = 4.5;

	/** @type {Record<string, Record<string, number>>} */
	let ratios = $state({});

	/** Each stop against each surface token, read off the rendered table. */
	function measure(/** @type {HTMLElement} */ table) {
		const out = {};
		for (const cell of table.querySelectorAll('[data-surface]')) {
			const mark = getComputedStyle(cell.querySelector('[data-mark]')).backgroundColor;
			out[cell.dataset.stop] ??= {};
			out[cell.dataset.stop][cell.dataset.surface] = contrastOf(
				mark,
				getComputedStyle(cell).backgroundColor
			);
		}
		ratios = out;
	}

	const measured = $derived(Object.keys(ratios).length > 0);
	const stopsAbove = (floor, surfaceKeys) =>
		viridisStops.filter((s) => surfaceKeys.every((key) => ratios[s.stop]?.[key] >= floor));
	const everywhere = $derived(
		stopsAbove(
			MARK_FLOOR,
			SURFACES.map((surface) => surface.key)
		)
	);
	const lightText = $derived(stopsAbove(TEXT_FLOOR, ['light-raised']));
	const darkText = $derived(stopsAbove(TEXT_FLOOR, ['dark-raised']));
</script>

<DocsHead
	title="Viridis Palette"
	description="A perceptually uniform ramp for encoding data — 11 stops from 50 (yellow) to 950 (violet). It is not for text, branding or state."
/>

<header class="docs-page-header">
	<h1 class="docs-page-title">Viridis Palette</h1>
	<p class="docs-lede">
		A perceptually uniform ramp for encoding data — 11 stops from 50 (yellow) to 950 (violet). It is
		not for text, branding or state.
	</p>
</header>

<hr />

<section>
	<h2>Swatch Grid</h2>
	<p class="mb-12 text-ergo-on-surface-muted">
		Lightness rises steadily from 950 to 50, so the order of values survives greyscale printing and
		the common colour-vision deficiencies. That and the even steps between stops are what make it a
		data ramp. Each label is neutral ink or paper, whichever separates further from its swatch.
	</p>

	<div class="grid grid-cols-2 gap-6">
		{#each viridisStops as swatch (swatch.stop)}
			<div
				class="flex min-h-48 flex-col justify-between rounded-2xl p-6 {swatch.label.cls}"
				style="background-color: var(--ergo-viridis-{swatch.stop})"
				data-testid="swatch-{swatch.stop}"
			>
				<span class="font-medium">viridis-{swatch.stop}</span>
				<span class="font-mono">
					{swatch.hex}<br />L {swatch.lightness.toFixed(2)} · h {Math.round(swatch.hue)}°
				</span>
			</div>
		{/each}
	</div>
</section>

<section data-testid="surface-contrast">
	<h2>On the Surfaces</h2>
	<p class="mb-12 text-ergo-on-surface-muted">
		A mark that stands alone on a surface — a line, a point, a bar with no outline — needs 3:1
		against it (WCAG 1.4.11). Each cell is painted with a surface token and measured in your
		browser. Ratios that clear 3:1 are bold; below that, the mark needs an outline or a neighbour to
		be seen.
		{#if measured}
			{#if everywhere.length}
				{everywhere.length === 1 ? 'Only' : ''}
				{everywhere.map((s) => s.stop).join(', ')} clear{everywhere.length === 1 ? 's' : ''} 3:1 on all
				six.
			{:else}
				No stop clears 3:1 on all six.
			{/if}
		{/if}
	</p>

	<ScrollRegion label="On the Surfaces">
		<table class="w-full border-collapse font-mono" {@attach measure}>
			<thead>
				<tr>
					<th scope="col" rowspan="2" class="p-2 text-left">stop</th>
					<th scope="colgroup" colspan="3" class="p-2 font-normal text-ergo-on-surface-muted">
						light
					</th>
					<th scope="colgroup" colspan="3" class="p-2 font-normal text-ergo-on-surface-muted">
						dark
					</th>
				</tr>
				<tr>
					{#each SURFACES as surface (surface.key)}
						<th scope="col" class="p-2 {surface.cls}" data-theme={surface.theme}>
							{surface.label}
						</th>
					{/each}
				</tr>
			</thead>
			<tbody>
				{#each viridisStops as stop (stop.stop)}
					<tr>
						<th scope="row" class="p-2 text-left">{stop.stop}</th>
						{#each SURFACES as surface (surface.key)}
							{@const ratio = ratios[stop.stop]?.[surface.key]}
							<td
								class="p-2 text-center {surface.cls}"
								data-theme={surface.theme}
								data-surface={surface.key}
								data-stop={stop.stop}
							>
								<span class="flex flex-col items-center gap-2">
									<span
										class="block size-6 rounded-full"
										style="background-color: var(--ergo-viridis-{stop.stop})"
										data-mark
									></span>
									{#if ratio === undefined}
										<span>…</span>
									{:else if ratio >= MARK_FLOOR}
										<strong>{ratio.toFixed(2)}</strong>
									{:else}
										<span>{ratio.toFixed(2)}</span>
									{/if}
								</span>
							</td>
						{/each}
					</tr>
				{/each}
			</tbody>
		</table>
	</ScrollRegion>
</section>

<section data-testid="why-data">
	<h2>Why It Is Not a Role Colour</h2>
	<ul class="text-ergo-on-surface-muted">
		<li>
			Hue and lightness move together. Hue travels {hueSpan}° along the ramp, so each lightness
			comes in exactly one hue and no stop has a darker version of itself.
		</li>
		<li>
			A role colour — an accent, danger, a brand — needs one, because text on a light surface needs
			a dark stop and text on a dark surface a light one. The stops that clear 4.5:1 on the raised
			surface are
			{#if measured}
				<span class="whitespace-nowrap" data-testid="light-text-stops">
					{#each lightText as stop (stop.stop)}<span
							class="mx-px inline-block size-6 rounded-full align-middle"
							style="background-color: var(--ergo-viridis-{stop.stop})"
							title="viridis-{stop.stop}"
						></span>{/each}
				</span>
				({lightText.map((s) => s.stop).join(', ')}) in light and
				<span class="whitespace-nowrap" data-testid="dark-text-stops">
					{#each darkText as stop (stop.stop)}<span
							class="mx-px inline-block size-6 rounded-full align-middle"
							style="background-color: var(--ergo-viridis-{stop.stop})"
							title="viridis-{stop.stop}"
						></span>{/each}
				</span>
				({darkText.map((s) => s.stop).join(', ')}) in dark.
			{:else}
				…
			{/if}
			A viridis accent would change colour with the scheme.
		</li>
		<li>Inside a chart, colour that marks state competes with the colour that encodes the data.</li>
		<li>
			Role colours are the <a href={resolve('/docs/extra/colors/semantic')}>semantic tokens</a>,
			which take one hue per role.
		</li>
	</ul>
</section>

<section>
	<h2>Usage</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		Viridis is available as Tailwind colours and CSS custom properties, for fills and strokes that
		encode a value.
	</p>

	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<pre
		class="overflow-x-auto rounded-lg bg-ergo-surface-sunken p-4"
		tabindex="0"
		role="region"
		aria-label="Usage example"><code
			>{`/* A mark that encodes a value */
.fill-viridis-500 { }
.stroke-viridis-700 { }
.bg-viridis-300 { }   /* a heatmap cell */

/* CSS custom properties */
fill: var(--ergo-viridis-600);

/* Never for text, controls, accents or state. */`}</code
		></pre>
</section>
