<script>
	import DocsHead from '../../../../DocsHead.svelte';
	import LayoutUsage from '../../../../LayoutUsage.svelte';

	const usage = `<!-- Columns auto-fit: as many as fit above the minimum width -->
<div class="ergo-lt-grid">
	<article>Card 1</article>
	<article>Card 2</article>
	<article>Card 3</article>
</div>

<!-- Narrower minimum, wider gap -->
<div class="ergo-lt-grid" style="--ergo-grid-min: 10rem; --ergo-grid-gap: 4rem">…</div>`;
</script>

<DocsHead
	title="Grid Layout"
	description="An experimental layout, ergo-lt-grid, shown edge to edge: auto-fit grid with minimum column width."
/>

<!-- The demo runs edge to edge, so the page's title is for assistive technology only. -->
<h1 class="ergo-sr-only">Grid Layout</h1>

<div class="min-h-dvh p-4">
	<!-- Default: auto-fit with 17rem min -->
	<div class="ergo-lt-grid" data-testid="grid-default">
		<div class="rounded-lg bg-eigengrau-900 p-4 text-eigengrau-50">1</div>
		<div class="rounded-lg bg-eigengrau-900 p-4 text-eigengrau-50">2</div>
		<div class="rounded-lg bg-eigengrau-900 p-4 text-eigengrau-50">3</div>
		<div class="rounded-lg bg-eigengrau-900 p-4 text-eigengrau-50">4</div>
		<div class="rounded-lg bg-eigengrau-900 p-4 text-eigengrau-50">5</div>
		<div class="rounded-lg bg-eigengrau-900 p-4 text-eigengrau-50">6</div>
	</div>

	<hr class="my-16 border-current/20" />

	<!-- Custom minimum column width -->
	<div class="ergo-lt-grid" style="--ergo-grid-min: 10rem" data-testid="grid-narrow-min">
		<div class="rounded-lg bg-eigengrau-700 p-4 text-eigengrau-50">1</div>
		<div class="rounded-lg bg-eigengrau-700 p-4 text-eigengrau-50">2</div>
		<div class="rounded-lg bg-eigengrau-700 p-4 text-eigengrau-50">3</div>
		<div class="rounded-lg bg-eigengrau-700 p-4 text-eigengrau-50">4</div>
		<div class="rounded-lg bg-eigengrau-700 p-4 text-eigengrau-50">5</div>
		<div class="rounded-lg bg-eigengrau-700 p-4 text-eigengrau-50">6</div>
	</div>

	<hr class="my-16 border-current/20" />

	<!-- Custom gap -->
	<div class="ergo-lt-grid" style="--ergo-grid-gap: 4rem" data-testid="grid-custom-gap">
		<div class="rounded-lg bg-eigengrau-500 p-4 text-white">1</div>
		<div class="rounded-lg bg-eigengrau-500 p-4 text-white">2</div>
		<div class="rounded-lg bg-eigengrau-500 p-4 text-white">3</div>
		<div class="rounded-lg bg-eigengrau-500 p-4 text-white">4</div>
	</div>

	<hr class="my-16 border-current/20" />

	<!-- Single item (fills full width) -->
	<div class="ergo-lt-grid" data-testid="grid-single">
		<div class="rounded-lg bg-current/20 p-4 text-ergo-on-surface">Only item (full width)</div>
	</div>

	<LayoutUsage
		code={usage}
		note="Auto-fit responsive grid — no media queries; min() prevents overflow on narrow viewports."
		vars={[
			{ name: '--ergo-grid-min', default: '17rem', desc: 'Minimum column width before wrapping' },
			{ name: '--ergo-grid-gap', default: '2rem', desc: 'Gap between grid cells' }
		]}
	/>
</div>
