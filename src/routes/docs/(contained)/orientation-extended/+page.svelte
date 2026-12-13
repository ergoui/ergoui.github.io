<script>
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
</script>

<svelte:head>
	<title>Orientation Extended | ErgoUI</title>
</svelte:head>

<header class="docs-page-header">
	<h1 class="docs-page-title">Orientation Extended</h1>
	<p class="docs-lede">
		Portrait and landscape, plus which way up. Safari fires <code>orientationchange</code> before it updates
		the value it is announcing, so the reading is polled with exponential backoff until it settles.
	</p>
</header>

<section>
	<h2>Current Orientation</h2>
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
			Orientation API is supported. Rotate your device to see changes.
		{:else}
			Orientation API not available (desktop browser or unsupported device).
		{/if}
	</p>
</section>

<section>
	<h2>Orientation Type Indicators</h2>
	<p class="mb-8 text-ergo-on-surface-muted">The active orientation is shown in inverse.</p>
	<div class="grid grid-cols-2 gap-8">
		<div
			class="rounded-2xl bg-current/10 p-4 text-center text-ergo-on-surface-muted portrait-primary:bg-ergo-on-surface portrait-primary:text-ergo-surface"
		>
			<div class="ergo-text-2xl">📱</div>
			<div class="mt-4 font-medium">portrait-primary</div>
			<div>Normal portrait</div>
		</div>
		<div
			class="rounded-2xl bg-current/10 p-4 text-center text-ergo-on-surface-muted portrait-secondary:bg-ergo-on-surface portrait-secondary:text-ergo-surface"
		>
			<div class="ergo-text-2xl">🙃</div>
			<div class="mt-4 font-medium">portrait-secondary</div>
			<div>Upside-down</div>
		</div>
		<div
			class="rounded-2xl bg-current/10 p-4 text-center text-ergo-on-surface-muted landscape-primary:bg-ergo-on-surface landscape-primary:text-ergo-surface"
		>
			<div class="ergo-text-2xl">📱</div>
			<div class="mt-4 font-medium">landscape-primary</div>
			<div>Rotated left</div>
		</div>
		<div
			class="rounded-2xl bg-current/10 p-4 text-center text-ergo-on-surface-muted landscape-secondary:bg-ergo-on-surface landscape-secondary:text-ergo-surface"
		>
			<div class="ergo-text-2xl">📱</div>
			<div class="mt-4 font-medium">landscape-secondary</div>
			<div>Rotated right</div>
		</div>
	</div>
</section>

<section>
	<h2>Conditional Styling Demo</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		This box changes padding based on orientation (simulating safe area adjustments).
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
	<h2>Testing Limitations</h2>
	<div class="space-y-4 text-ergo-on-surface">
		<p>
			<strong>Playwright cannot emulate device orientation.</strong>
			The Screen Orientation API and
			<code class="rounded-lg bg-current/10 px-2">window.orientation</code> are not available in Playwright's
			browser contexts.
		</p>
		<p>
			Automated tests simulate orientation by manually setting the
			<code class="rounded-lg bg-current/10 px-2">data-orientation-extended</code> attribute. This tests
			CSS variants but not JS detection.
		</p>
		<p class="font-medium">For real orientation testing:</p>
		<ul class="ml-8 list-disc">
			<li>Use physical iOS/Android devices</li>
			<li>Use iOS Simulator or Android Emulator</li>
			<li>Chrome DevTools mobile emulation (inconsistent)</li>
			<li>Safari Responsive Design Mode does NOT work</li>
		</ul>
	</div>
</section>

<section>
	<h2>API Reference</h2>
	<div class="space-y-8">
		<div>
			<h3 class="font-medium">JavaScript</h3>
			<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
			<pre
				class="mt-2 overflow-x-auto rounded-lg bg-ergo-surface-sunken p-4"
				tabindex="0"
				role="region"
				aria-label="Code example"><code
					>import &#123; initOrientationExtended &#125; from '@ergoui/ergoui';

// Initialize (sets data-orientation-extended on &lt;html&gt;)
const cleanup = initOrientationExtended();

// Later: cleanup();</code
				></pre>
		</div>
		<div>
			<h3 class="font-medium">CSS Variants</h3>
			<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
			<pre
				class="mt-2 overflow-x-auto rounded-lg bg-ergo-surface-sunken p-4"
				tabindex="0"
				role="region"
				aria-label="Code example"><code
					>&lt;div class="portrait-primary:pb-32 landscape-primary:pr-32"&gt;
  Orientation-aware padding
&lt;/div&gt;</code
				></pre>
		</div>
	</div>
</section>
