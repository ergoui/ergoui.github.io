<script>
	import { resolve } from '$app/paths';
	import { onMount } from 'svelte';

	let rootFontSize = $state(0);

	onMount(() => {
		function update() {
			rootFontSize = parseFloat(getComputedStyle(document.documentElement).fontSize);
		}
		update();
		window.addEventListener('resize', update);
		return () => window.removeEventListener('resize', update);
	});
</script>

<svelte:head>
	<title>Responsive rem | ErgoUI</title>
</svelte:head>

<header class="docs-page-header">
	<h1 class="docs-page-title">Responsive rem</h1>
	<p class="docs-lede">
		The x-height of body text is held at the same visual angle on every device tier, and
		<code class="font-mono">rem</code> is the x-height, so every length in rem holds its angle too.
	</p>
</header>

<section>
	<h2>The Problem</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		CSS has no access to viewing distance. We can't measure visual angle directly. But visual angle
		(degrees) is the true ergonomic unit — what matters is how large something appears to the eye,
		not its pixel size.
	</p>
	<h2>The Solution</h2>
	<p class="text-ergo-on-surface-muted">
		Infer device tier from screen resolution, give each tier an x-height, and set the root font-size
		to it. This makes <code class="font-mono">rem</code> a practical stand-in for degrees. The angle
		is the x-height of body text, 0.367&ndash;0.393&deg; (about 22.8 arcminutes), at the foot of the
		22&ndash;30 arcminutes the
		<strong>BSR/HFES 100-2026</strong> draft (Human Factors Engineering of Computer Workstations, &sect;4.9.1)
		gives body text: comfortable reading needs at least 22, and below 30 reading stays fast. Normally
		sighted readers choose about 0.21&deg; for themselves; the reserve above it is for everyone else.
	</p>
</section>

<section>
	<h2>Opt in</h2>
	<p class="text-ergo-on-surface-muted">
		It overrides the reader's font-size preference, so a page asks for it: put
		<code>ergo-yolo</code> on the root element, <code>&lt;html class="ergo-yolo"&gt;</code>. It
		comes with the whole library, or alone with <code>@ergoui/ergoui/core/responsive-rem</code>
		after
		<code>core/breakpoints</code>. Without it rem is the browser's, and ErgoUI's sizes keep their
		proportions but not their angles.
	</p>
</section>

<section>
	<h2>Scale</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		The x-height is one unit, <code class="font-mono">--ergo-responsive-rem-unit</code> (2 CSS px by default,
		four device pixels on a 2&times; display), times the tier's multiplier, 7 through 10. The root font-size
		is the x-height, so a rem is one x-height and the base step of the type scale is one rem. The distance
		is the one at which a typical device of the tier shows that x-height at 0.367&ndash;0.393&deg;.
	</p>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<div
		class="docs-table-scroll"
		tabindex="0"
		role="region"
		aria-label="x-height (the root font-size) and distance per tier"
	>
		<table class="w-full">
			<thead>
				<tr class="border-b">
					<th class="py-4 text-left">Tier</th>
					<th class="py-4 text-left">Multiplier</th>
					<th class="py-4 text-left">x-height = root (1rem)</th>
					<th class="py-4 text-left">Distance</th>
				</tr>
			</thead>
			<tbody>
				<tr class="border-b">
					<td class="py-4">Mobile</td>
					<td class="py-4 font-mono">&times;7</td>
					<td class="py-4 font-mono">14px</td>
					<td class="py-4">34&ndash;36cm, a phone</td>
				</tr>
				<tr class="border-b">
					<td class="py-4">Tablet</td>
					<td class="py-4 font-mono">&times;8</td>
					<td class="py-4 font-mono">16px</td>
					<td class="py-4">36&ndash;48cm, an iPad mini to an iPad Air</td>
				</tr>
				<tr class="border-b">
					<td class="py-4">Laptop</td>
					<td class="py-4 font-mono">&times;9</td>
					<td class="py-4 font-mono">18px</td>
					<td class="py-4">52&ndash;56cm, a 13&ndash;14" MacBook</td>
				</tr>
				<tr class="border-b">
					<td class="py-4">Desktop</td>
					<td class="py-4 font-mono">&times;10</td>
					<td class="py-4 font-mono">20px</td>
					<td class="py-4">56&ndash;62cm, a 15&ndash;16" MacBook; 81&ndash;86cm, a 24" 1080p</td>
				</tr>
				<tr>
					<td class="py-4">Desktop 4K</td>
					<td class="py-4 font-mono">&times;10</td>
					<td class="py-4 font-mono">20px</td>
					<td class="py-4">68&ndash;73cm, a 24&ndash;32" 2&times; display</td>
				</tr>
			</tbody>
		</table>
	</div>
</section>

<section>
	<h2>Key Ratio</h2>
	<p class="mb-4 text-ergo-on-surface-muted">
		<strong class="font-mono">1rem is the x-height: 0.367&ndash;0.393&deg;</strong>
	</p>
	<dl class="grid grid-cols-[auto_1fr] items-baseline gap-x-8 gap-y-2">
		<dt class="text-ergo-on-surface-muted">Portrait mobile width:</dt>
		<dd class="font-mono">~28rem &approx; 10&ndash;11&deg;</dd>
		<dt class="text-ergo-on-surface-muted">Body text max-width:</dt>
		<dd class="font-mono">54rem &approx; 19.6&ndash;21.0&deg; where it fits</dd>
	</dl>
	<p class="mt-8 text-ergo-on-surface-muted">
		The distances come from physical display width &divide; CSS pixel width on a typical device of
		each tier: the x-height in millimetres, and the distance at which it subtends the band. Against
		measurement, phones are held at 32&ndash;37cm (Bababekova 2011, Boccardo 2020) and desk monitors
		sit at 56&ndash;71cm in offices and studies (Gallagher 2021), with 75&ndash;83cm the draft's
		preferred range. The outlier is a low-density screen with a scaled CSS pixel: a 14" Windows
		laptop, 1920&times;1200 at 150%, needs 62&ndash;66cm. A reader at another distance sees another
		angle.
	</p>
	<p class="mt-4 text-ergo-on-surface-muted">
		Every pixel here is a CSS pixel; a 2&times; display draws each with two device pixels a side,
		and the millimetres per CSS pixel already include that. The line-length angle is <em>not</em>
		constant across tiers: 54rem is 19.6&ndash;21.0&deg; where it fits, and a phone or a tablet in portrait
		is narrower, so there the line is the screen.
	</p>
	<p class="mt-4 text-ergo-on-surface-muted">
		Retuned on 2026-12-05 from an x-height of 0.413&ndash;0.437&deg; (roots 32/36/40/44/44px),
		closer to the draft&rsquo;s 22 arcminutes. Retuned on 2026-12-04 before that: the unit was 1 CSS
		px, the roots 16/18/20/22/24px, and the x-height ~0.25&deg; at ordinary distances: the
		normal-sight baseline, below the draft's 22-arcminute floor. Before 2026-12-03 the root was
		16/20/24/28/32px, measured at ~0.55&deg;/rem at the same distances. From 2026-12-03 to
		2026-12-05 a rem was two x-heights, and the roots twice the x-height; it became one x-height on
		2026-12-05, which halved the root, doubled every number in rem, and moved no pixel.
	</p>
	<p class="mt-8 text-ergo-on-surface-muted">
		This replaces the traditional "60 character line length" rule with an angular-based approach
		that automatically adapts across devices.
	</p>
</section>

<section>
	<h2>Live Demo</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		Current root font-size, and so the x-height: <span
			class="font-mono font-bold text-ergo-on-surface"
		>
			{rootFontSize}px
		</span>
	</p>
	<p class="mb-8 text-ergo-on-surface-muted">
		These boxes are sized in <code class="font-mono">rem</code>. They should appear the same visual
		angle across device tiers at their typical viewing distances.
	</p>
	<div class="flex flex-col gap-4">
		<div
			class="flex h-[3rem] w-[10rem] max-w-full items-center justify-center rounded-lg bg-eigengrau-900 text-eigengrau-50"
		>
			10rem &times; 3rem
		</div>
		<div
			class="flex h-[3rem] w-[20rem] max-w-full items-center justify-center rounded-lg bg-eigengrau-700 text-eigengrau-50"
		>
			20rem &times; 3rem
		</div>
		<div
			class="flex h-[3rem] w-(--ergo-line-width) max-w-full items-center justify-center rounded-lg bg-eigengrau-500 text-white"
		>
			54rem &times; 3rem (the line width)
		</div>
	</div>
</section>

<p>
	See <a href={resolve('/docs/core/breakpoints')} class="font-bold hover:underline">breakpoints</a>
	for device tier thresholds and detection details.
</p>
