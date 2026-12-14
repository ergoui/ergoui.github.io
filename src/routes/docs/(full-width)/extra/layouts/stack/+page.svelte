<script>
	import DocsHead from '../../../../DocsHead.svelte';
	import LayoutUsage from '../../../../LayoutUsage.svelte';

	const usage = `<div class="ergo-lt-stack">
	<div>One</div>
	<div>Two</div>
	<div>Three</div>
</div>

<!-- Custom gap via CSS variable or Tailwind -->
<div class="ergo-lt-stack" style="--ergo-stack-gap: 4rem">…</div>
<div class="ergo-lt-stack gap-16">…</div>`;
</script>

<DocsHead
	title="Stack Layout"
	description="An experimental layout, ergo-lt-stack, shown edge to edge: vertical stack with gap."
/>

<!-- The demo runs edge to edge, so the page's title is for assistive technology only. -->
<h1 class="ergo-sr-only">Stack Layout</h1>

<div class="min-h-dvh p-4">
	<!-- Default gap (2rem) -->
	<div class="ergo-lt-stack">
		<div class="rounded-lg bg-eigengrau-900 p-4 text-eigengrau-50">1</div>
		<div class="rounded-lg bg-eigengrau-900 p-4 text-eigengrau-50">2</div>
		<div class="rounded-lg bg-eigengrau-900 p-4 text-eigengrau-50">3</div>
	</div>

	<hr class="my-16 border-current/20" />

	<!-- Custom gap via CSS variable -->
	<div class="ergo-lt-stack" style="--ergo-stack-gap: 4rem">
		<div class="rounded-lg bg-eigengrau-700 p-4 text-eigengrau-50">1</div>
		<div class="rounded-lg bg-eigengrau-700 p-4 text-eigengrau-50">2</div>
		<div class="rounded-lg bg-eigengrau-700 p-4 text-eigengrau-50">3</div>
	</div>

	<hr class="my-16 border-current/20" />

	<!-- Custom gap via Tailwind -->
	<div class="ergo-lt-stack gap-16">
		<div class="rounded-lg bg-eigengrau-500 p-4 text-white">1</div>
		<div class="rounded-lg bg-eigengrau-500 p-4 text-white">2</div>
		<div class="rounded-lg bg-eigengrau-500 p-4 text-white">3</div>
	</div>

	<hr class="my-16 border-current/20" />

	<!-- Nested stacks -->
	<div class="ergo-lt-stack" style="--ergo-stack-gap: 3rem">
		<div class="rounded-lg bg-eigengrau-600 p-4 text-eigengrau-50">1</div>
		<div class="ergo-lt-stack rounded-lg bg-current/10 p-4" style="--ergo-stack-gap: 1rem">
			<div class="rounded-lg bg-current/20 p-4 text-ergo-on-surface">2a</div>
			<div class="rounded-lg bg-current/20 p-4 text-ergo-on-surface">2b</div>
		</div>
		<div class="rounded-lg bg-eigengrau-600 p-4 text-eigengrau-50">3</div>
	</div>

	<LayoutUsage
		code={usage}
		note="Vertical stack with a consistent gap between children."
		vars={[{ name: '--ergo-stack-gap', default: '2rem', desc: 'Gap between stacked children' }]}
	/>
</div>
