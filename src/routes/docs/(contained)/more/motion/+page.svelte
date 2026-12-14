<svelte:head>
	<title>Motion | ErgoUI</title>
</svelte:head>

<header class="docs-page-header">
	<h1 class="docs-page-title">Motion</h1>
	<p class="docs-lede">
		A reader who asks for reduced motion gets it: every animation and transition finishes at once.
	</p>
</header>

<hr />

<section data-testid="reduced-motion-section">
	<h2>Reduced motion</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		Under <code>prefers-reduced-motion: reduce</code>, every element and its
		<code>::before</code> and <code>::after</code> take a 0.01ms animation and transition, and one
		iteration. They finish rather than vanish, so <code>animationend</code> still fires.
	</p>

	<div class="mb-12 rounded-lg border border-current/10 p-4">
		<div class="relative h-6 rounded-full bg-ergo-surface-sunken">
			<div
				class="duration-slow h-6 w-24 rounded-full bg-current transition-transform hover:translate-x-full"
				data-testid="motion-demo"
			></div>
		</div>
		<p class="mt-6 text-ergo-on-surface-muted">
			Hover the bar: it moves over <code>duration-slow</code>, 300ms, and at once under reduced
			motion.
		</p>
	</div>
</section>

<section>
	<h2>Bringing motion back</h2>
	<p>
		The stop is <code>!important</code> and outside every layer, so it beats ordinary rules, and any
		<code>!important</code> a page writes beats it. That is the way back for motion that carries
		information, such as a progress spinner. To opt out entirely, leave
		<code>@ergoui/ergoui/more/motion</code> out.
	</p>
</section>
