<script>
	import DocsHead from '../../../../DocsHead.svelte';
	import LayoutUsage from '../../../../LayoutUsage.svelte';

	const usage = `<!-- Needs a height (e.g. h-dvh) on the cover or its parent.
     Implicit structure: 1 child → centered; 2 → first top + second centered;
     3+ → first top, middles centered, last bottom. -->
<div class="ergo-lt-cover h-dvh">
	<header>Top</header>
	<main>Centered</main>
	<footer>Bottom</footer>
</div>

<!-- Explicit placement classes override the implicit rules -->
<div class="ergo-lt-cover h-dvh">
	<main class="ergo-lt-cover-center">Centered</main>
	<footer class="ergo-lt-cover-bottom">Bottom</footer>
</div>`;
</script>

<DocsHead
	title="Cover Layout"
	description="An experimental layout, ergo-lt-cover, shown edge to edge: vertical cover with header/footer."
/>

<!-- The demo runs edge to edge, so the page's title is for assistive technology only. -->
<h1 class="ergo-sr-only">Cover Layout</h1>

<!-- 1 child: centered -->
<div class="h-dvh">
	<div class="ergo-lt-cover bg-eigengrau-900">
		<div class="rounded-lg bg-white/90 px-8 py-4 text-eigengrau-900 shadow">1</div>
	</div>
</div>

<!-- 2 children: top + centered -->
<div class="h-dvh">
	<div class="ergo-lt-cover bg-eigengrau-700">
		<div class="rounded-b-lg bg-white/90 px-8 py-4 text-eigengrau-900 shadow">1</div>
		<div class="rounded-lg bg-white/90 px-8 py-4 text-eigengrau-900 shadow">2</div>
	</div>
</div>

<!-- 3 children: top + centered + bottom -->
<div class="h-dvh">
	<div class="ergo-lt-cover bg-eigengrau-500">
		<div class="rounded-b-lg bg-white/90 px-8 py-4 text-eigengrau-900 shadow">1</div>
		<div class="rounded-lg bg-white/90 px-8 py-4 text-eigengrau-900 shadow">2</div>
		<div class="rounded-t-lg bg-white/90 px-8 py-4 text-eigengrau-900 shadow">3</div>
	</div>
</div>

<!-- 4 children: top + 2 centered + bottom -->
<div class="h-dvh">
	<div class="ergo-lt-cover bg-eigengrau-600">
		<div class="rounded-b-lg bg-white/90 px-8 py-4 text-eigengrau-900 shadow">1</div>
		<div class="rounded-lg bg-white/90 px-8 py-4 text-eigengrau-900 shadow">2</div>
		<div class="rounded-lg bg-white/90 px-8 py-4 text-eigengrau-900 shadow">3</div>
		<div class="rounded-t-lg bg-white/90 px-8 py-4 text-eigengrau-900 shadow">4</div>
	</div>
</div>

<!-- Explicit classes: center + bottom -->
<div class="h-dvh">
	<div class="ergo-lt-cover bg-eigengrau-800">
		<div class="ergo-lt-cover-center rounded-lg bg-white/90 px-8 py-4 text-eigengrau-900 shadow">
			center
		</div>
		<div class="ergo-lt-cover-bottom rounded-t-lg bg-white/90 px-8 py-4 text-eigengrau-900 shadow">
			bottom
		</div>
	</div>
</div>

<div class="bg-ergo-surface-sunken p-4 pb-24">
	<LayoutUsage
		code={usage}
		note="Vertical fill layout — hero sections, splash screens, full-height panels."
	/>
</div>
