<script>
	import DocsHead from '../../../../DocsHead.svelte';
	import LayoutUsage from '../../../../LayoutUsage.svelte';

	const usage = `<!-- Equal-width columns; stacks vertically below the threshold -->
<div class="ergo-lt-switcher">
	<div>One</div>
	<div>Two</div>
	<div>Three</div>
</div>

<!-- Switch to a stack at a wider container width -->
<div class="ergo-lt-switcher" style="--ergo-switcher-threshold: 50rem">…</div>`;
</script>

<DocsHead
	title="Switcher Layout"
	description="An experimental layout, ergo-lt-switcher, shown edge to edge: equal columns that switch to stack below threshold."
/>

<!-- The demo runs edge to edge, so the page's title is for assistive technology only. -->
<h1 class="ergo-sr-only">Switcher Layout</h1>

<div class="min-h-dvh p-4">
	<!-- Default: 3 equal columns (threshold 34rem) -->
	<div class="ergo-lt-switcher" data-testid="switcher-default">
		<div class="rounded-lg bg-eigengrau-900 p-4 text-eigengrau-50">1</div>
		<div class="rounded-lg bg-eigengrau-900 p-4 text-eigengrau-50">2</div>
		<div class="rounded-lg bg-eigengrau-900 p-4 text-eigengrau-50">3</div>
	</div>

	<hr class="my-16 border-current/20" />

	<!-- Two columns -->
	<div class="ergo-lt-switcher" data-testid="switcher-two">
		<div class="rounded-lg bg-eigengrau-700 p-4 text-eigengrau-50">A</div>
		<div class="rounded-lg bg-eigengrau-700 p-4 text-eigengrau-50">B</div>
	</div>

	<hr class="my-16 border-current/20" />

	<!-- Custom threshold (wider) -->
	<div
		class="ergo-lt-switcher"
		style="--ergo-switcher-threshold: 50rem"
		data-testid="switcher-wide-threshold"
	>
		<div class="rounded-lg bg-eigengrau-600 p-4 text-eigengrau-50">1</div>
		<div class="rounded-lg bg-eigengrau-600 p-4 text-eigengrau-50">2</div>
		<div class="rounded-lg bg-eigengrau-600 p-4 text-eigengrau-50">3</div>
	</div>

	<hr class="my-16 border-current/20" />

	<!-- Custom gap -->
	<div class="ergo-lt-switcher" style="--ergo-switcher-gap: 4rem" data-testid="switcher-custom-gap">
		<div class="rounded-lg bg-eigengrau-500 p-4 text-white">1</div>
		<div class="rounded-lg bg-eigengrau-500 p-4 text-white">2</div>
		<div class="rounded-lg bg-eigengrau-500 p-4 text-white">3</div>
	</div>

	<hr class="my-16 border-current/20" />

	<!-- Four columns -->
	<div class="ergo-lt-switcher" data-testid="switcher-four">
		<div class="rounded-lg bg-eigengrau-400 p-4 text-ergo-on-surface">1</div>
		<div class="rounded-lg bg-eigengrau-400 p-4 text-ergo-on-surface">2</div>
		<div class="rounded-lg bg-eigengrau-400 p-4 text-ergo-on-surface">3</div>
		<div class="rounded-lg bg-eigengrau-400 p-4 text-ergo-on-surface">4</div>
	</div>

	<LayoutUsage
		code={usage}
		note="Equal columns that switch to a vertical stack below a container-width threshold, with no media query."
		vars={[
			{
				name: '--ergo-switcher-threshold',
				default: '34rem',
				desc: 'Container width below which columns stack'
			},
			{ name: '--ergo-switcher-gap', default: '2rem', desc: 'Gap between columns' }
		]}
	/>
</div>
