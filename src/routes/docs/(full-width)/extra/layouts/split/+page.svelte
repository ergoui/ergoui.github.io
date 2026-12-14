<script>
	import DocsHead from '../../../../DocsHead.svelte';
	import LayoutUsage from '../../../../LayoutUsage.svelte';

	const usage = `<!-- Default 1:1 split -->
<div class="ergo-lt-split">
	<section>Left</section>
	<section>Right</section>
</div>

<!-- 2:1 split: first panel's flex-grow is the fraction, second is always 1 -->
<div class="ergo-lt-split" style="--ergo-split-fraction: 2">
	<section>Left (2/3)</section>
	<section>Right (1/3)</section>
</div>`;
</script>

<DocsHead
	title="Split Layout"
	description="An experimental layout, ergo-lt-split, shown edge to edge: fractional two-panel split, collapses on narrow."
/>

<!-- The demo runs edge to edge, so the page's title is for assistive technology only. -->
<h1 class="ergo-sr-only">Split Layout</h1>

<div class="min-h-dvh p-4">
	<!-- Default: 1:1 equal split -->
	<div class="ergo-lt-split" data-testid="split-default">
		<div class="rounded-lg bg-eigengrau-900 p-4 text-eigengrau-50">Left (1:1)</div>
		<div class="rounded-lg bg-eigengrau-700 p-4 text-eigengrau-50">Right (1:1)</div>
	</div>

	<hr class="my-16 border-current/20" />

	<!-- 2:1 split (first panel = 2/3) -->
	<div class="ergo-lt-split" style="--ergo-split-fraction: 2" data-testid="split-2-1">
		<div class="rounded-lg bg-eigengrau-800 p-4 text-eigengrau-50">Left (2:1)</div>
		<div class="rounded-lg bg-eigengrau-600 p-4 text-eigengrau-50">Right (2:1)</div>
	</div>

	<hr class="my-16 border-current/20" />

	<!-- 1:2 split (first panel = 1/3) -->
	<div class="ergo-lt-split" style="--ergo-split-fraction: 0.5" data-testid="split-1-2">
		<div class="rounded-lg bg-eigengrau-600 p-4 text-eigengrau-50">Left (1:2)</div>
		<div class="rounded-lg bg-eigengrau-800 p-4 text-eigengrau-50">Right (1:2)</div>
	</div>

	<hr class="my-16 border-current/20" />

	<!-- Custom gap -->
	<div class="ergo-lt-split" style="--ergo-split-gap: 4rem" data-testid="split-custom-gap">
		<div class="rounded-lg bg-eigengrau-500 p-4 text-white">Left</div>
		<div class="rounded-lg bg-current/20 p-4 text-ergo-on-surface">Right (4rem gap)</div>
	</div>

	<hr class="my-16 border-current/20" />

	<!-- Nested: split with stacked content -->
	<div class="ergo-lt-split" style="--ergo-split-fraction: 2" data-testid="split-nested">
		<div class="ergo-lt-stack">
			<div class="rounded-lg bg-current/20 p-4">Section 1</div>
			<div class="rounded-lg bg-current/20 p-4">Section 2</div>
		</div>
		<aside class="rounded-lg bg-eigengrau-900 p-4 text-eigengrau-50">Sidebar</aside>
	</div>

	<LayoutUsage
		code={usage}
		note="Two-panel fractional split — collapses to a stack when either panel would be narrower than the minimum."
		vars={[
			{
				name: '--ergo-split-fraction',
				default: '1',
				desc: 'First panel flex-grow (2 = 2:1, 0.5 = 1:2)'
			},
			{ name: '--ergo-split-gap', default: '2rem', desc: 'Gap between panels' },
			{ name: '--ergo-split-min', default: '17rem', desc: 'Minimum panel width before collapsing' }
		]}
	/>
</div>
