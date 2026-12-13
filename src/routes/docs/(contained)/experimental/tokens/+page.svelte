<script>
	const touchTargets = [
		{ name: 'touch-min', token: '--ergo-touch-min', size: '3.5rem (49px)', testid: 'touch-min' },
		{
			name: 'touch-comfortable',
			token: '--ergo-touch-comfortable',
			size: '4rem (56px)',
			testid: 'touch-comfortable'
		},
		{
			name: 'touch-large',
			token: '--ergo-touch-large',
			size: '4.5rem (63px)',
			testid: 'touch-large'
		}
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
</script>

<svelte:head>
	<title>Design Tokens | ErgoUI</title>
</svelte:head>

<header class="docs-page-header">
	<h1 class="docs-page-title">Design Tokens</h1>
	<p class="docs-lede">
		Ergonomic design tokens defined in
		<code>tokens.css</code> — touch targets, motion, focus ring, z-index scale.
	</p>
</header>

<section>
	<h2>Touch Targets</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		<code class="rounded-lg bg-ergo-surface-sunken px-2">--ergo-touch-min</code> is seven grid
		steps, 49px at mobile, over the 44px of WCAG 2.5.5 Target Size (Enhanced) — Level
		<strong>AAA</strong>. The Level AA criterion is 2.5.8 Target Size (Minimum) at 24&times;24. This
		page previously called 44px "the WCAG AA minimum", which understated the level it meets.
	</p>
	<p class="mb-12 text-ergo-on-surface-muted">
		Both spec figures are in CSS pixels while these tokens are in rem, so they scale with the device
		tier (49px mobile through 70px at desktop and 4K) and stay above the spec figure at every tier.
		<code class="rounded-lg bg-ergo-surface-sunken px-2">--ergo-touch-comfortable</code> and
		<code class="rounded-lg bg-ergo-surface-sunken px-2">--ergo-touch-large</code> are consumer-facing
		guidance — nothing in the library reads them.
	</p>

	<div class="flex flex-wrap items-end gap-12">
		{#each touchTargets as target (target.testid)}
			<div class="flex flex-col items-center gap-4">
				<div
					class="flex items-center justify-center rounded-lg bg-eigengrau-800 font-medium text-white"
					style="width: var({target.token}); height: var({target.token})"
					data-testid={target.testid}
				>
					{target.size.split(' ')[0]}
				</div>
				<code class="text-ergo-on-surface-muted">{target.token}</code>
				<span class="text-ergo-on-surface-muted">{target.size}</span>
			</div>
		{/each}
	</div>
</section>

<section>
	<h2>Motion Durations</h2>
	<p class="mb-12 text-ergo-on-surface-muted">
		Physics-based timing tokens for transitions and animations. Hover over each row to see the
		transition in action.
	</p>

	<div class="space-y-8">
		{#each durations as duration (duration.name)}
			<div
				class="flex flex-wrap items-center gap-x-8 gap-y-4 rounded-lg border border-current/10 p-6"
				data-testid="duration-{duration.name}"
			>
				<code class="w-96 max-w-full shrink-0 text-ergo-on-surface-muted">{duration.token}</code>
				<span class="w-32 shrink-0 font-medium text-ergo-on-surface">{duration.value}</span>
				<div class="relative min-w-32 grow">
					<div class="h-4 rounded-full bg-ergo-surface-sunken">
						<div
							class="h-4 w-16 rounded-full bg-current hover:translate-x-full"
							style="transition: transform var({duration.token}) ease"
						></div>
					</div>
				</div>
			</div>
		{/each}
	</div>

	<div class="mt-12 rounded-lg bg-ergo-surface-sunken p-4">
		<p class="text-ergo-on-surface">
			<strong>Reduced motion:</strong> Users with
			<code class="rounded-lg bg-current/10 px-2">prefers-reduced-motion: reduce</code>
			will see all durations set to 0ms, making transitions instant.
		</p>
	</div>
</section>

<section>
	<h2>Focus Ring</h2>
	<p class="mb-12 text-ergo-on-surface-muted">
		Focus indicators use <code class="rounded-lg bg-ergo-surface-sunken px-2">box-shadow</code>
		instead of
		<code class="rounded-lg bg-ergo-surface-sunken px-2">outline</code>
		for precise control. Press
		<kbd class="rounded-lg border border-current/20 bg-ergo-surface px-3 py-1">Tab</kbd> to see focus
		rings on each element below.
	</p>

	<div class="mb-12 flex flex-wrap items-center gap-8">
		<button
			class="rounded-lg bg-eigengrau-800 px-8 py-4 text-white"
			data-testid="focus-ring-button"
		>
			Button
		</button>
		<input
			type="text"
			placeholder="Text input"
			class="rounded-lg border border-current/20 px-6 py-4"
			data-testid="focus-ring-input"
		/>
		<a href="#focus" class="underline" data-testid="focus-ring-link"> A link element </a>
	</div>

	<div class="mt-8 rounded-lg bg-ergo-surface p-4">
		<p class="mb-4 font-medium text-ergo-on-surface-muted">Focus ring token values:</p>
		<div class="space-y-2">
			<div class="flex gap-4">
				<code class="text-ergo-on-surface-muted">--ergo-ring-width:</code>
				<span class="text-ergo-on-surface">2px</span>
			</div>
			<div class="flex gap-4">
				<code class="text-ergo-on-surface-muted">--ergo-ring-offset:</code>
				<span class="text-ergo-on-surface">2px</span>
			</div>
			<div class="flex gap-4">
				<code class="text-ergo-on-surface-muted">--ergo-ring-color:</code>
				<span class="text-ergo-on-surface">currentColor</span>
			</div>
			<div class="flex gap-4">
				<code class="text-ergo-on-surface-muted">--ergo-ring-offset-color:</code>
				<span class="text-ergo-on-surface">Canvas (system color)</span>
			</div>
		</div>
	</div>

	<div class="mt-8 rounded-lg bg-ergo-surface-sunken p-4">
		<p class="text-ergo-on-surface">
			<strong>Canvas does not adapt to OS dark mode here.</strong> A system color resolves against
			the element's <code class="rounded-lg bg-current/10 px-2">color-scheme</code>, and
			<code class="rounded-lg bg-current/10 px-2">theme.css</code> declares
			<code class="rounded-lg bg-current/10 px-2">light</code> — deliberately, since
			<code class="rounded-lg bg-current/10 px-2">light dark</code> would opt every consumer page into
			UA dark rendering before the semantic token layer exists. Correct for a light-only library; it becomes
			adaptive in Phase 2.
		</p>
		<p class="mt-4 text-ergo-on-surface">
			<strong>Keyboard only:</strong> Focus rings appear on
			<code class="rounded-lg bg-current/10 px-2">:focus-visible</code>, not
			<code class="rounded-lg bg-current/10 px-2">:focus</code>. Mouse clicks do not trigger the
			ring.
		</p>
	</div>
</section>

<section>
	<h2>Z-Index Scale</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		Predictable stacking contexts from 1000 to 1200 in increments of 100. Higher values appear on
		top. Nothing in the library consumes these — they exist so Phase 3 components and consumer
		chrome agree on an order.
	</p>
	<p class="mb-12 text-ergo-on-surface-muted">
		The scale used to run to 1600, adding <code>modal-backdrop</code>, <code>modal</code>,
		<code>popover</code> and <code>tooltip</code>. Those four were removed in Phase 0. All three of
		those patterns belong in the <strong>top layer</strong> — <code>&lt;dialog&gt;</code> with
		<code>showModal()</code>, and the <code>popover</code> attribute — which paints above the entire
		z-index space and cannot be ordered against it. Offering z-index tokens for them invited
		consumers to solve a stacking problem the platform had already taken out of their hands.
		<code>ergo-dialog</code> is built on the top layer, so the library would never have used them.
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
