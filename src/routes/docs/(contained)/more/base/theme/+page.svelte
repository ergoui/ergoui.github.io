<script>
	import { onMount } from 'svelte';

	let safeAreaValues = $state({
		top: '...',
		right: '...',
		bottom: '...',
		left: '...'
	});

	onMount(() => {
		const style = getComputedStyle(document.documentElement);
		safeAreaValues = {
			top: style.getPropertyValue('--safe-area-inset-top').trim() || '0px',
			right: style.getPropertyValue('--safe-area-inset-right').trim() || '0px',
			bottom: style.getPropertyValue('--safe-area-inset-bottom').trim() || '0px',
			left: style.getPropertyValue('--safe-area-inset-left').trim() || '0px'
		};
	});
</script>

<svelte:head>
	<title>Theme | ErgoUI</title>
</svelte:head>

<header class="docs-page-header">
	<h1 class="docs-page-title">Theme</h1>
	<p class="docs-lede">
		Tailwind theme mappings and base styles defined in <code>theme.css</code> — safe area insets, font
		smoothing, focus ring fallback, reduced motion.
	</p>
</header>

<section data-testid="safe-area-section">
	<h2>Safe Area Insets</h2>
	<p class="mb-12 text-ergo-on-surface-muted">
		CSS variables mapped from <code class="rounded-lg bg-ergo-surface-sunken px-2">
			env(safe-area-inset-*)
		</code>
		with <code class="rounded-lg bg-ergo-surface-sunken px-2">0px</code> fallback. On desktop these resolve
		to 0px; on notched devices they reflect actual inset values.
	</p>

	<div class="mb-12 grid grid-cols-2 gap-8" data-testid="safe-area-values">
		<div class="rounded-lg border border-current/10 p-6">
			<code class="text-ergo-on-surface-muted">--safe-area-inset-top</code>
			<p class="mt-2 font-medium text-ergo-on-surface" data-testid="safe-area-top">
				{safeAreaValues.top}
			</p>
		</div>
		<div class="rounded-lg border border-current/10 p-6">
			<code class="text-ergo-on-surface-muted">--safe-area-inset-right</code>
			<p class="mt-2 font-medium text-ergo-on-surface" data-testid="safe-area-right">
				{safeAreaValues.right}
			</p>
		</div>
		<div class="rounded-lg border border-current/10 p-6">
			<code class="text-ergo-on-surface-muted">--safe-area-inset-bottom</code>
			<p class="mt-2 font-medium text-ergo-on-surface" data-testid="safe-area-bottom">
				{safeAreaValues.bottom}
			</p>
		</div>
		<div class="rounded-lg border border-current/10 p-6">
			<code class="text-ergo-on-surface-muted">--safe-area-inset-left</code>
			<p class="mt-2 font-medium text-ergo-on-surface" data-testid="safe-area-left">
				{safeAreaValues.left}
			</p>
		</div>
	</div>

	<!-- Visual box showing insets -->
	<div
		class="relative mx-auto h-48 w-64 max-w-full rounded-lg border-2 border-dashed border-current/20"
	>
		<div class="absolute inset-0 flex items-center justify-center text-ergo-on-surface-muted">
			Device screen
		</div>
		<!-- Top inset -->
		<div
			class="absolute inset-x-0 top-0 flex items-center justify-center bg-ergo-surface-sunken text-ergo-on-surface-muted"
			style="height: max(16px, var(--safe-area-inset-top))"
		>
			top: {safeAreaValues.top}
		</div>
		<!-- Bottom inset -->
		<div
			class="absolute inset-x-0 bottom-0 flex items-center justify-center bg-ergo-surface-sunken text-ergo-on-surface-muted"
			style="height: max(16px, var(--safe-area-inset-bottom))"
		>
			bottom: {safeAreaValues.bottom}
		</div>
		<!-- Left inset -->
		<div
			class="absolute inset-y-0 left-0 flex items-center justify-center bg-ergo-surface-sunken text-ergo-on-surface-muted [writing-mode:vertical-rl]"
			style="width: max(16px, var(--safe-area-inset-left))"
		>
			left
		</div>
		<!-- Right inset -->
		<div
			class="absolute inset-y-0 right-0 flex items-center justify-center bg-ergo-surface-sunken text-ergo-on-surface-muted [writing-mode:vertical-rl]"
			style="width: max(16px, var(--safe-area-inset-right))"
		>
			right
		</div>
	</div>
</section>

<section data-testid="base-styles-section">
	<h2>Base Styles</h2>
	<p class="mb-12 text-ergo-on-surface-muted">
		Set on the whole page, by
		<code class="rounded-lg bg-ergo-surface-sunken px-2">@ergoui/ergoui/extra/colors</code> and Tailwind's
		preflight.
	</p>

	<div class="space-y-8">
		<div class="rounded-lg border border-current/10 p-4">
			<h3 class="mb-4 font-semibold text-ergo-on-surface">Font Smoothing</h3>
			<p class="text-ergo-on-surface-muted">
				<code class="rounded-lg bg-ergo-surface-sunken px-2">
					-webkit-font-smoothing: antialiased
				</code>
				and
				<code class="rounded-lg bg-ergo-surface-sunken px-2">
					-moz-osx-font-smoothing: grayscale
				</code>
				on <code class="rounded-lg bg-ergo-surface-sunken px-2">html</code> draw text at the face's
				own weight on macOS. Without them Chromium and WebKit thicken the strokes: by 18% and 13%
				for light text on a dark ground, and by about 10% for dark text on a light one (measured at
				2×). Firefox draws the same either way, and other platforms ignore both. To opt out, set
				them back to
				<code class="rounded-lg bg-ergo-surface-sunken px-2">auto</code> on an element.
			</p>
		</div>

		<div class="rounded-lg border border-current/10 p-4" data-testid="box-sizing-demo">
			<h3 class="mb-4 font-semibold text-ergo-on-surface">Box Sizing</h3>
			<p class="text-ergo-on-surface-muted">
				This div has <code class="rounded-lg bg-ergo-surface-sunken px-2">
					data-testid="box-sizing-demo"
				</code>. Tailwind sets
				<code class="rounded-lg bg-ergo-surface-sunken px-2">box-sizing: border-box</code>
				globally so padding does not expand element dimensions.
			</p>
		</div>
	</div>
</section>

<section data-testid="focus-ring-demo">
	<h2>Focus Ring Fallback</h2>
	<p class="mb-12 text-ergo-on-surface-muted">
		A global <code class="rounded-lg bg-ergo-surface-sunken px-2">:where(:focus-visible)</code> rule
		provides a focus ring fallback using
		<code class="rounded-lg bg-ergo-surface-sunken px-2">box-shadow</code>. The
		<code class="rounded-lg bg-ergo-surface-sunken px-2">:where()</code> wrapper gives zero
		specificity so any component-level or form-level rule wins automatically. Press
		<kbd class="rounded-lg border border-current/20 bg-ergo-surface px-3 py-1">Tab</kbd> to cycle through
		the elements below.
	</p>

	<div class="mb-12 flex flex-wrap items-center gap-8">
		<button
			class="rounded-lg bg-ergo-on-surface px-8 py-4 text-ergo-surface"
			data-testid="theme-focus-button"
		>
			Button
		</button>
		<input
			type="text"
			placeholder="Text input"
			class="rounded-lg border border-current/20 px-6 py-4"
			data-testid="theme-focus-input"
		/>
		<a href="#focus-test" class="underline" data-testid="theme-focus-link"> A link element </a>
	</div>

	<div class="mt-8 rounded-lg bg-ergo-surface p-4">
		<p class="mb-4 font-medium text-ergo-on-surface-muted">How the fallback works:</p>
		<ul class="space-y-2 text-ergo-on-surface-muted">
			<li>
				<code class="rounded-lg bg-ergo-surface-sunken px-2">outline: … transparent</code> replaces the
				browser default outline. It is invisible, except under forced colours, which removes every box-shadow
				and paints outlines in a system colour — there it is the ring
			</li>
			<li>
				<code class="rounded-lg bg-ergo-surface-sunken px-2">box-shadow: var(--ergo-ring)</code> renders
				the focus ring
			</li>
			<li>
				Zero specificity via <code class="rounded-lg bg-ergo-surface-sunken px-2">:where()</code>
				ensures component rules always win
			</li>
			<li>Form controls in forms.css define their own focus-visible rules</li>
		</ul>
	</div>
</section>

<section data-testid="reduced-motion-section">
	<h2>Reduced Motion</h2>
	<p class="mb-12 text-ergo-on-surface-muted">
		When <code class="rounded-lg bg-ergo-surface-sunken px-2">prefers-reduced-motion: reduce</code> is
		active, all animations and transitions are effectively disabled.
	</p>

	<div class="mb-12 rounded-lg border border-current/10 p-4">
		<h3 class="mb-6 font-semibold text-ergo-on-surface">Animation demo (hover the bar)</h3>
		<div class="relative h-6 rounded-full bg-ergo-surface-sunken">
			<div
				class="duration-slow h-6 w-24 rounded-full bg-current transition-transform hover:translate-x-full"
				data-testid="motion-demo"
			></div>
		</div>
		<p class="mt-6 text-ergo-on-surface-muted">
			The bar above uses <code class="rounded-lg bg-ergo-surface-sunken px-2">duration-slow</code> (300ms).
			With reduced motion enabled, it moves instantly.
		</p>
	</div>

	<div class="rounded-lg bg-ergo-surface-sunken p-4">
		<p class="text-ergo-on-surface">
			<strong>What the media query does:</strong> Inside
			<code class="rounded-lg bg-current/10 px-2">@media (prefers-reduced-motion: reduce)</code>,
			all elements (including <code class="rounded-lg bg-current/10 px-2">::before</code> and
			<code class="rounded-lg bg-current/10 px-2">::after</code>) get:
		</p>
		<ul class="mt-4 space-y-2 text-ergo-on-surface">
			<li>
				<code class="rounded-lg bg-current/10 px-2">animation-duration: 0.01ms !important</code>
			</li>
			<li>
				<code class="rounded-lg bg-current/10 px-2">animation-iteration-count: 1 !important</code>
			</li>
			<li>
				<code class="rounded-lg bg-current/10 px-2">transition-duration: 0.01ms !important</code>
			</li>
		</ul>
		<p class="mt-4 text-ergo-on-surface">
			This ensures animations complete instantly rather than being removed entirely, so
			<code class="rounded-lg bg-current/10 px-2">animationend</code> events still fire.
		</p>
	</div>
</section>

<section data-testid="duration-mappings-section">
	<h2>Duration Mappings</h2>
	<p class="mb-12 text-ergo-on-surface-muted">
		The <code class="rounded-lg bg-ergo-surface-sunken px-2">@theme</code> block maps ErgoUI motion tokens
		to Tailwind duration utilities.
	</p>

	<div class="space-y-6">
		<div class="flex flex-wrap items-center gap-x-8 rounded-lg border border-current/10 p-6">
			<code class="w-80 max-w-full shrink-0 text-ergo-on-surface-muted">--duration-fast</code>
			<span class="text-ergo-on-surface">var(--ergo-duration-fast) = 100ms</span>
		</div>
		<div class="flex flex-wrap items-center gap-x-8 rounded-lg border border-current/10 p-6">
			<code class="w-80 max-w-full shrink-0 text-ergo-on-surface-muted">--duration-normal</code>
			<span class="text-ergo-on-surface">var(--ergo-duration-normal) = 200ms</span>
		</div>
		<div class="flex flex-wrap items-center gap-x-8 rounded-lg border border-current/10 p-6">
			<code class="w-80 max-w-full shrink-0 text-ergo-on-surface-muted">--duration-slow</code>
			<span class="text-ergo-on-surface">var(--ergo-duration-slow) = 300ms</span>
		</div>
	</div>
</section>
