<script>
	import DocsHead from '../../../../DocsHead.svelte';
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import { initOrientationExtended } from '@ergoui/ergoui';
	import LayoutUsage from '../../../../LayoutUsage.svelte';

	const usage = `// once, at app startup — powers the orientation-aware positioning
import { initOrientationExtended } from '@ergoui/ergoui';
initOrientationExtended();

<div class="ergo-app-shell--navbar h-dvh">
	<main class="ergo-app-shell--navbar-main">…scrollable content…</main>
	<nav class="ergo-app-shell--navbar-nav">…nav items…</nav>
</div>`;

	let currentOrientation = $state('unknown');

	onMount(() => {
		const cleanup = initOrientationExtended();

		const observer = new MutationObserver(() => {
			currentOrientation =
				document.documentElement.getAttribute('data-orientation-extended') || 'not set';
		});

		observer.observe(document.documentElement, {
			attributes: true,
			attributeFilter: ['data-orientation-extended']
		});

		currentOrientation =
			document.documentElement.getAttribute('data-orientation-extended') || 'not set';

		return () => {
			observer.disconnect();
			cleanup();
		};
	});
</script>

<DocsHead
	title="App Shell Navbar"
	description="An experimental layout, ergo-app-shell--navbar, shown edge to edge: responsive navbar positioning."
/>

<div class="docs-headings ergo-app-shell--navbar h-dvh ergo-font-B612 ergo-text-base">
	<main class="ergo-app-shell--navbar-main p-4">
		<div class="mx-auto ergo-container">
			<h1 class="mb-8 ergo-text-xl font-bold">ergo-app-shell--navbar</h1>

			<div class="mb-8">
				<h2 class="mb-4 ergo-text-lg font-semibold">Handedness-aware positioning</h2>
				<ul class="space-y-2 text-ergo-on-surface-muted">
					<li><strong>Portrait:</strong> bottom bar</li>
					<li><strong>Landscape-primary:</strong> RIGHT sidebar (right-handed)</li>
					<li><strong>Landscape-secondary:</strong> LEFT sidebar (left-handed)</li>
					<li><strong>Laptop+:</strong> top navbar</li>
				</ul>
			</div>

			<div class="mb-8">
				<h2 class="mb-4 ergo-text-lg font-semibold">Current orientation</h2>
				<p class="font-mono">
					<span class="rounded-lg bg-current/10 px-4 py-2">{currentOrientation}</span>
				</p>
				<p class="mt-4 text-ergo-on-surface-muted">
					Rotate device to see navbar reposition based on inferred handedness.
				</p>
			</div>

			<div class="space-y-4">
				{#each [...Array(20).keys()] as i (i)}
					<div>
						Content block {i + 1}
					</div>
				{/each}
			</div>

			<LayoutUsage
				code={usage}
				note="Handedness-aware grid shell. Portrait: bottom bar. Landscape-primary: right sidebar (right-thumb reach). Landscape-secondary: left sidebar. Laptop+: top navbar. Degrades to the portrait layout without JS."
				vars={[
					{
						name: '--ergo-navbar-size',
						default: 'touch-min + 1rem (4.5rem); two body lines (6rem) from laptop up',
						desc: 'Navbar thickness (bar height / sidebar width)'
					}
				]}
			/>
		</div>
	</main>

	<nav class="ergo-app-shell--navbar-nav bg-eigengrau-800 px-4 text-white">
		<a href={resolve('/')} class="min-h-14 min-w-14">Home</a>
		<a href={resolve('/docs')} class="min-h-14 min-w-14">Docs</a>
		<a href={resolve('/docs/extra/layouts')} class="min-h-14 min-w-14">Layouts</a>
	</nav>
</div>
