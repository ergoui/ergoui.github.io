<script>
	import DocsHead from '../../../DocsHead.svelte';
	import { onMount } from 'svelte';
	import { initOrientationExtended } from '@ergoui/ergoui';

	let currentOrientation = $state('unknown');
	let isSupported = $state(false);

	onMount(() => {
		const cleanup = initOrientationExtended();

		// Read the attribute, not the API, to show what the CSS variants see.
		const observer = new MutationObserver(() => {
			const type = document.documentElement.getAttribute('data-orientation-extended');
			currentOrientation = type || 'not available';
			isSupported = type !== null;
		});

		observer.observe(document.documentElement, {
			attributes: true,
			attributeFilter: ['data-orientation-extended']
		});

		const type = document.documentElement.getAttribute('data-orientation-extended');
		currentOrientation = type || 'not available';
		isSupported = type !== null;

		return () => {
			observer.disconnect();
			cleanup();
		};
	});

	// Every line within 43 characters, what a code block holds from laptop up.
	const scriptSnippet = `import {
  initOrientationExtended
} from '@ergoui/ergoui';

const release = initOrientationExtended();
// later: release();`;

	const markupSnippet = `<html data-orientation-extended=
  "portrait-primary">

<div class="portrait-primary:pb-32
            landscape-primary:pr-32">`;
</script>

<DocsHead
	title="Orientation"
	description="Variants for which way up the screen is held: portrait or landscape, primary or secondary. A media query tells only portrait from landscape, so a script reads the rest."
/>

<header class="docs-page-header">
	<h1 class="docs-page-title">Orientation</h1>
	<p class="docs-lede">
		Variants for which way up the screen is held: portrait or landscape, primary or secondary. A
		media query tells only portrait from landscape, so a script reads the rest.
	</p>
</header>

<hr />

<section>
	<h2>This screen</h2>
	<div class="mb-8">
		<span
			class="rounded-full px-8 py-4 font-mono {isSupported
				? 'bg-current/10 text-ergo-on-surface'
				: 'bg-ergo-surface-sunken text-ergo-on-surface-muted'}"
		>
			{currentOrientation}
		</span>
	</div>
	<p class="text-ergo-on-surface-muted">
		{#if isSupported}
			Rotate the device to see it change.
		{:else}
			This browser reports no orientation, so no variant applies.
		{/if}
		A desktop browser cannot rotate: try a phone, a tablet or a simulator.
	</p>
</section>

<section>
	<h2>The four variants</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		The active one is shown in inverse. Which way primary and secondary turn varies by device, so
		the variants name the reading and the layout decides what it means.
	</p>
	<div class="grid grid-cols-2 gap-8">
		<div
			class="rounded-2xl bg-current/10 p-4 text-center text-ergo-on-surface-muted portrait-primary:bg-ergo-on-surface portrait-primary:text-ergo-surface"
		>
			<div class="ergo-text-2xl" aria-hidden="true">📱</div>
			<div class="mt-4 font-medium">portrait-primary</div>
			<div>Upright</div>
		</div>
		<div
			class="rounded-2xl bg-current/10 p-4 text-center text-ergo-on-surface-muted portrait-secondary:bg-ergo-on-surface portrait-secondary:text-ergo-surface"
		>
			<div class="ergo-text-2xl" aria-hidden="true">🙃</div>
			<div class="mt-4 font-medium">portrait-secondary</div>
			<div>Upside down</div>
		</div>
		<div
			class="rounded-2xl bg-current/10 p-4 text-center text-ergo-on-surface-muted landscape-primary:bg-ergo-on-surface landscape-primary:text-ergo-surface"
		>
			<div class="ergo-text-2xl" aria-hidden="true">📱</div>
			<div class="mt-4 font-medium">landscape-primary</div>
			<div>Landscape, one way</div>
		</div>
		<div
			class="rounded-2xl bg-current/10 p-4 text-center text-ergo-on-surface-muted landscape-secondary:bg-ergo-on-surface landscape-secondary:text-ergo-surface"
		>
			<div class="ergo-text-2xl" aria-hidden="true">📱</div>
			<div class="mt-4 font-medium">landscape-secondary</div>
			<div>Landscape, the other way</div>
		</div>
	</div>
</section>

<section>
	<h2>Styling by orientation</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		This box takes extra padding on one side per orientation, as a layout might keep clear of a
		notch or a thumb.
	</p>
	<div
		class="rounded-2xl bg-eigengrau-800 p-4 text-eigengrau-50 portrait-primary:pb-32 portrait-secondary:pt-32 landscape-primary:pr-32 landscape-secondary:pl-32"
	>
		<p>
			<strong>portrait-primary:</strong> extra bottom padding<br />
			<strong>portrait-secondary:</strong> extra top padding<br />
			<strong>landscape-primary:</strong> extra right padding<br />
			<strong>landscape-secondary:</strong> extra left padding
		</p>
	</div>
</section>

<section>
	<h2>Use</h2>
	<p>
		<code>initOrientationExtended()</code> sets <code>data-orientation-extended</code> on the root and
		keeps it current; the function it returns releases the page's claim.
	</p>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<pre tabindex="0" role="region" aria-label="Start orientation detection"><code
			>{scriptSnippet}</code
		></pre>
	<p>
		Without script no variant applies, so write a default on the root; the script replaces it with
		the reading.
	</p>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<pre tabindex="0" role="region" aria-label="A default orientation and the variants"><code
			>{markupSnippet}</code
		></pre>
</section>
