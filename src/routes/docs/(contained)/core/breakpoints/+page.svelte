<script>
	import DocsHead from '../../../DocsHead.svelte';
	import { resolve } from '$app/paths';
	import ScrollRegion from '../../../ScrollRegion.svelte';
	import { onMount } from 'svelte';

	let windowWidth = $state(0);
	let windowHeight = $state(0);
	let rootFontSize = $state(0);

	onMount(() => {
		function update() {
			windowWidth = window.innerWidth;
			windowHeight = window.innerHeight;
			rootFontSize = parseFloat(getComputedStyle(document.documentElement).fontSize);
		}
		update();
		window.addEventListener('resize', update);
		return () => window.removeEventListener('resize', update);
	});
</script>

<DocsHead
	title="Breakpoints"
	description="Five tiers, by viewing distance rather than screen size. Tablet and up need both dimensions, so a phone held sideways stays a phone."
/>

<header class="docs-page-header">
	<h1 class="docs-page-title">Breakpoints</h1>
	<p class="docs-lede">
		Five tiers, by viewing distance rather than screen size. Tablet and up need both dimensions, so
		a phone held sideways stays a phone.
	</p>
</header>

<hr />

<!-- The current tier's row is bold, by the tier variants themselves. Unwrapped,
     so a phone scrolls the table rather than breaking a condition across four lines. -->
<ScrollRegion label="Tiers">
	<table class="whitespace-nowrap">
		<thead>
			<tr>
				<th>Tier</th>
				<th>Applies at</th>
				<th>Root</th>
				<th>Distance</th>
			</tr>
		</thead>
		<tbody data-testid="tier-rows">
			<tr class="font-bold tablet:font-normal">
				<td>Mobile</td>
				<td>&lt; 507px either way</td>
				<td>14px</td>
				<td>34&ndash;36cm</td>
			</tr>
			<tr class="tablet:font-bold laptop:font-normal">
				<td>Tablet</td>
				<td>&ge; 507px both ways</td>
				<td>16px</td>
				<td>36&ndash;48cm</td>
			</tr>
			<tr class="laptop:font-bold desktop:font-normal">
				<td>Laptop</td>
				<td>&ge; 1200px wide</td>
				<td>18px</td>
				<td>52&ndash;56cm</td>
			</tr>
			<tr class="desktop:font-bold desktop-4k:font-normal">
				<td>Desktop</td>
				<td>&ge; 1537px wide</td>
				<td>20px</td>
				<td>56&ndash;62cm</td>
			</tr>
			<tr class="desktop-4k:font-bold">
				<td>Desktop 4K</td>
				<td>&ge; 2049px wide</td>
				<td>20px</td>
				<td>68&ndash;73cm</td>
			</tr>
		</tbody>
	</table>
</ScrollRegion>

<p>This window: {windowWidth} &times; {windowHeight}px, root {rootFontSize}px.</p>

<section>
	<h2>Tokens</h2>
	<p>
		The widths are Tailwind breakpoints, so <code>laptop:</code>, <code>desktop:</code> and
		<code>desktop-4k:</code> are width variants. <code>tablet:</code> takes both axes, so its 507px
		is written into the variant, and overriding <code>--breakpoint-tablet</code> does not move it.
		Each tier's root comes from <a href={resolve('/docs/core/responsive-rem')}>Responsive rem</a>,
		under <code>ergo-yolo</code>.
	</p>
	<ScrollRegion label="Breakpoint tokens">
		<table class="whitespace-nowrap">
			<thead>
				<tr>
					<th>Token</th>
					<th>Value</th>
				</tr>
			</thead>
			<tbody>
				<tr>
					<td><code>--breakpoint-tablet</code></td>
					<td>507px</td>
				</tr>
				<tr>
					<td><code>--breakpoint-laptop</code></td>
					<td>1200px</td>
				</tr>
				<tr>
					<td><code>--breakpoint-desktop</code></td>
					<td>1537px</td>
				</tr>
				<tr>
					<td><code>--breakpoint-desktop-4k</code></td>
					<td>2049px</td>
				</tr>
			</tbody>
		</table>
	</ScrollRegion>
</section>
