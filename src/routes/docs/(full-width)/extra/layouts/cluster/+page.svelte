<script>
	import DocsHead from '../../../../DocsHead.svelte';
	import LayoutUsage from '../../../../LayoutUsage.svelte';

	const usage = `<!-- Tags, nav items, button groups -->
<div class="ergo-lt-cluster">
	<span>Tag 1</span>
	<span>Tag 2</span>
	<span>Tag 3</span>
</div>

<!-- Custom gap + alignment -->
<div class="ergo-lt-cluster items-center justify-center" style="--ergo-cluster-gap: 1rem">
	…
</div>`;
</script>

<DocsHead
	title="Cluster Layout"
	description="An experimental layout, ergo-lt-cluster, shown edge to edge: horizontal wrapping group."
/>

<!-- The demo runs edge to edge, so the page's title is for assistive technology only. -->
<h1 class="ergo-sr-only">Cluster Layout</h1>

<div class="min-h-dvh p-4">
	<!-- Default gap (2rem) -->
	<div class="ergo-lt-cluster">
		{#each [...Array(8).keys()] as i (i)}
			<div class="rounded-lg bg-eigengrau-900 px-6 py-2 text-eigengrau-50">Tag {i + 1}</div>
		{/each}
	</div>

	<hr class="my-16 border-current/20" />

	<!-- Custom gap via CSS variable -->
	<div class="ergo-lt-cluster" style="--ergo-cluster-gap: 1rem">
		{#each [...Array(8).keys()] as i (i)}
			<div class="rounded-lg bg-eigengrau-700 px-6 py-2 text-eigengrau-50">Tag {i + 1}</div>
		{/each}
	</div>

	<hr class="my-16 border-current/20" />

	<!-- Centered alignment -->
	<div class="ergo-lt-cluster justify-center">
		{#each [...Array(5).keys()] as i (i)}
			<div class="rounded-lg bg-eigengrau-500 px-6 py-2 text-white">Tag {i + 1}</div>
		{/each}
	</div>

	<hr class="my-16 border-current/20" />

	<!-- Space between -->
	<div class="ergo-lt-cluster justify-between">
		{#each [...Array(4).keys()] as i (i)}
			<div class="rounded-lg bg-eigengrau-600 px-6 py-2 text-eigengrau-50">Tag {i + 1}</div>
		{/each}
	</div>

	<hr class="my-16 border-current/20" />

	<!-- Mixed content heights with items-center -->
	<div class="ergo-lt-cluster items-center">
		<div class="rounded-lg bg-eigengrau-800 px-6 py-2 text-eigengrau-50">Small</div>
		<div class="rounded-lg bg-eigengrau-800 px-6 py-8 text-eigengrau-50">Tall</div>
		<div class="rounded-lg bg-eigengrau-800 px-6 py-2 text-eigengrau-50">Small</div>
		<div class="rounded-lg bg-eigengrau-800 px-6 py-12 text-eigengrau-50">Taller</div>
		<div class="rounded-lg bg-eigengrau-800 px-6 py-2 text-eigengrau-50">Small</div>
	</div>

	<LayoutUsage
		code={usage}
		note="Horizontal flex-wrap group — rows wrap naturally and keep a consistent gap."
		vars={[{ name: '--ergo-cluster-gap', default: '2rem', desc: 'Gap between clustered items' }]}
	/>
</div>
