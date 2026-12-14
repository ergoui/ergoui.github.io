<script>
	import DocsHead from '../../../../DocsHead.svelte';
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import { contrastOf } from '../../../../measured-color.js';

	const SCHEMES = [
		{ theme: 'light', label: 'Light', note: 'data-theme="light"' },
		{ theme: 'dark', label: 'Dark', note: 'data-theme="dark"' },
		{ theme: 'system', label: 'System', note: 'data-theme="system" — follows your OS' }
	];

	const SURFACES = [
		{ token: '--ergo-surface', cls: 'bg-ergo-surface', role: 'page' },
		{ token: '--ergo-surface-raised', cls: 'bg-ergo-surface-raised', role: 'card, dialog' },
		{ token: '--ergo-surface-sunken', cls: 'bg-ergo-surface-sunken', role: 'inset, well' }
	];

	/*
	 * The roles, each written out as literal class strings: Tailwind generates
	 * only the utilities it can read in a source file, so a class assembled from
	 * a template would not exist.
	 */
	const ROLES = [
		{
			role: 'accent',
			label: 'Accent',
			text: 'text-ergo-accent',
			fill: 'bg-ergo-accent text-ergo-on-accent',
			panel: 'bg-ergo-accent-surface'
		},
		{
			role: 'danger',
			label: 'Danger',
			text: 'text-ergo-danger',
			fill: 'bg-ergo-danger text-ergo-on-danger',
			panel: 'bg-ergo-danger-surface'
		},
		{
			role: 'warning',
			label: 'Warning',
			text: 'text-ergo-warning',
			fill: 'bg-ergo-warning text-ergo-on-warning',
			panel: 'bg-ergo-warning-surface'
		},
		{
			role: 'success',
			label: 'Success',
			text: 'text-ergo-success',
			fill: 'bg-ergo-success text-ergo-on-success',
			panel: 'bg-ergo-success-surface'
		},
		{
			role: 'info',
			label: 'Info',
			text: 'text-ergo-info',
			fill: 'bg-ergo-info text-ergo-on-info',
			panel: 'bg-ergo-info-surface'
		}
	];

	/** One element per scheme column; the ratios are read off what they render. */
	const columns = $state({});

	/** @type {Record<string, Record<string, { text: number, muted: number, border: number }>>} */
	let ratios = $state({});

	/** @type {Record<string, Record<string, { text: number, body: number, fill: number, raised: number }>>} */
	let roleRatios = $state({});

	let osScheme = $state('');

	function measure() {
		const out = {};
		for (const { theme } of SCHEMES) {
			const column = columns[theme];
			if (!column) continue;
			out[theme] = {};
			for (const row of column.querySelectorAll('[data-surface]')) {
				const bg = getComputedStyle(row).backgroundColor;
				const border = getComputedStyle(row).borderTopColor;
				const text = getComputedStyle(row.querySelector('[data-text]')).color;
				const muted = getComputedStyle(row.querySelector('[data-muted]')).color;
				out[theme][row.dataset.surface] = {
					text: contrastOf(text, bg),
					muted: contrastOf(muted, bg),
					border: contrastOf(border, bg)
				};
			}
		}
		ratios = out;

		const roles = {};
		for (const { theme } of SCHEMES) {
			const column = columns[theme];
			if (!column) continue;
			roles[theme] = {};
			const raised = getComputedStyle(
				column.querySelector('[data-surface="--ergo-surface-raised"]')
			).backgroundColor;
			for (const row of column.querySelectorAll('[data-role]')) {
				const panel = getComputedStyle(row).backgroundColor;
				const roleText = getComputedStyle(row.querySelector('[data-role-text]')).color;
				const fill = getComputedStyle(row.querySelector('[data-role-fill]'));
				roles[theme][row.dataset.role] = {
					text: contrastOf(roleText, panel),
					body: contrastOf(getComputedStyle(row.querySelector('[data-role-body]')).color, panel),
					fill: contrastOf(fill.color, fill.backgroundColor),
					raised: contrastOf(roleText, raised)
				};
			}
		}
		roleRatios = roles;
	}

	onMount(() => {
		const query = matchMedia('(prefers-color-scheme: dark)');
		function update() {
			osScheme = query.matches ? 'dark' : 'light';
			// After the style change has applied to the system column.
			requestAnimationFrame(measure);
		}
		update();
		query.addEventListener('change', update);
		return () => query.removeEventListener('change', update);
	});

	const fmt = (n) => (n ? `${n.toFixed(2)}:1` : '…');

	const cssSnippet = `.card {
	background: var(--ergo-surface-raised);
	color: var(--ergo-on-surface);
	border: 1px solid var(--ergo-border);
}`;

	const utilitySnippet = `<div class="bg-ergo-surface-raised text-ergo-on-surface border border-ergo-border">
	<p class="text-ergo-on-surface-muted">Secondary text</p>
</div>`;

	const themeSnippet = `<aside data-theme="dark">
	Always dark, whatever the OS says.
	<section data-theme="system">
		Follows the OS again — the only way back inside a pinned subtree.
	</section>
</aside>`;
</script>

<DocsHead
	title="Semantic Tokens"
	description="Role-based colours (surfaces, text, a border, and the accent, danger, warning, success and info roles) that resolve per scheme, so a component names what a colour is for and the scheme decides which colour that is. They come with @ergoui/ergoui/extra/colors."
/>

<header class="docs-page-header">
	<h1 class="docs-page-title">Semantic Tokens</h1>
	<p class="docs-lede">
		Role-based colours (surfaces, text, a border, and the accent, danger, warning, success and info
		roles) that resolve per scheme, so a component names what a colour is for and the scheme decides
		which colour that is. They come with <code>@ergoui/ergoui/extra/colors</code>.
	</p>
</header>

<hr />

<section data-theme="system" data-testid="schemes">
	<h2>Three schemes, side by side</h2>
	<p class="mb-12 text-ergo-on-surface-muted">
		Each column is a <code>data-theme</code> region painted with the token utilities. Every ratio is
		measured from the rendered colours in your browser, not quoted. The contracts hold text to 4.5:1
		and the border to 3:1 on all three surfaces, in both schemes. Each role shows its text on its
		own tinted panel, body text on that panel, a filled chip, and its text on the raised surface.
		{#if osScheme}Your OS currently asks for <strong>{osScheme}</strong>.{/if}
	</p>

	<div class="grid gap-8">
		{#each SCHEMES as scheme (scheme.theme)}
			<div
				class="min-w-0 rounded-2xl p-4"
				data-theme={scheme.theme}
				data-testid="scheme-{scheme.theme}"
				bind:this={columns[scheme.theme]}
			>
				<h3 class="mt-0">{scheme.label}</h3>
				<p class="mb-6 font-mono text-ergo-on-surface-muted">{scheme.note}</p>
				<ul class="m-0 flex list-none flex-col gap-6 p-0">
					{#each SURFACES as surface (surface.token)}
						{@const r = ratios[scheme.theme]?.[surface.token]}
						<li
							class="m-0 rounded-lg border border-ergo-border p-6 {surface.cls}"
							data-surface={surface.token}
						>
							<span class="block font-mono text-ergo-on-surface" data-text>
								{surface.token}
							</span>
							<span class="block text-ergo-on-surface-muted" data-muted>
								{surface.role}
							</span>
							<span class="mt-4 flex flex-wrap gap-x-6 font-mono text-ergo-on-surface-muted">
								<span>text {fmt(r?.text)}</span>
								<span>muted {fmt(r?.muted)}</span>
								<span>border {fmt(r?.border)}</span>
							</span>
						</li>
					{/each}
				</ul>
				<ul class="m-0 mt-6 flex list-none flex-col gap-6 p-0">
					{#each ROLES as role (role.role)}
						{@const r = roleRatios[scheme.theme]?.[role.role]}
						<li
							class="m-0 rounded-lg border border-ergo-border p-6 {role.panel}"
							data-role={role.role}
						>
							<span class="flex items-center justify-between gap-4">
								<span class="font-medium {role.text}" data-role-text>{role.label}</span>
								<span class="rounded-lg px-4 {role.fill}" data-role-fill>filled</span>
							</span>
							<span class="block font-mono text-ergo-on-surface" data-role-body>
								--ergo-{role.role}-surface
							</span>
							<span class="mt-4 flex flex-wrap gap-x-6 font-mono text-ergo-on-surface-muted">
								<span>text {fmt(r?.text)}</span>
								<span>body {fmt(r?.body)}</span>
								<span>fill {fmt(r?.fill)}</span>
								<span>on raised {fmt(r?.raised)}</span>
							</span>
						</li>
					{/each}
				</ul>
			</div>
		{/each}
	</div>
</section>

<section data-theme="system">
	<h2>Using them</h2>
	<p class="mb-8 text-ergo-on-surface-muted">In CSS, read the token itself:</p>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<pre tabindex="0" role="region" aria-label="CSS example"><code>{cssSnippet}</code></pre>
	<p class="mb-8 text-ergo-on-surface-muted">
		In markup, each token is also a Tailwind colour: <code>bg-ergo-surface</code>,
		<code>bg-ergo-surface-raised</code>, <code>bg-ergo-surface-sunken</code>,
		<code>text-ergo-on-surface</code>, <code>text-ergo-on-surface-muted</code>,
		<code>border-ergo-border</code>, and every other utility Tailwind derives from a colour. The
		roles likewise: <code>text-ergo-danger</code>, <code>bg-ergo-accent</code> with
		<code>text-ergo-on-accent</code>, <code>bg-ergo-warning-surface</code>.
	</p>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<pre tabindex="0" role="region" aria-label="Utility example"><code>{utilitySnippet}</code></pre>
	<p class="mb-8 text-ergo-on-surface-muted">
		The utilities resolve on the element that uses them, so they follow its region. In hand-written
		CSS use <code>--ergo-surface</code>, not <code>--color-ergo-surface</code>: a variable declared
		once on the root carries the root's scheme into every region below it.
	</p>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<pre tabindex="0" role="region" aria-label="data-theme example"><code>{themeSnippet}</code></pre>
	<p class="text-ergo-on-surface-muted">
		<code>data-theme</code> takes the three values a theme setting offers. With no attribute, the
		page follows the OS; <code>system</code> restores that inside a subtree an ancestor has pinned. This
		site's theme pins it light, so dark shows only in regions pinned like these.
	</p>
</section>

<section data-theme="system">
	<h2>How they are derived</h2>
	<ul class="text-ergo-on-surface-muted">
		<li>
			Surfaces and primary text are eigengrau stops: page 50, raised white, sunken 100 in light;
			page 900, raised 800, sunken 950 in dark. Raised is lighter than the page in both schemes,
			because in dark a shadow does not read and lightness is the only elevation cue.
		</li>
		<li>
			Muted text is a position, not a stop: 70% of the way from paper to ink, mixed in oklab. The
			ramp has no stop where dark mode needs one.
		</li>
		<li>
			The border is the midpoint of ink and paper — the same colour in both schemes, since they mix
			the same two stops in opposite roles.
		</li>
		<li>
			The library paints tints of the text colour behind text, up to 10% on a button hover. Text
			tokens are held to 4.5:1 on a tint that heavy, on every surface.
		</li>
		<li>
			Each role comes from one <a href={resolve('/docs/extra/colors/hues')}>hue family</a>: its 600
			in light and its 300 in dark, with a tinted panel at 100 and 900. Every family's stop is as
			light as the same eigengrau stop, so a role inherits eigengrau's contrasts. Text on a filled
			role is white in light and eigengrau-950 in dark, the same for every role.
		</li>
	</ul>
</section>

<section>
	<h2>Font smoothing</h2>
	<p>
		The scheme sets <code>-webkit-font-smoothing: antialiased</code> and
		<code>-moz-osx-font-smoothing: grayscale</code> on <code>html</code>, so text is drawn at the
		face's own weight on macOS. Without them Chromium and WebKit thicken the strokes: by 18% and 13%
		for light text on a dark ground, and by about 10% for dark text on a light one (measured at 2×).
		Firefox draws the same either way, and other platforms ignore both. Set them back to
		<code>auto</code> on an element to opt out.
	</p>
</section>
