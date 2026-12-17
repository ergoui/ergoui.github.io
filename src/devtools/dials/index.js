/**
 * The dials: dialkit's panel as a devtool, in the dev server, on every page.
 *
 *   import mount from './devtools/dials/index.js';
 *   const dials = mount();
 *
 * They set the root's rem unit, spacing step, leading and line width, and the
 * page's trim, live. Each starts at the page's own value, measured on a probe,
 * so the tool holds no copy of the library's figures, and a value is set on
 * the root only while it differs. Tuned values persist in localStorage; Copy
 * puts them on the clipboard, and carrying one into the tokens is an edit
 * with its ADR. The viewer's distance and px per cm turn the measured
 * x-height and line width into angles; the card outlines a bank card to set
 * px per cm by. The grid overlay draws the spacing grid over the page in thin
 * blue: lines twelve spacing steps apart, and on request half lines and every
 * step, so text the leading takes off the grid shows against it.
 *
 * Framework-free and outside src/lib, so the package never holds it: the root
 * layout mounts it behind import.meta.env.DEV, with dialkit's own button, and
 * the Vite DevTools dock takes that button's place once it trusts the browser
 * (dock.js, registered by vite.js). See docs/decisions/2026-12-15-tuning-bench.md.
 */

import { createDialKit, createDialRoot } from 'dialkit/vanilla';
import 'dialkit/vanilla/styles.css';

/** ISO/IEC 7810 ID-1, a bank card: 85.60 by 53.98mm. */
const CARD_CM = { width: 8.56, height: 5.398 };

// Whole class names, so Tailwind finds each one in the source. The page's own
// trim, ex-tall, is no class.
/** @type {Record<string, string | null>} */
const TRIMS = {
	'ex-tall': null,
	'ex-compact': 'ergo-trim-ex-compact',
	'cap-tall': 'ergo-trim-cap-tall',
	'cap-compact': 'ergo-trim-cap-compact',
	off: 'ergo-trim-off'
};

/** Each overlay's lines, coarsest first, as [spacing steps apart, opacity]. */
/** @type {Record<string, Array<[number, number]>>} */
const GRIDS = {
	off: [],
	lines: [[12, 0.6]],
	'half lines': [
		[12, 0.6],
		[6, 0.35]
	],
	steps: [
		[12, 0.6],
		[6, 0.35],
		[1, 0.15]
	]
};

/** The angle, in degrees, that a length subtends at a distance, both in cm. */
const subtense = (/** @type {number} */ size, /** @type {number} */ distance) =>
	(2 * Math.atan(size / (2 * distance)) * 180) / Math.PI;

const round = (/** @type {number} */ value) => Math.round(value * 100) / 100;

/**
 * @typedef {object} Dials
 * @property {(changed: (open: boolean) => void) => (open: boolean) => void} dock
 *   hands the panel to a dock: dialkit's button goes, the panel shows only while
 *   open, and `changed` hears it open and close; returns what opens and closes it
 * @property {() => void} destroy gives the page back its own values
 */

/** @type {Dials | undefined} */
let mounted;

/**
 * Mounts the panel and its probes, once a page: the layout and the dock share them.
 * @returns {Dials}
 */
export default function mount() {
	mounted ??= create();
	return mounted;
}

/** @returns {Dials} */
function create() {
	const root = document.documentElement;
	const rootPx = () => parseFloat(getComputedStyle(root).fontSize);

	/** @param {string} css */
	const probe = (css) => {
		const element = document.createElement('div');
		element.setAttribute('aria-hidden', 'true');
		element.style.cssText = `position:absolute;visibility:hidden;pointer-events:none;${css}`;
		document.body.append(element);
		return element;
	};
	const sizer = probe('height:0');
	/** @param {string} width */
	const px = (width) => {
		sizer.style.width = width;
		return sizer.getBoundingClientRect().width;
	};
	const page = {
		unit: round(px('var(--ergo-responsive-rem-unit)')),
		spacing: round((px('var(--spacing)') / rootPx()) * 12),
		leading: round(px('calc(var(--ergo-leading-x-heights) * 1px)')),
		line: round(px('var(--ergo-line-width)') / rootPx())
	};
	const x = probe('width:0;height:1ex');
	const line = probe('height:0;width:var(--ergo-line-width)');

	let viewer = { distance: 54, pxPerCm: 37.8 };
	// Its outer edge is the card's, so a card held over it covers the dashes.
	const card = document.createElement('div');
	card.setAttribute('aria-hidden', 'true');
	card.hidden = true;
	card.style.cssText =
		'position:fixed;inset:50% auto auto 50%;translate:-50% -50%;pointer-events:none;' +
		'box-sizing:border-box;border:2px dashed;z-index:9997';
	document.body.append(card);

	// <body>'s size, from the top of the page, so it scrolls with the text it
	// measures; out of flow and clipped, so it cannot change the height it follows
	// (a line past <body>'s end grew the page, which redrew it further down).
	// One box a body line, each placed from the top on its own, its finer lines
	// background layers at their own offsets. Not a repeating gradient: WebKit
	// drops a hairline's repeats at a fractional period. Not a box a line:
	// Chromium scrolled a page of 1,300 at 4fps (both measured).
	// Under the card, and both under dialkit's layers, 9998 and up in its styles.
	const grid = document.createElement('div');
	grid.setAttribute('aria-hidden', 'true');
	grid.hidden = true;
	grid.style.cssText =
		'position:absolute;top:0;left:0;width:100%;overflow:hidden;pointer-events:none;' +
		'z-index:9996';
	document.body.append(grid);
	let overlay = 'off';
	const draw = () => {
		const kinds = GRIDS[overlay];
		const height = document.body.getBoundingClientRect().height;
		const step = px('calc(var(--spacing) * 1200)') / 1200;
		grid.style.height = `${height}px`;
		grid.hidden = kinds.length === 0 || !(step > 0);
		if (grid.hidden) return grid.replaceChildren();
		// 1px, hanging from its grid position, so text on the grid stands on it. Not
		// a device pixel: Chromium paints one a whole CSS pixel thick, a pixel lower
		// (measured at 2x).
		const finest = kinds.at(-1)?.[0] ?? 12;
		const layers = [];
		for (let steps = 0; steps < 12; steps += finest) {
			const [, opacity] = kinds.find(([apart]) => steps % apart === 0) ?? [0, 0];
			const blue = `rgb(0 102 255 / ${opacity})`;
			layers.push(
				`linear-gradient(${blue}, ${blue}) 0 calc(var(--spacing) * ${steps}) / 100% 1px no-repeat`
			);
		}
		const background = layers.join(', ');
		const lines = [];
		for (let i = 0; i <= Math.ceil(height / step / 12); i++) {
			const element = document.createElement('div');
			element.style.cssText =
				`position:absolute;left:0;right:0;top:calc(var(--spacing) * ${12 * i});` +
				`height:calc(var(--spacing) * 12);background:${background}`;
			lines.push(element);
		}
		grid.replaceChildren(...lines);
	};
	const fit = new ResizeObserver(draw);
	fit.observe(document.body);

	/** @type {((open: boolean) => void) | undefined} */
	let docked;
	// Docked, the closed panel is no bubble: the dock's entry is its button.
	const show = (/** @type {boolean} */ open) =>
		(panel.element.style.display = docked && !open ? 'none' : '');
	const panel = createDialRoot({
		theme: 'light',
		defaultOpen: false,
		onOpenChange: (open) => {
			show(open);
			docked?.(open);
		}
	});
	const dial = createDialKit(
		'ErgoUI',
		{
			calibration: { 'rem unit (px)': [page.unit, 1.5, 3, 0.05] },
			grid: {
				'spacing step (u)': [page.spacing, 2, 4, 0.5],
				'leading (x-heights)': [page.leading, 2, 4, 0.5],
				overlay: { type: 'select', options: Object.keys(GRIDS), default: 'off' }
			},
			type: {
				'line width (rem)': [page.line, 36, 72, 1],
				trim: { type: 'select', options: Object.keys(TRIMS), default: 'ex-tall' }
			},
			// A 13–14" laptop's typical distance (root-font-scaling ADR), and CSS's
			// nominal 96px an inch: a guess at anyone's screen until the card sets it.
			viewer: { 'distance (cm)': [54, 25, 120, 1], 'px per cm': [37.8, 20, 80, 0.1], card: false },
			readout: {
				root: { type: 'monitor', read: rootPx, unit: 'px', decimals: 2 },
				'x-height': {
					type: 'monitor',
					read: () =>
						subtense(x.getBoundingClientRect().height / viewer.pxPerCm, viewer.distance) * 60,
					unit: '′',
					decimals: 1
				},
				line: {
					type: 'monitor',
					read: () =>
						subtense(line.getBoundingClientRect().width / viewer.pxPerCm, viewer.distance),
					unit: '°',
					decimals: 1
				}
			}
		},
		{ id: 'ergoui-dials', persist: true }
	);

	/** @type {Array<[string, number, (value: number) => string]>} */
	let set = [];
	const unsubscribe = dial.subscribe((values) => {
		set = [
			['--ergo-responsive-rem-unit', values.calibration['rem unit (px)'], (v) => `${v}px`],
			['--spacing', values.grid['spacing step (u)'], (v) => `calc(${v} / 12 * 1rem)`],
			['--ergo-leading-x-heights', values.grid['leading (x-heights)'], String],
			['--ergo-line-width', values.type['line width (rem)'], (v) => `${v}rem`]
		];
		const own = [page.unit, page.spacing, page.leading, page.line];
		set.forEach(([name, value, css], i) => {
			if (Math.abs(value - own[i]) < 1e-6) root.style.removeProperty(name);
			else root.style.setProperty(name, css(value));
		});
		for (const name of Object.values(TRIMS))
			if (name) root.classList.toggle(name, name === TRIMS[values.type.trim]);
		viewer = { distance: values.viewer['distance (cm)'], pxPerCm: values.viewer['px per cm'] };
		card.hidden = !values.viewer.card;
		card.style.width = `${CARD_CM.width * viewer.pxPerCm}px`;
		card.style.height = `${CARD_CM.height * viewer.pxPerCm}px`;
		overlay = values.grid.overlay;
		draw();
	});

	return {
		dock(changed) {
			docked = changed;
			const open = dial.getOpen() ?? false;
			show(open);
			if (open) changed(true);
			return (open) => {
				if (open) show(true);
				dial.setOpen(open);
			};
		},
		destroy() {
			unsubscribe();
			dial.destroy();
			panel.destroy();
			for (const [name] of set) root.style.removeProperty(name);
			for (const name of Object.values(TRIMS)) if (name) root.classList.remove(name);
			fit.disconnect();
			for (const element of [sizer, x, line, card, grid]) element.remove();
			mounted = undefined;
		}
	};
}
