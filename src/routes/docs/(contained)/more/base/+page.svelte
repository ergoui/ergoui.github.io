<script>
	import DocsHead from '../../../DocsHead.svelte';
	import ScrollRegion from '../../../ScrollRegion.svelte';
	import { onMount } from 'svelte';

	const touchTargets = [
		{ token: '--ergo-touch-min', rem: '3.5rem', mobile: '49px', testid: 'touch-min' },
		{ token: '--ergo-touch-comfortable', rem: '4rem', mobile: '56px', testid: 'touch-comfortable' },
		{ token: '--ergo-touch-large', rem: '4.5rem', mobile: '63px', testid: 'touch-large' }
	];

	const durations = [
		{ name: 'instant', token: '--ergo-duration-instant', value: '0ms' },
		{ name: 'fast', token: '--ergo-duration-fast', value: '100ms' },
		{ name: 'normal', token: '--ergo-duration-normal', value: '200ms' },
		{ name: 'slow', token: '--ergo-duration-slow', value: '300ms' },
		{ name: 'slower', token: '--ergo-duration-slower', value: '500ms' }
	];

	const zLevels = [
		{ name: 'dropdown', token: '--ergo-z-dropdown', value: '1000', shade: 'bg-eigengrau-200' },
		{ name: 'sticky', token: '--ergo-z-sticky', value: '1100', shade: 'bg-eigengrau-300' },
		{ name: 'fixed', token: '--ergo-z-fixed', value: '1200', shade: 'bg-eigengrau-400' }
	];

	const utilities = [
		{
			name: 'ergo-ring',
			desc: 'The focus ring: a box-shadow, with a transparent outline that forced colours paints as the ring.'
		},
		{
			name: 'ergo-field',
			desc: 'The box a text field draws (input, textarea, select): the control border, at least a touch target tall.'
		},
		{ name: 'ergo-disabled', desc: 'The disabled look: half opacity and a not-allowed cursor.' },
		{
			name: 'ergo-inline-leading',
			desc: 'Half a rem less leading than the line, for a run in another face or box, so it does not grow the line.'
		},
		{
			name: 'ergo-dialog-surface',
			desc: 'A modal surface: raised, with a shadow, a transparent border for forced colours to draw, and the page behind dimmed and blurred.'
		},
		{
			name: 'ergo-scroll-lock',
			desc: 'Stops the page scrolling and keeps the scrollbar’s space, so nothing shifts.'
		}
	];

	let containerWidth = $state(0);

	/** Shows the box's width, and keeps it current as the window resizes. */
	function measure(node) {
		const update = () => (containerWidth = node.offsetWidth);
		update();
		window.addEventListener('resize', update);
		return () => window.removeEventListener('resize', update);
	}
	let safeAreaValues = $state({ top: '...', right: '...', bottom: '...', left: '...' });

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

<DocsHead
	title="Base"
	description="What more's units share, imported once before any of them: @ergoui/ergoui/more/base. Importing it changes no pixel; the units and the classes below draw with it."
/>

<header class="docs-page-header">
	<h1 class="docs-page-title">Base</h1>
	<p class="docs-lede">
		What more's units share, imported once before any of them: <code>
			@ergoui/ergoui/more/base
		</code>. Importing it changes no pixel; the units and the classes below draw with it.
	</p>
</header>

<hr />

<section>
	<h2>Touch targets</h2>
	<p class="mb-12 text-ergo-on-surface-muted">
		<code>--ergo-touch-min</code> is 3.5rem: 49px at mobile to 70px at desktop (computed from each
		tier's root), over the 44 CSS px of WCAG 2.5.5 Target Size (Enhanced), Level
		<strong>AAA</strong>, at every tier. Every control in more is a target at least this tall, a
		checkbox through its wrapping label.
		<code>--ergo-touch-comfortable</code> and <code>--ergo-touch-large</code> are for a page's own controls:
		nothing in the library reads them.
	</p>

	<div class="flex flex-wrap items-end gap-12">
		{#each touchTargets as target (target.testid)}
			<div class="flex flex-col items-center gap-4">
				<div
					class="flex items-center justify-center rounded-lg bg-eigengrau-800 font-medium text-white"
					style="width: var({target.token}); height: var({target.token})"
					data-testid={target.testid}
				>
					{target.rem}
				</div>
				<code class="text-ergo-on-surface-muted">{target.token}</code>
				<span class="text-ergo-on-surface-muted">{target.mobile} at mobile</span>
			</div>
		{/each}
	</div>
</section>

<section>
	<h2>Line width</h2>
	<p class="mb-8">
		<code>ergo-container</code> caps content at <code>--ergo-line-width</code>, 54rem:
		19.6&ndash;21.0° of visual angle wherever it fits, at the distances the calibration gives each
		device. Where the screen is narrower, the line is the screen. No reading study states line
		length in degrees, so the angle is ErgoUI's own framing, not a cited optimum. The narrower lines
		below are computed from the line's angles.
	</p>

	<div {@attach measure} class="mx-auto mb-12 ergo-container rounded-lg bg-ergo-surface-sunken p-4">
		<p class="mb-4">
			<strong>Container width:</strong>
			<span class="font-mono">{containerWidth}px</span>
		</p>
		<p class="text-ergo-on-surface-muted">
			This box uses <code>ergo-container</code>: it fills a narrower screen, and caps at 54rem.
		</p>
	</div>

	<!-- Every width here sits inside the docs shell, which is itself the line
	     width, so the comparison stops at it. -->
	<div class="mb-12 space-y-8">
		<div>
			<p class="mb-2 font-medium text-ergo-on-surface-muted">24rem (8.8&ndash;9.4°)</p>
			<div class="max-w-[24rem] rounded-lg bg-ergo-surface-sunken p-6">
				<p>
					Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt
					ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation
					ullamco laboris.
				</p>
			</div>
		</div>
		<div>
			<p class="mb-2 font-medium text-ergo-on-surface-muted">36rem (13.1&ndash;14.1°)</p>
			<div class="max-w-[36rem] rounded-lg bg-current/10 p-6">
				<p>
					Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt
					ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation
					ullamco laboris.
				</p>
			</div>
		</div>
		<div>
			<p class="mb-2 font-medium text-ergo-on-surface-muted">
				54rem, <code>--ergo-line-width</code> (19.6&ndash;21.0°)
			</p>
			<div class="max-w-(--ergo-line-width) rounded-lg bg-current/20 p-6">
				<p>
					Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt
					ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation
					ullamco laboris.
				</p>
			</div>
		</div>
	</div>

	<p>
		The per-tier container widths are for a page's own layouts: <code>ergo-container</code> does not read
		them.
	</p>
	<ScrollRegion label="Container variables">
		<table class="w-full">
			<thead>
				<tr class="border-b">
					<th class="py-4 text-left">Variable</th>
					<th class="py-4 text-left">Value</th>
					<th class="py-4 text-left">Use</th>
				</tr>
			</thead>
			<tbody>
				<tr class="border-b">
					<td class="py-4 font-mono">--ergo-line-width</td>
					<td class="py-4 font-mono">54rem</td>
					<td class="py-4">The reading line, at every tier</td>
				</tr>
				<tr class="border-b">
					<td class="py-4 font-mono">--ergo-container-tablet</td>
					<td class="py-4 font-mono">54rem</td>
					<td class="py-4">Tablet: the line width</td>
				</tr>
				<tr class="border-b">
					<td class="py-4 font-mono">--ergo-container-laptop</td>
					<td class="py-4 font-mono">54rem</td>
					<td class="py-4">Laptop: the line width</td>
				</tr>
				<tr class="border-b">
					<td class="py-4 font-mono">--ergo-container-desktop</td>
					<td class="py-4 font-mono">62rem</td>
					<td class="py-4">Desktop: wider, for more than a column of text</td>
				</tr>
				<tr>
					<td class="py-4 font-mono">--ergo-container-desktop-4k</td>
					<td class="py-4 font-mono">62rem</td>
					<td class="py-4">Desktop 4K: as desktop</td>
				</tr>
			</tbody>
		</table>
	</ScrollRegion>
</section>

<section>
	<h2>Shared utilities</h2>
	<p>
		A group of declarations several element units must keep identical is a utility, applied by each
		unit and never copied. They are classes too, so a page without the element units can give one
		element a default's look.
	</p>
	<dl>
		{#each utilities as utility (utility.name)}
			<dt><code>{utility.name}</code></dt>
			<dd>{utility.desc}</dd>
		{/each}
	</dl>
	<div class="flex flex-wrap items-center gap-8">
		<input class="ergo-field" aria-label="A field drawn by ergo-field" placeholder="ergo-field" />
		<button class="ergo-field ergo-disabled" disabled>ergo-disabled</button>
	</div>
	<p>
		Base also holds the screen-reader utilities (<code>ergo-sr-only</code>,
		<code>ergo-not-sr-only</code>, <code>ergo-not-sr-only-focus</code>) and the corner radii,
		<code>--ergo-radius-xs</code>
		to <code>-lg</code>, on the grid.
	</p>
</section>

<section>
	<h2>Durations</h2>
	<p class="mb-12 text-ergo-on-surface-muted">
		Timing for transitions and animations, which the controls run on. Under reduced motion every one
		is 0ms. Tailwind takes one as <code>duration-(--ergo-duration-fast)</code>. Hover over a row to
		see its transition.
	</p>

	<div class="space-y-8">
		{#each durations as duration (duration.name)}
			<div
				class="group flex flex-wrap items-center gap-x-8 gap-y-4 rounded-lg border border-current/10 p-6"
				data-testid="duration-{duration.name}"
			>
				<code class="w-96 max-w-full shrink-0 text-ergo-on-surface-muted">{duration.token}</code>
				<span class="w-32 shrink-0 font-medium text-ergo-on-surface">{duration.value}</span>
				<div class="relative min-w-32 grow">
					<div class="h-4 rounded-full bg-ergo-surface-sunken">
						<div
							class="h-4 w-16 rounded-full bg-current group-hover:translate-x-full"
							style="transition: transform var({duration.token}) ease"
						></div>
					</div>
				</div>
			</div>
		{/each}
	</div>
</section>

<section>
	<h2>Stacking</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		Three levels, 1000 to 1200, so a page's chrome agrees on an order. Nothing in the library reads
		them. No levels for modals, popovers or tooltips: those belong in the top layer (a
		<code>&lt;dialog&gt;</code> opened with <code>showModal()</code>, the <code>popover</code>
		attribute), which paints above every z-index and cannot be ordered against it.
	</p>

	<!-- Sized to the cascade, not a fixed height, which suits only one count of
	     levels. -->
	<div class="relative" style="height: {(zLevels.length - 1) * 40 + 56}px">
		{#each zLevels as level, i (level.name)}
			<div
				class="{level.shade} absolute flex items-center rounded-2xl px-8 py-6 shadow-md"
				style="
							z-index: var({level.token});
							top: {i * 40}px;
							left: {i * 48}px;
							right: {(zLevels.length - 1 - i) * 48}px;
						"
				data-testid="z-{level.name}"
			>
				<code class="text-eigengrau-900">
					{level.token}: {level.value}
				</code>
			</div>
		{/each}
	</div>
</section>

<section data-testid="safe-area-section">
	<h2>Safe areas</h2>
	<p class="mb-12 text-ergo-on-surface-muted">
		<code>--safe-area-inset-*</code> are <code>env(safe-area-inset-*)</code> with a
		<code>0px</code> fallback: 0px on a desktop, the real insets on a device with a notch or a home indicator.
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
</section>
