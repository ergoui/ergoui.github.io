<script>
	import DocsHead from '../../../../DocsHead.svelte';
	import ScrollRegion from '../../../../ScrollRegion.svelte';
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import { oklabDistance, oklchLuminance, parseOklch } from '../../../../measured-color.js';

	const HUES = [30, 60, 90, 120, 135, 150, 165, 195, 225, 255, 300, 345];
	const STOPS = ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'];
	const ROLES = [
		{ role: 'accent', hue: 255, colour: 'blue' },
		{ role: 'danger', hue: 30, colour: 'red' },
		{ role: 'warning', hue: 60, colour: 'orange' },
		{ role: 'success', hue: 150, colour: 'green' },
		{ role: 'info', hue: 225, colour: 'sky' }
	];
	const roleOf = (hue) => ROLES.find((r) => r.hue === hue)?.role;

	/** The stops that carry text (300 dark, 600 light) and the vivid middle. */
	const MEANINGFUL = ['300', '500', '600'];
	const JND = 0.02;

	/**
	 * Measured from the custom properties in effect, so on a P3 screen these are
	 * the P3 values and on an sRGB screen the sRGB ones.
	 * @type {{ wide: boolean, worst: number, gaps: number[] } | null}
	 */
	let measured = $state(null);

	onMount(() => {
		const root = getComputedStyle(document.documentElement);
		const read = (name) => parseOklch(root.getPropertyValue(name));
		let worst = 0;
		for (const stop of STOPS) {
			const target = oklchLuminance(read(`--color-eigengrau-${stop}`));
			for (const hue of HUES) {
				worst = Math.max(
					worst,
					Math.abs(oklchLuminance(read(`--ergo-hue-${hue}-${stop}`)) / target - 1)
				);
			}
		}
		const gaps = HUES.map((hue, i) => {
			const next = HUES[(i + 1) % HUES.length];
			return (
				Math.min(
					...MEANINGFUL.map((stop) =>
						oklabDistance(read(`--ergo-hue-${hue}-${stop}`), read(`--ergo-hue-${next}-${stop}`))
					)
				) / JND
			);
		});
		measured = { wide: matchMedia('(color-gamut: p3)').matches, worst, gaps };
	});

	const closest = $derived(measured ? Math.min(...measured.gaps) : 0);
	const closestPair = $derived.by(() => {
		if (!measured) return '';
		const i = measured.gaps.indexOf(closest);
		return `${HUES[i]}° and ${HUES[(i + 1) % HUES.length]}°`;
	});

	const usage = `/* Tailwind utilities: the angle is the name */
.bg-ergo-hue-255-600 { }
.text-ergo-hue-30-300 { }

/* CSS custom properties */
color: var(--ergo-hue-150-600);

/* For a role, use the token, not the stop */
color: var(--ergo-danger);
background: var(--ergo-warning-surface);`;
</script>

<DocsHead
	title="Hue Families"
	description="Twelve colour families on the 15° grid. Each holds one hue from 50 to 950, and every stop is as light as the same eigengrau stop, so every contrast ratio measured for eigengrau holds for every family."
/>

<header class="docs-page-header">
	<h1 class="docs-page-title">Hue Families</h1>
	<p class="docs-lede">
		Twelve colour families on the 15° grid. Each holds one hue from 50 to 950, and every stop is as
		light as the same eigengrau stop, so every contrast ratio measured for eigengrau holds for every
		family.
	</p>
</header>

<hr />

<section data-testid="hue-ramps">
	<h2>The Ramps</h2>
	<p class="mb-12 text-ergo-on-surface-muted">
		Rows are OKLCH hues, columns are stops. From 300 to 950 each colour carries as much chroma as
		the screen can show; 50 to 200 are capped so they stay paper. On a Display P3 screen the colours
		come from the wider gamut, and an sRGB screen gets its own values, equally light.
		{#if measured}
			<span data-testid="measured-ramps">
				Measured here: your screen is using the <strong>{measured.wide ? 'P3' : 'sRGB'}</strong>
				values, and every stop's luminance is within {Math.max(measured.worst * 100, 0.01).toFixed(
					2
				)}% of its eigengrau stop.
			</span>
		{/if}
	</p>

	<ScrollRegion label="The Ramps">
		<table class="w-full table-fixed border-separate border-spacing-1 font-mono">
			<thead>
				<tr>
					<th scope="col" class="w-28 p-0 pb-2 text-left font-normal text-ergo-on-surface-muted">
						hue
					</th>
					{#each STOPS as stop (stop)}
						<th scope="col" class="p-0 pb-2 font-normal text-ergo-on-surface-muted">{stop}</th>
					{/each}
				</tr>
			</thead>
			<tbody>
				<tr>
					<th scope="row" class="p-0 text-left font-normal text-ergo-on-surface-muted">grey</th>
					{#each STOPS as stop (stop)}
						<td class="p-0">
							<div class="h-12 rounded-lg" style="background-color: var(--eigengrau-{stop})">
								<span class="ergo-sr-only">eigengrau-{stop}</span>
							</div>
						</td>
					{/each}
				</tr>
				{#each HUES as hue (hue)}
					<tr>
						<th scope="row" class="p-0 text-left font-normal whitespace-nowrap">
							{hue}°
							{#if roleOf(hue)}<span class="block text-ergo-on-surface-muted">
									{roleOf(hue)}
								</span>{/if}
						</th>
						{#each STOPS as stop (stop)}
							<td class="p-0">
								<div
									class="h-12 rounded-lg"
									style="background-color: var(--ergo-hue-{hue}-{stop})"
									data-testid="hue-{hue}-{stop}"
								>
									<span class="ergo-sr-only">ergo-hue-{hue}-{stop}</span>
								</div>
							</td>
						{/each}
					</tr>
				{/each}
			</tbody>
		</table>
	</ScrollRegion>
</section>

<section>
	<h2>The Roles</h2>
	<p class="mb-12 text-ergo-on-surface-muted">
		Five families carry a role. Text uses 600 in light and 300 in dark, the stops that clear 4.5:1
		on every surface of their scheme. A tinted panel uses 100 in light and 900 in dark, as light as
		the surfaces it sits among. Use the tokens; they switch with the scheme. The
		<a href={resolve('/docs/extra/colors/semantic')}>semantic tokens</a> page measures them in light,
		dark and system.
	</p>
	<ScrollRegion label="The Roles">
		<table class="w-full">
			<thead>
				<tr class="border-b border-current/10 text-left">
					<th scope="col" class="py-4">Token</th>
					<th scope="col" class="py-4">Hue</th>
					<th scope="col" class="py-4">Light</th>
					<th scope="col" class="py-4">Dark</th>
				</tr>
			</thead>
			<tbody>
				{#each ROLES as { role, hue, colour } (role)}
					<tr class="border-b border-current/10">
						<td class="py-4 font-mono">--ergo-{role}</td>
						<td class="py-4">{hue}° {colour}</td>
						<td class="py-4">
							<span
								class="mr-2 inline-block size-6 rounded-full align-middle"
								style="background-color: var(--ergo-hue-{hue}-600)"
							></span>
							<span class="font-mono">600</span>
						</td>
						<td class="py-4">
							<span
								class="mr-2 inline-block size-6 rounded-full align-middle"
								style="background-color: var(--ergo-hue-{hue}-300)"
							></span>
							<span class="font-mono">300</span>
						</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</ScrollRegion>
	<p class="mt-8 text-ergo-on-surface-muted">
		Each role also has <code>--ergo-on-&lt;role&gt;</code> for text on a filled role and
		<code>--ergo-&lt;role&gt;-surface</code> for a tinted panel. Warning is orange, not amber, because
		with danger at 30° an amber warning leaves no room for an orange in the set. Info is sky, not teal,
		because teal sits too close to success.
	</p>
</section>

<section data-testid="hue-neighbours">
	<h2>Neighbours</h2>
	<p class="mb-12 text-ergo-on-surface-muted">
		The families sit on the 15° grid, but not at every step. Each family shares eigengrau's
		lightness at every stop, so neighbours differ only in hue, and a 15° step is a large visible
		change in the greens and almost none between blue and violet. The twelve kept are the set whose
		closest neighbours are as distinct as possible, with the steps as even as possible and the hues
		of accent, danger, warning and success included. Under each swatch: the gap to the next family,
		in just-noticeable differences, at whichever of 300, 500 and 600 is closest.
	</p>
	{#each ['600', '300'] as stop (stop)}
		<p class="mb-2 font-medium">
			{stop === '600' ? '600, text in light' : '300, text in dark'}
		</p>
		<div class="mb-8 grid grid-cols-12 gap-1">
			{#each HUES as hue, i (hue)}
				<div class="flex min-w-0 flex-col items-center gap-2">
					<div class="h-16 w-full" style="background-color: var(--ergo-hue-{hue}-{stop})"></div>
					<span class="font-mono text-ergo-on-surface-muted">{hue}°</span>
					<span class="font-mono" data-testid="gap-{stop}-{hue}">
						{measured ? measured.gaps[i].toFixed(1) : '…'}
					</span>
				</div>
			{/each}
		</div>
	{/each}
	<p class="text-ergo-on-surface-muted">
		{#if measured}
			The closest pair is {closestPair}, {closest.toFixed(2)} noticeable differences apart on your screen.
		{/if}
		Not all twenty-four steps, because neighbours closer than one noticeable difference look the same
		side by side: two pairs in P3, both between blue and violet, and seven in sRGB (computed with the
		generator's solver).
	</p>
</section>

<section>
	<h2>What to Know</h2>
	<ul class="text-ergo-on-surface-muted">
		<li>
			<strong class="text-ergo-on-surface">Colour is never the only signal.</strong> Under red-green colour
			blindness, the warm half of the set collapses toward olive and danger, warning and success become
			hard to tell apart. An alert needs a word or an icon as well (WCAG 1.4.1).
		</li>
		<li>
			<strong class="text-ergo-on-surface">Orange and yellow text is bronze.</strong> A bright orange
			or yellow cannot reach 4.5:1 on white. They work as fills with dark text; as text they have to darken,
			and with one hue all the way down the dark yellows read olive.
		</li>
		<li>
			<strong class="text-ergo-on-surface">P3 is wider than sRGB.</strong> On an sRGB screen the families
			carry less chroma and sit closer together. Both tiers have the same luminance, so contrast is identical
			on every screen.
		</li>
		<li>
			<strong class="text-ergo-on-surface">The values are generated.</strong>
			<code>scripts/generate-hues.js</code> solves each stop from eigengrau's own values. A test fails
			if the stylesheet and the script disagree.
		</li>
	</ul>
</section>

<section>
	<h2>Usage</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		Every stop is a Tailwind colour and a CSS custom property.
	</p>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<pre
		class="overflow-x-auto rounded-lg bg-ergo-surface-sunken p-4"
		tabindex="0"
		role="region"
		aria-label="Usage example"><code>{usage}</code></pre>
</section>
