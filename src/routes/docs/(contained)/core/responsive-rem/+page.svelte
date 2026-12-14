<script>
	import DocsHead from '../../../DocsHead.svelte';
	import { resolve } from '$app/paths';
	import { onMount } from 'svelte';

	let rootFontSize = $state(0);

	onMount(() => {
		function update() {
			rootFontSize = parseFloat(getComputedStyle(document.documentElement).fontSize);
		}
		update();
		window.addEventListener('resize', update);
		return () => window.removeEventListener('resize', update);
	});
</script>

<DocsHead
	title="Responsive rem"
	description="The x-height of body text is held at the same visual angle on every device tier, and rem is the x-height, so every length in rem holds its angle too."
/>

<header class="docs-page-header">
	<h1 class="docs-page-title">Responsive rem</h1>
	<p class="docs-lede">
		The x-height of body text is held at the same visual angle on every device tier, and
		<code class="font-mono">rem</code> is the x-height, so every length in rem holds its angle too.
	</p>
</header>

<hr />

<section>
	<h2>Degrees, not pixels</h2>
	<p class="text-ergo-on-surface-muted">
		What matters is how large something looks, an angle at the eye, and CSS cannot see viewing
		distance. The device tier stands in for it: each tier gets a root font-size, and the root is the
		x-height of body text, 0.367&ndash;0.393&deg; (about 22.8 arcminutes) at the tier's typical
		distance. That is the foot of the 22&ndash;30 arcminutes the
		<strong>BSR/HFES 100-2026</strong> draft (&sect;4.9.1) gives body text: comfortable reading needs
		at least 22, and below 30 reading stays fast. Normally sighted readers choose about 0.21&deg; for
		themselves; the reserve above it is for everyone else.
	</p>
</section>

<section>
	<h2>Opt in</h2>
	<p class="text-ergo-on-surface-muted">
		It overrides the reader's font-size preference, so a page asks for it: put
		<code>ergo-yolo</code> on the root element, <code>&lt;html class="ergo-yolo"&gt;</code>. It
		comes with the whole library, or alone with <code>@ergoui/ergoui/core/responsive-rem</code>
		after <code>core/breakpoints</code>. Without it rem is the browser's, and ErgoUI's sizes keep
		their proportions but not their angles. The reader's lever is zoom, which scales type, spacing,
		targets and line width together.
	</p>
</section>

<section>
	<h2>Scale</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		The x-height is one unit, <code class="font-mono">--ergo-responsive-rem-unit</code> (2 CSS px),
		times the tier's multiplier, 7 through 10, on the
		<a href={resolve('/docs/core/breakpoints')}>breakpoints</a>' tiers. To move every tier together,
		set the unit on <code>:root</code>, unlayered and in px: in rem or % it would carry the
		font-size preference into the root.
	</p>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<div
		class="docs-table-scroll"
		tabindex="0"
		role="region"
		aria-label="x-height (the root font-size) and distance per tier"
	>
		<table class="w-full">
			<thead>
				<tr class="border-b">
					<th class="py-4 text-left">Tier</th>
					<th class="py-4 text-left">Multiplier</th>
					<th class="py-4 text-left">x-height = root (1rem)</th>
					<th class="py-4 text-left">Distance</th>
				</tr>
			</thead>
			<tbody>
				<tr class="border-b">
					<td class="py-4">Mobile</td>
					<td class="py-4 font-mono">&times;7</td>
					<td class="py-4 font-mono">14px</td>
					<td class="py-4">34&ndash;36cm, a phone</td>
				</tr>
				<tr class="border-b">
					<td class="py-4">Tablet</td>
					<td class="py-4 font-mono">&times;8</td>
					<td class="py-4 font-mono">16px</td>
					<td class="py-4">36&ndash;48cm, an iPad mini to an iPad Air</td>
				</tr>
				<tr class="border-b">
					<td class="py-4">Laptop</td>
					<td class="py-4 font-mono">&times;9</td>
					<td class="py-4 font-mono">18px</td>
					<td class="py-4">52&ndash;56cm, a 13&ndash;14" MacBook</td>
				</tr>
				<tr class="border-b">
					<td class="py-4">Desktop</td>
					<td class="py-4 font-mono">&times;10</td>
					<td class="py-4 font-mono">20px</td>
					<td class="py-4">56&ndash;62cm, a 15&ndash;16" MacBook; 81&ndash;86cm, a 24" 1080p</td>
				</tr>
				<tr>
					<td class="py-4">Desktop 4K</td>
					<td class="py-4 font-mono">&times;10</td>
					<td class="py-4 font-mono">20px</td>
					<td class="py-4">68&ndash;73cm, a 24&ndash;32" 2&times; display</td>
				</tr>
			</tbody>
		</table>
	</div>
</section>

<section>
	<h2>Distances</h2>
	<dl class="grid grid-cols-[auto_1fr] items-baseline gap-x-8 gap-y-2">
		<dt class="text-ergo-on-surface-muted">A 390px phone:</dt>
		<dd class="font-mono">~28rem &approx; 10&ndash;11&deg;</dd>
		<dt class="text-ergo-on-surface-muted">The line width:</dt>
		<dd class="font-mono">54rem &approx; 19.6&ndash;21.0&deg; where it fits</dd>
	</dl>
	<p class="mt-8 text-ergo-on-surface-muted">
		The distances are computed from physical display width &divide; CSS pixel width on a typical
		device of each tier, every pixel a CSS pixel. Measured distances agree: phones are held at
		32&ndash;37cm (Bababekova 2011, Boccardo 2020), desk monitors sit at 56&ndash;62cm in offices (<em>
			Eye
		</em> 2024) and 67&ndash;71cm across 24&ndash;40" screens (Gallagher 2021), and the draft prefers
		75&ndash;83cm. The outlier is a low-density screen with a scaled CSS pixel: a 14" Windows laptop,
		1920&times;1200 at 150%, needs 62&ndash;66cm. A reader at another distance sees another angle.
	</p>
</section>

<section>
	<h2>Live demo</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		Current root font-size, and so the x-height: <span
			class="font-mono font-bold text-ergo-on-surface"
		>
			{rootFontSize}px
		</span>
	</p>
	<p class="mb-8 text-ergo-on-surface-muted">
		These boxes are sized in <code class="font-mono">rem</code>, so on every tier they subtend about
		the same angle at its distance.
	</p>
	<div class="flex flex-col gap-4">
		<div
			class="flex h-[3rem] w-[10rem] max-w-full items-center justify-center rounded-lg bg-eigengrau-900 text-eigengrau-50"
		>
			10rem &times; 3rem
		</div>
		<div
			class="flex h-[3rem] w-[20rem] max-w-full items-center justify-center rounded-lg bg-eigengrau-700 text-eigengrau-50"
		>
			20rem &times; 3rem
		</div>
		<div
			class="flex h-[3rem] w-(--ergo-line-width) max-w-full items-center justify-center rounded-lg bg-eigengrau-500 text-white"
		>
			54rem &times; 3rem (the line width)
		</div>
	</div>
</section>
