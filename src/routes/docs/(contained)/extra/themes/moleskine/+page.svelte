<script>
	import DocsHead from '../../../../DocsHead.svelte';
	import { contrastOf } from '../../../../measured-color.js';

	const SURFACES = [
		{ token: '--ergo-surface', label: 'paper' },
		{ token: '--ergo-surface-raised', label: 'raised' },
		{ token: '--ergo-surface-sunken', label: 'sunken' }
	];

	const INKS = [
		{ token: '--ergo-on-surface', label: 'Ink' },
		{ token: '--ergo-on-surface-muted', label: 'Muted ink' },
		{ token: '--ergo-border', label: 'Control edge' },
		{ token: '--ergo-border-subtle-color', label: 'Ruling' },
		{ token: '--ergo-accent', label: 'Accent' },
		{ token: '--ergo-danger', label: 'Danger' },
		{ token: '--ergo-warning', label: 'Warning' },
		{ token: '--ergo-success', label: 'Success' },
		{ token: '--ergo-info', label: 'Info' }
	];

	/** @type {Record<string, Record<string, number>>} */
	let ratios = $state({});

	/** Reads each ink off its probe, on each surface, as the browser rendered them. */
	function measure(/** @type {HTMLElement} */ probes) {
		/** @type {Record<string, Record<string, number>>} */
		const out = {};
		for (const ink of INKS) {
			out[ink.token] = {};
			for (const surface of SURFACES) {
				const box = probes.querySelector(`[data-surface="${surface.token}"]`);
				const mark = box?.querySelector(`[data-ink="${ink.token}"]`);
				if (!box || !mark) continue;
				out[ink.token][surface.token] = contrastOf(
					getComputedStyle(mark).color,
					getComputedStyle(box).backgroundColor
				);
			}
		}
		ratios = out;
	}

	const fmt = (/** @type {number | undefined} */ n) => (n ? `${n.toFixed(2)}:1` : '…');

	const usage = `@import 'tailwindcss';
@import '@ergoui/ergoui';
@import '@ergoui/ergoui/themes/moleskine';

<html data-ergo-theme="moleskine">`;
</script>

<DocsHead
	title="Moleskine"
	description="Ivory paper, black ink and grey ruling, in the light scheme only. These docs wear it."
/>

<header class="docs-page-header">
	<h1 class="docs-page-title">Moleskine</h1>
	<p class="docs-lede">
		Ivory paper, black ink and grey ruling, in the light scheme only. These docs wear it.
	</p>
</header>

<hr />

<section>
	<h2>A Page of It</h2>
	<div data-ergo-theme="moleskine" class="mb-12 rounded-lg p-6" data-testid="moleskine-specimen">
		<h3>Field Notes</h3>
		<p>
			Ink on ivory, ruled in grey. A <a href="#moleskine-using">link</a> is ink and its underline,
			<strong>strong</strong> is heavier ink, and <code>code</code> sits on a tint of it.
		</p>
		<p class="text-ergo-on-surface-muted">Muted ink, for what can be skimmed.</p>
		<hr />
		<p class="ergo-divider">or</p>
		<article class="ergo-card">
			<header class="ergo-card-header"><h4>A Raised Page</h4></header>
			<div class="ergo-card-body">
				<p>The paper a step lighter, edged in the ruling.</p>
			</div>
			<footer class="ergo-card-footer">
				<button type="button">Keep</button>
				<button type="button">Tear out</button>
			</footer>
		</article>
		<p>
			<label for="moleskine-title">Title</label>
			<input id="moleskine-title" type="text" value="Sketches" />
		</p>
		<p>
			<label for="moleskine-ruling">Ruling</label>
			<select id="moleskine-ruling">
				<option>Ruled</option>
				<option>Squared</option>
				<option>Plain</option>
			</select>
		</p>
		<p><label><input type="checkbox" checked /> Numbered pages</label></p>
		<p>
			<span class="ergo-badge">Draft</span>
			<span class="ergo-badge ergo-badge--info">Info</span>
			<span class="ergo-badge ergo-badge--success">Done</span>
			<span class="ergo-badge ergo-badge--warning">Late</span>
			<span class="ergo-badge ergo-badge--danger">Lost</span>
		</p>
		<blockquote><p>A quotation, set off by its rule.</p></blockquote>
	</div>
</section>

<section>
	<h2>Measured</h2>
	<div data-ergo-theme="moleskine" class="mb-12 rounded-lg p-6" {@attach measure}>
		<div class="sr-only" aria-hidden="true">
			{#each SURFACES as surface (surface.token)}
				<span data-surface={surface.token} style:background-color="var({surface.token})">
					{#each INKS as ink (ink.token)}
						<span data-ink={ink.token} style:color="var({ink.token})"></span>
					{/each}
				</span>
			{/each}
		</div>
		<ul class="m-0 flex list-none flex-col gap-0 p-0">
			{#each INKS as ink (ink.token)}
				<li class="m-0">
					<span
						class="inline-block size-6 rounded-sm align-middle"
						style:background-color="var({ink.token})"
						aria-hidden="true"
					></span>
					<span class="font-medium">{ink.label}</span>
					<code>{ink.token}</code>
					<span class="flex flex-wrap gap-x-6 font-mono text-ergo-on-surface-muted">
						{#each SURFACES as surface (surface.token)}
							<span>{surface.label} {fmt(ratios[ink.token]?.[surface.token])}</span>
						{/each}
					</span>
				</li>
			{/each}
		</ul>
	</div>
	<p>
		Contrast measured in this browser. Text clears 4.5:1 and the control edge 3:1 on every surface.
		The ruling does not reach 3:1, and need not: it groups, and marks no control.
	</p>
</section>

<section id="moleskine-using">
	<h2>Using It</h2>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<pre tabindex="0" role="region" aria-label="Moleskine usage"><code>{usage}</code></pre>
	<p>
		The attribute themes the element it is on, and paints it. Light only: the OS preference does not
		reach in, and a <code>data-theme</code> region inside takes the theme's light or the library's dark.
	</p>
	<p>
		Paper and ink are given; the ruling is the darkest row of a printed line in Moleskine's own
		photograph of a ruled notebook (measured). Raised and sunken are the paper moved by eigengrau's
		light steps, muted ink and the control edge are mixed as the library mixes them, the roles are
		the library's, and the <code>hr</code> is ink, 4px thick.
	</p>
</section>
