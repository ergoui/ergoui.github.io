<script>
	import DocsHead from '../../../../DocsHead.svelte';
	import LayoutUsage from '../../../../LayoutUsage.svelte';

	const usage = `<div class="ergo-lt-sidebar">
	<aside>Sidebar (fixed width)</aside>
	<main>Content (grows to fill)</main>
</div>

<!-- Right-side sidebar: add the -end modifier and swap the order -->
<div class="ergo-lt-sidebar ergo-lt-sidebar-end">
	<main>Content</main>
	<aside>Sidebar</aside>
</div>`;
</script>

<DocsHead
	title="Sidebar Layout"
	description="An experimental layout, ergo-lt-sidebar, shown edge to edge: sidebar alongside content, collapses on narrow."
/>

<!-- The demo runs edge to edge, so the page's title is for assistive technology only. -->
<h1 class="ergo-sr-only">Sidebar Layout</h1>

<div class="min-h-dvh p-4">
	<!-- Default: sidebar left -->
	<div class="ergo-lt-sidebar" data-testid="sidebar-default">
		<aside class="rounded-lg bg-eigengrau-900 p-4 text-eigengrau-50">Sidebar (17rem)</aside>
		<main class="rounded-lg bg-eigengrau-700 p-4 text-eigengrau-50">Content grows to fill</main>
	</div>

	<hr class="my-16 border-current/20" />

	<!-- Sidebar on the right -->
	<div class="ergo-lt-sidebar ergo-lt-sidebar-end" data-testid="sidebar-end">
		<main class="rounded-lg bg-eigengrau-700 p-4 text-eigengrau-50">Content grows to fill</main>
		<aside class="rounded-lg bg-eigengrau-900 p-4 text-eigengrau-50">Sidebar (right)</aside>
	</div>

	<hr class="my-16 border-current/20" />

	<!-- Custom sidebar width -->
	<div
		class="ergo-lt-sidebar"
		style="--ergo-sidebar-width: 20rem"
		data-testid="sidebar-custom-width"
	>
		<aside class="rounded-lg bg-eigengrau-800 p-4 text-eigengrau-50">Wider sidebar (20rem)</aside>
		<main class="rounded-lg bg-eigengrau-500 p-4 text-white">Content</main>
	</div>

	<hr class="my-16 border-current/20" />

	<!-- Custom gap -->
	<div class="ergo-lt-sidebar" style="--ergo-sidebar-gap: 4rem" data-testid="sidebar-custom-gap">
		<aside class="rounded-lg bg-eigengrau-600 p-4 text-eigengrau-50">Sidebar</aside>
		<main class="rounded-lg bg-current/20 p-4 text-ergo-on-surface">Content (4rem gap)</main>
	</div>

	<hr class="my-16 border-current/20" />

	<!-- Nested: sidebar with stacked content -->
	<div class="ergo-lt-sidebar" data-testid="sidebar-nested">
		<aside class="rounded-lg bg-eigengrau-900 p-4 text-eigengrau-50">Nav</aside>
		<div class="ergo-lt-stack">
			<div class="rounded-lg bg-current/20 p-4">Section 1</div>
			<div class="rounded-lg bg-current/20 p-4">Section 2</div>
			<div class="rounded-lg bg-current/20 p-4">Section 3</div>
		</div>
	</div>

	<LayoutUsage
		code={usage}
		note="Sidebar alongside content — collapses to a vertical stack when the content would drop below its minimum width."
		vars={[
			{ name: '--ergo-sidebar-width', default: '17rem', desc: 'Sidebar width' },
			{ name: '--ergo-sidebar-gap', default: '2rem', desc: 'Gap between sidebar and content' },
			{
				name: '--ergo-sidebar-content-min',
				default: '50%',
				desc: 'Minimum content width before collapsing'
			}
		]}
	/>
</div>
