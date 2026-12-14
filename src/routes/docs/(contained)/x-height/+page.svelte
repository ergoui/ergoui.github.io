<script>
	import DocsHead from '../../DocsHead.svelte';
	import { onMount } from 'svelte';
	import ScrollRegion from '../../ScrollRegion.svelte';

	/*
	 * Forty by forty squares of 0.5°. The browser has no angles, so a square is
	 * converted through the calibration's nominal x-height, 0.380° (the middle
	 * of the asserted 0.367-0.393°): 0.5 / 0.38 = 25/19 of an x-height.
	 */
	const SQUARES = 40;
	const GRID_LINES = [...Array(SQUARES + 1).keys()];
	/** @param {number} i */
	const at = (i) => `${(i * 100) / SQUARES}%`;

	/*
	 * The system face and the docs face, each sized by the base step, neither
	 * configured. The glyph notes are read from the font files with fontTools
	 * (the outline bounds of `x` against OS/2.sxHeight): SFNS.ttf from macOS,
	 * B612-Regular.ttf from google/fonts.
	 */
	const faces = [
		{
			name: 'system-ui',
			utility: 'ergo-font-system-ui',
			note: 'whatever face this system has (San Francisco on a Mac)',
			glyph: 'San Francisco’s x reaches 1040 of 2048 units, the x-height its font file gives.'
		},
		{
			name: 'B612',
			utility: 'ergo-font-B612',
			note: 'the face these docs are set in',
			glyph:
				'Its font file gives an x-height of 1100 of 2000 units, but the diagonal strokes of its x ' +
				'rise to 1117. The browser sizes the face from the x it draws, so the x meets the line.'
		}
	];

	/** @type {HTMLElement[]} */
	const glyphs = $state([]);
	/** @type {SVGSVGElement[]} */
	const lines = $state([]);

	/** @type {SVGSVGElement | null} */
	let grid = $state(null);
	/** @type {SVGTextElement | null} */
	let gridGlyph = $state(null);

	let root = $state(0);
	let square = $state(0);
	let gridX = $state(0);
	/** @type {{ nominal: number, drawn: number, x: number, line: number }[]} */
	let readings = $state([]);

	/**
	 * The size the browser draws an element's face at under font-size-adjust,
	 * from layout: a run of x with the element's adjust against one with none.
	 * SVG text takes no HTML child, so there the run is a hidden copy of <text>.
	 * @param {HTMLElement | SVGTextElement} el
	 */
	function drawnSize(el) {
		const style = getComputedStyle(el);
		/** @param {string} adjust */
		const run = (adjust) => {
			if (el instanceof SVGTextElement) {
				const copy = /** @type {SVGTextElement} */ (el.cloneNode());
				copy.textContent = 'x'.repeat(40);
				copy.setAttribute('visibility', 'hidden');
				copy.style.fontSizeAdjust = adjust;
				el.after(copy);
				const length = copy.getComputedTextLength();
				copy.remove();
				return length;
			}
			const span = document.createElement('span');
			span.textContent = 'x'.repeat(40);
			span.style.cssText = 'position: absolute; visibility: hidden; white-space: nowrap';
			span.style.fontSizeAdjust = adjust;
			el.appendChild(span);
			const width = span.getBoundingClientRect().width;
			span.remove();
			return width;
		};
		return parseFloat(style.fontSize) * (run(style.fontSizeAdjust) / run('none'));
	}

	/*
	 * Every figure on this page is read from the browser: the root and the line
	 * from their boxes, each face's drawn size from layout, each x from its
	 * glyph's ink on a canvas at that size. The grid's x is measured too, not
	 * assumed equal to the first section's.
	 */
	onMount(() => {
		const context = document.createElement('canvas').getContext('2d');
		/** @param {HTMLElement | SVGTextElement} el */
		function inkOf(el) {
			if (!context) return { drawn: 0, x: 0 };
			const style = getComputedStyle(el);
			const drawn = drawnSize(el);
			context.font = `${style.fontStyle} ${style.fontWeight} ${drawn}px ${style.fontFamily}`;
			return { drawn, x: context.measureText('x').actualBoundingBoxAscent };
		}
		function measure() {
			root = parseFloat(getComputedStyle(document.documentElement).fontSize);
			if (grid) square = grid.getBoundingClientRect().width / SQUARES;
			if (gridGlyph) gridX = inkOf(gridGlyph).x;
			readings = faces.map((_, i) => ({
				nominal: parseFloat(getComputedStyle(glyphs[i]).fontSize),
				...inkOf(glyphs[i]),
				line: lines[i].getBoundingClientRect().height
			}));
		}
		measure();
		document.fonts.ready.then(measure);
		document.fonts.addEventListener('loadingdone', measure);
		window.addEventListener('resize', measure);
		return () => {
			document.fonts.removeEventListener('loadingdone', measure);
			window.removeEventListener('resize', measure);
		};
	});

	/** @param {number} value */
	const px = (value) => `${value.toFixed(2)}px`;

	/** @param {{ x: number, line: number }} reading */
	function difference(reading) {
		const percent = (reading.x / reading.line - 1) * 100;
		if (Math.abs(percent) < 0.05) return 'the same height';
		return `${percent > 0 ? '+' : '−'}${Math.abs(percent).toFixed(1)}% of the line`;
	}
</script>

<DocsHead
	title="x-height"
	description="The letter x at body size, beside a line of the same visual angle. Where the type scale holds, the top of the x and the top of the line meet."
/>

<header class="docs-page-header">
	<h1 class="docs-page-title">x-height</h1>
	<p class="docs-lede">
		The letter x at body size, beside a line of the same visual angle. Where the type scale holds,
		the top of the x and the top of the line meet.
	</p>
</header>

<hr />

<section>
	<h2>The x and the line</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		Each x is set at the base step, <code class="font-mono">ergo-text-base</code>: a font-size of
		2rem and <code class="font-mono">font-size-adjust: 0.5</code>, so the browser draws the face
		with its x-height at one rem. Each line is an SVG drawn
		<code class="font-mono">--ergo-text-base</code> tall: one rem, by geometry alone. With
		<code class="font-mono">ergo-yolo</code> on the root, a rem is one x-height of 0.367&ndash;0.393&deg;
		at the distance the calibration gives your kind of device. The browser cannot know your screen&rsquo;s
		size or your distance, so the angle holds only as far as those assumptions fit.
	</p>

	<div class="grid gap-8 sm:grid-cols-2">
		{#each faces as face, i (face.name)}
			<div class="rounded-lg bg-ergo-surface-sunken p-4">
				<div class="{face.utility} ergo-text-base" aria-hidden="true">
					<span bind:this={glyphs[i]}>x</span><svg
						bind:this={lines[i]}
						class="ml-2 inline-block h-(--ergo-text-base) w-(--ergo-space-2) align-baseline"
						viewBox="0 0 2 12"
						preserveAspectRatio="none"
						data-x-height-line
					>
						<line
							x1="1"
							y1="0"
							x2="1"
							y2="12"
							stroke="currentColor"
							stroke-width="2"
							vector-effect="non-scaling-stroke"
						/>
					</svg>
				</div>
				<p class="mt-4"><strong>{face.name}</strong>, {face.note}. {face.glyph}</p>
				{#if readings[i]}
					<p class="mb-0 text-ergo-on-surface-muted tabular-nums" data-reading>
						Font-size {px(readings[i].nominal)}, drawn at {px(readings[i].drawn)}; top of the x
						{px(readings[i].x)}; line {px(readings[i].line)}: {difference(readings[i])}.
					</p>
				{/if}
			</div>
		{/each}
	</div>

	{#if root}
		<p class="mt-8 text-ergo-on-surface-muted tabular-nums" data-root>
			Root font-size here, one rem and one x-height: {px(root)}.
		</p>
	{/if}
</section>

<section>
	<h2>The x on a grid of half degrees</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		Forty by forty squares, each 0.5&deg;: 20&deg; across, about the width of the line
		(19.6&ndash;21.0&deg;), so the grid fits wherever the line does and scrolls sideways on a phone
		or a tablet in portrait. The browser has no angles, so a square is converted with the
		calibration&rsquo;s nominal x-height, 0.380&deg; (the middle of 0.367&ndash;0.393&deg;): 25/19
		of an x-height, or 1.316rem. The x is the system face at the base step, its baseline on the
		middle line, so its x-height is 0.380&deg;, 76% of a square. The darker lines are every 5&deg;.
	</p>
	<div class="-mx-4">
		<ScrollRegion label="Grid of 0.5° squares">
			<svg
				bind:this={grid}
				class="angle-grid mx-auto overflow-visible"
				role="img"
				aria-label="Forty by forty squares of 0.5° each, with the letter x at body size on the middle line"
				data-angle-grid
			>
				{#each GRID_LINES as i (i)}
					<line x1={at(i)} y1="0" x2={at(i)} y2="100%" class={{ major: i % 10 === 0 }} />
					<line x1="0" y1={at(i)} x2="100%" y2={at(i)} class={{ major: i % 10 === 0 }} />
				{/each}
				<text
					bind:this={gridGlyph}
					x={at(SQUARES / 2 + 0.5)}
					y={at(SQUARES / 2)}
					text-anchor="middle"
					fill="currentColor"
					class="ergo-font-system-ui ergo-text-base"
				>
					x
				</text>
			</svg>
		</ScrollRegion>
	</div>
	{#if square && gridX}
		<p class="mb-0 text-ergo-on-surface-muted tabular-nums" data-grid-reading>
			Each square here: {px(square)}. The x: {px(gridX)}, {((gridX / square) * 100).toFixed(1)}% of
			a square.
		</p>
	{/if}
</section>

<style>
	.angle-grid {
		/* 0.5° through the nominal 0.380° x-height: 25/19 of an x-height. */
		--angle-grid-square: calc(var(--ergo-text-base) * 25 / 19);
		width: calc(40 * var(--angle-grid-square));
		height: calc(40 * var(--angle-grid-square));
		/* The embedded unit caps an svg at its container, which would keep the
		   height and squeeze the squares: this one scrolls instead. */
		max-width: none;
	}

	.angle-grid line {
		stroke: currentColor;
		stroke-width: 1px;
		stroke-opacity: 0.3;
	}

	.angle-grid line.major {
		stroke-opacity: 0.7;
	}
</style>
