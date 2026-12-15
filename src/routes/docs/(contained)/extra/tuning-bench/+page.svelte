<script>
	import { DialRoot, createDialKit } from 'dialkit/svelte';
	import DocsHead from '../../../DocsHead.svelte';

	/*
	 * The dials, at the library's values. Save (dialkit's plugin in vite.config.js)
	 * writes a tuned value back here, never into the library: carrying it into the
	 * tokens is a deliberate edit. The viewer's two start at a 13–14" laptop's
	 * typical distance (52–56cm, root-font-scaling ADR) and CSS's nominal 96px an
	 * inch, a guess at anyone's screen until the card sets it.
	 */
	const values = createDialKit(
		'Tuning bench',
		{
			calibration: {
				'rem unit (px)': [2, 1.5, 3, 0.05]
			},
			grid: {
				'spacing step (u)': [3, 2, 4, 0.5],
				'leading (x-heights)': [3, 2, 4, 0.5]
			},
			type: {
				'line width (rem)': [54, 36, 72, 1],
				face: {
					type: 'select',
					options: ['B612', 'B612 Mono', 'Signika', 'system-ui', 'serif'],
					default: 'B612'
				},
				trim: {
					type: 'select',
					options: ['ex-tall', 'ex-compact', 'cap-tall', 'cap-compact', 'off'],
					default: 'ex-tall'
				}
			},
			viewer: {
				'distance (cm)': [54, 25, 120, 1],
				'px per cm': [37.8, 20, 80, 0.1]
			}
		},
		{ id: 'tuning-bench' }
	);

	/** @type {Record<string, string>} */
	const FACES = {
		B612: "'B612', sans-serif",
		'B612 Mono': "'B612 Mono', monospace",
		Signika: "'Signika', sans-serif",
		'system-ui': 'system-ui',
		serif: 'serif'
	};

	// Whole class names, so Tailwind finds each one in the source.
	/** @type {Record<string, string>} */
	const TRIMS = {
		'ex-tall': 'ergo-trim-ex-tall',
		'ex-compact': 'ergo-trim-ex-compact',
		'cap-tall': 'ergo-trim-cap-tall',
		'cap-compact': 'ergo-trim-cap-compact',
		off: 'ergo-trim-off'
	};

	/** An ISO/IEC 7810 ID-1 card, a bank card, is 85.60mm wide. */
	const CARD_CM = 8.56;

	/** @type {HTMLElement | undefined} */
	let xProbe = $state();
	/** @type {HTMLElement | undefined} */
	let lineProbe = $state();
	/** @type {{ root: number, x: number, line: number } | null} */
	let measured = $state(null);

	function measure() {
		if (!xProbe || !lineProbe) return;
		measured = {
			root: parseFloat(getComputedStyle(document.documentElement).fontSize),
			x: xProbe.getBoundingClientRect().height,
			line: lineProbe.getBoundingClientRect().width
		};
	}

	/** The angle, in degrees, that a length subtends at a distance, both in cm. */
	const subtense = (/** @type {number} */ size, /** @type {number} */ distance) =>
		(2 * Math.atan(size / (2 * distance)) * 180) / Math.PI;

	const viewer = $derived({
		distance: values.viewer['distance (cm)'],
		pxPerCm: values.viewer['px per cm']
	});

	// On the root, where the calibration and the spacing bridge live; taken off again
	// when the page goes, so no other page keeps a tuned value.
	$effect(() => {
		const style = document.documentElement.style;
		const properties = {
			'--ergo-responsive-rem-unit': `${values.calibration['rem unit (px)']}px`,
			'--spacing': `calc(${values.grid['spacing step (u)']} / 12 * 1rem)`,
			'--ergo-leading-x-heights': `${values.grid['leading (x-heights)']}`,
			'--ergo-line-width': `${values.type['line width (rem)']}rem`
		};
		for (const [name, value] of Object.entries(properties)) style.setProperty(name, value);
		void values.type.face;
		void values.type.trim;
		measure();
		return () => {
			for (const name of Object.keys(properties)) style.removeProperty(name);
		};
	});
</script>

<svelte:window onresize={measure} />

<DocsHead
	title="Tuning bench"
	description="A bench for tuning the grid and the type: dials retune this page as you move them, and in the dev server Save writes the values back to its source."
/>

<header class="docs-page-header">
	<h1 class="docs-page-title">Tuning bench</h1>
	<p class="docs-lede">
		A bench for tuning the grid and the type: dials retune this page as you move them, and in the
		dev server Save writes the values back to its source.
	</p>
</header>

<hr />

<section>
	<h2>The dials</h2>
	<dl>
		<dt>Rem unit</dt>
		<dd>
			<code>--ergo-responsive-rem-unit</code>: the root is 7, 8, 9 or 10 of them by tier, so one
			dial moves every tier.
		</dd>
		<dt>Spacing step and leading</dt>
		<dd>
			Tailwind's <code>--spacing</code>, and with it every spacing token and the ruler, and
			<code>--ergo-leading-x-heights</code>. A ruler line is twelve spacing steps and a body line
			three x-heights, so moving one alone takes the text off the ruler.
		</dd>
		<dt>Line width</dt>
		<dd><code>--ergo-line-width</code>.</dd>
		<dt>Face and trim</dt>
		<dd>The specimen's body face and trim utility.</dd>
	</dl>
	<p>
		The panel is dialkit's. Save, in the dev server (<code>bun run dev</code>), writes a tuned value
		into this page's dials, never into the library: carrying it into the tokens is a deliberate
		edit, with its ADR. Elsewhere the panel has only Copy, which puts the values on the clipboard.
	</p>
</section>

<section>
	<h2>Your screen</h2>
	<p>
		The browser cannot know how large a CSS pixel is, so set the viewer's two dials: your distance
		from the screen, and px per cm, until a bank card held against the bar is exactly as wide.
	</p>
	<div
		class="mb-12 h-12 border-x-2 border-current bg-current/10"
		style:width="{CARD_CM * viewer.pxPerCm}px"
		aria-hidden="true"
	></div>
	{#if measured}
		<dl>
			<dt>Root</dt>
			<dd>{measured.root.toFixed(2)}px, measured</dd>
			<dt>Body x-height</dt>
			<dd>
				{measured.x.toFixed(2)}px, measured: {(
					subtense(measured.x / viewer.pxPerCm, viewer.distance) * 60
				).toFixed(1)}′ at {viewer.distance}cm, against the 22–30′ the BSR/HFES 100-2026 draft gives
				body text
			</dd>
			<dt>Line width</dt>
			<dd>
				{measured.line.toFixed(0)}px, measured: {subtense(
					measured.line / viewer.pxPerCm,
					viewer.distance
				).toFixed(1)}° at {viewer.distance}cm, against the ~30° ceiling <code>tokens.css</code> states
				as a working hypothesis
			</dd>
		</dl>
	{/if}
</section>

<section class={TRIMS[values.type.trim]} style:font-family={FACES[values.type.face]}>
	<h2>Specimen</h2>
	<span bind:this={xProbe} class="pointer-events-none absolute w-0" style="height: 1ex"></span>
	<span
		bind:this={lineProbe}
		class="pointer-events-none absolute h-0"
		style="width: var(--ergo-line-width)"
	></span>
	<p>
		Body text, one x-height a rem, three x-heights a line. Each dial moves the page under it, so a
		change shows in the rhythm before it shows in a number.
	</p>
	<h3 role="none">A third-level heading</h3>
	<p>
		A paragraph long enough to wrap onto a second and a third line at every tier, so that its
		baselines show whether the leading still lands on the ruler after a dial has moved.
	</p>
	<ul>
		<li>A list item</li>
		<li>Another, on the next line</li>
	</ul>
	<article class="ergo-card">
		<h4 role="none">A card</h4>
		<p>Half a line of padding on every side, so its text sits on the lines inside it.</p>
	</article>
	<p>The last paragraph, a line below the card.</p>
</section>

<DialRoot theme="light" productionEnabled />
