<script>
	import ScrollRegion from '../../../../ScrollRegion.svelte';
	import { onMount } from 'svelte';

	let containerWidth = $state(0);
	let containerRef = $state(null);

	onMount(() => {
		function update() {
			if (containerRef) {
				containerWidth = containerRef.offsetWidth;
			}
		}
		update();
		window.addEventListener('resize', update);
		return () => window.removeEventListener('resize', update);
	});
</script>

<svelte:head>
	<title>Containers | ErgoUI</title>
</svelte:head>

<header class="docs-page-header">
	<h1 class="docs-page-title">Containers</h1>
	<p class="docs-lede">
		One reading measure, held across every tier. Because the root font-size scales with the tier,
		54rem, 54 x-heights, subtends about the same angle at each of them: 19.6&ndash;21.0° wherever it
		fits, at the distances the calibration gives each device. A phone or a tablet in portrait is
		narrower than that, and there the line is the screen.
	</p>
</header>

<section class="mb-16">
	<h2>ergo-container Utility</h2>
	<p class="mb-8">
		The ergo-container constrains content to 54rem, 54 x-heights: 19.6&ndash;21.0° of visual angle
		wherever it fits, at the distances the calibration gives each device. It is not an "optimal"
		width in any cited sense: no reading study expresses line length in degrees. See the tokens
		page.
	</p>

	<div>
		<div
			bind:this={containerRef}
			class="mx-auto ergo-container rounded-lg bg-ergo-surface-sunken p-4"
		>
			<p class="mb-4">
				<strong>Container width:</strong>
				<span class="font-mono">{containerWidth}px</span>
			</p>
			<p class="text-ergo-on-surface-muted">
				This container uses the <code>ergo-container</code> utility. It will expand to fill available
				width on a phone or a tablet in portrait, then cap at 54rem.
			</p>
		</div>
	</div>
</section>

<section class="mb-16">
	<h2>Line Width Comparison</h2>
	<p class="mb-8">
		Visual comparison of different max-widths for readability. Angles are at the calibrated
		distances, where the x-height is 0.380°.
	</p>

	<!-- Every width here sits inside the docs shell, which is itself the line
	     width, so the comparison stops at it. -->
	<div class="space-y-8">
		<div>
			<p class="mb-2 font-medium text-ergo-on-surface-muted">24rem (~9°)</p>
			<div class="max-w-[24rem] rounded-lg bg-ergo-surface-sunken p-6">
				<p>
					Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt
					ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation
					ullamco laboris.
				</p>
			</div>
		</div>
		<div>
			<p class="mb-2 font-medium text-ergo-on-surface-muted">36rem (~14°)</p>
			<div class="max-w-[36rem] rounded-lg bg-current/10 p-6">
				<p>
					Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt
					ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation
					ullamco laboris.
				</p>
			</div>
		</div>
		<div>
			<p class="mb-2 font-medium text-ergo-on-surface-muted">54rem (ergo-line-width, ~20°)</p>
			<div class="max-w-(--ergo-line-width) rounded-lg bg-current/20 p-6">
				<p>
					Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt
					ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation
					ullamco laboris.
				</p>
			</div>
		</div>
	</div>
</section>

<section>
	<h2>Container Variables</h2>
	<ScrollRegion label="Container Variables">
		<table class="w-full">
			<thead>
				<tr class="border-b">
					<th class="py-4 text-left">Variable</th>
					<th class="py-4 text-left">Value</th>
					<th class="py-4 text-left">Use Case</th>
				</tr>
			</thead>
			<tbody>
				<tr class="border-b">
					<td class="py-4 font-mono">--ergo-line-width</td>
					<td class="py-4 font-mono">54rem</td>
					<td class="py-4">Reading width, ~20° where it fits</td>
				</tr>
				<tr class="border-b">
					<td class="py-4 font-mono">--ergo-container-tablet</td>
					<td class="py-4 font-mono">54rem</td>
					<td class="py-4">Tablet container max</td>
				</tr>
				<tr class="border-b">
					<td class="py-4 font-mono">--ergo-container-laptop</td>
					<td class="py-4 font-mono">54rem</td>
					<td class="py-4">Laptop container max</td>
				</tr>
				<tr class="border-b">
					<td class="py-4 font-mono">--ergo-container-desktop</td>
					<td class="py-4 font-mono">62rem</td>
					<td class="py-4">Desktop container max</td>
				</tr>
				<tr>
					<td class="py-4 font-mono">--ergo-container-desktop-4k</td>
					<td class="py-4 font-mono">62rem</td>
					<td class="py-4">4K container max</td>
				</tr>
			</tbody>
		</table>
	</ScrollRegion>
</section>
