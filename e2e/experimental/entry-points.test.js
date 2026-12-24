/**
 * The component boundary, for the experimental components: each renders the
 * same with no page or element rules. Cut from entry-points.test.js, whose
 * helpers below are copies. Outside the default run: ERGO_EXPERIMENTAL=1 runs it.
 */

import { expect, test } from '@playwright/test';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { classCandidates, compileEntries, STYLES } from '../compile.js';
import { VIEWPORTS, waitForStyleSettle } from '../fixtures.js';

const INHERITED = [
	'accent-color',
	'border-collapse',
	'border-spacing',
	'caption-side',
	'caret-color',
	'clip-rule',
	'color',
	'color-interpolation',
	'color-interpolation-filters',
	'color-rendering',
	'color-scheme',
	'cursor',
	'direction',
	'dominant-baseline',
	'dynamic-range-limit',
	'empty-cells',
	'fill',
	'fill-opacity',
	'fill-rule',
	'font',
	'font-family',
	'font-feature-settings',
	'font-kerning',
	'font-optical-sizing',
	'font-palette',
	'font-size',
	'font-size-adjust',
	'font-stretch',
	'font-style',
	'font-synthesis',
	'font-synthesis-small-caps',
	'font-synthesis-style',
	'font-synthesis-weight',
	'font-variant',
	'font-variant-alternates',
	'font-variant-caps',
	'font-variant-east-asian',
	'font-variant-emoji',
	'font-variant-ligatures',
	'font-variant-numeric',
	'font-variant-position',
	'font-variation-settings',
	'font-weight',
	'forced-color-adjust',
	'hyphenate-character',
	'hyphens',
	'image-rendering',
	'interpolate-size',
	'letter-spacing',
	'line-break',
	'line-height',
	'list-style',
	'list-style-image',
	'list-style-position',
	'list-style-type',
	'marker',
	'marker-end',
	'marker-mid',
	'marker-start',
	'math-depth',
	'math-shift',
	'math-style',
	'orphans',
	'overflow-wrap',
	'paint-order',
	'pointer-events',
	'print-color-adjust',
	'quotes',
	'ruby-align',
	'ruby-position',
	'shape-rendering',
	'speak',
	'stroke',
	'stroke-dasharray',
	'stroke-dashoffset',
	'stroke-linecap',
	'stroke-linejoin',
	'stroke-miterlimit',
	'stroke-opacity',
	'stroke-width',
	'tab-size',
	'text-align',
	'text-align-last',
	'text-anchor',
	'text-autospace',
	'text-box-edge',
	'text-combine-upright',
	'text-emphasis',
	'text-emphasis-color',
	'text-emphasis-position',
	'text-emphasis-style',
	'text-indent',
	'text-justify',
	'text-orientation',
	'text-rendering',
	'text-shadow',
	'text-size-adjust',
	'text-spacing-trim',
	'text-transform',
	'text-underline-offset',
	'text-underline-position',
	'text-wrap',
	'text-wrap-mode',
	'text-wrap-style',
	'visibility',
	'white-space',
	'white-space-collapse',
	'widows',
	'word-break',
	'word-spacing',
	'writing-mode'
];

/* Geometry the layout derives from content and context, not from the rule under test. */
const DERIVED = [
	'width',
	'height',
	'inline-size',
	'block-size',
	'transform-origin',
	'perspective-origin',
	'top',
	'right',
	'bottom',
	'left',
	'inset-block-start',
	'inset-block-end',
	'inset-inline-start',
	'inset-inline-end',
	'x',
	'y',
	'r',
	'cx',
	'cy',
	'rx',
	'ry'
];

/**
 * In the page: computed styles of every element matching `selector`, minus
 * custom properties and vendor aliases, plus each element's font size as a
 * ratio to its parent's (relative sizing survives a change of context). An
 * auto margin is read as `auto` from the Typed OM (both engines): resolved, it
 * is the free space the content leaves, which the element units change.
 */
const STYLES_FN = `
	function stylesOf(selector) {
		return [...document.querySelectorAll(selector)].map((el) => {
			const cs = getComputedStyle(el);
			const typed = el.computedStyleMap?.();
			const out = { tag: el.localName, cls: el.getAttribute('class') || '' };
			for (const name of cs) {
				if (name.startsWith('--') || name.startsWith('-webkit-')) continue;
				out[name] = cs.getPropertyValue(name);
				if (typed && name.startsWith('margin') && String(typed.get(name)) === 'auto') {
					out[name] = 'auto';
				}
			}
			const parent = el.parentElement;
			if (parent) {
				const ratio = parseFloat(cs.fontSize) / parseFloat(getComputedStyle(parent).fontSize);
				out['font-size (relative to parent)'] = ratio.toFixed(3);
			}
			return out;
		});
	}`;

const styles = (page, selector) =>
	page.evaluate(new Function('args', `${STYLES_FN} return stylesOf(args.selector);`), {
		selector
	});

/*
 * Set by the engine, not by any rule: WebKit gives an <option> in a listbox a
 * min-height from its select's line metrics, which differs between two renders
 * of the same rules.
 */
const ENGINE_SET = { option: new Set(['min-height', 'min-block-size']) };

/*
 * WebKit draws a <select> as a native control and picks its size (small,
 * regular, large), and its corner radius, from the font-size: 5px at the bare
 * render's 16px, 6px at the base step's 32px (measured). A step, not a
 * proportion, so emRelative cannot read it as inheritance.
 */
const SIZED_BY_FONT = { select: /^border-(top|bottom|start|end)-(left|right|start|end)-radius$/ };

/*
 * A length that moved exactly with its element's font-size is a UA em
 * following the size body inherits (an <option>'s gap, a <meter>'s offset):
 * inheritance, not a rule reaching the element. Compared as a fraction of the
 * font-size where that differs; a length set in px still shows as a change.
 */
function emRelative(value, fontSize) {
	if (!/^(-?[\d.]+px\s*)+$/.test(value)) return value;
	return value
		.trim()
		.split(/\s+/)
		.map((px) => (parseFloat(px) / parseFloat(fontSize)).toFixed(3))
		.join(' ');
}

/** Differences between two lists of styles, element by element, minus `exclude`. */
function differences(expected, actual, exclude = []) {
	const skip = new Set(['tag', 'cls', ...exclude]);
	const out = [];
	expected.forEach((want, i) => {
		const got = actual[i];
		const resized = want['font-size'] !== got['font-size'];
		for (const [name, value] of Object.entries(want)) {
			if (skip.has(name) || MOTION.test(name)) continue;
			if (ENGINE_SET[want.tag]?.has(name)) continue;
			if (resized && SIZED_BY_FONT[want.tag]?.test(name)) continue;
			if (
				resized &&
				emRelative(got[name], got['font-size']) === emRelative(value, want['font-size'])
			) {
				continue;
			}
			if (normalise(name, got[name]) !== normalise(name, value)) {
				out.push(`<${want.tag} class="${want.cls}"> ${name}: "${value}" → "${got[name]}"`);
			}
		}
	});
	return out;
}

const CONTEXTUAL = [...INHERITED, ...DERIVED];

/*
 * Transitions and animations are timing, not a default's look, and the duration
 * tokens zero them under reduced motion; nothing here is about motion.
 */
const MOTION = /^(transition|animation)/;

/*
 * Chromium reports a flex or grid item's unset min-width as `auto` and any
 * other element's as `0px`. Which one depends on the parent's layout, not on
 * the element's rules.
 */
function normalise(name, value) {
	if (/^min-(width|height|inline-size|block-size)$/.test(name) && value === 'auto') return '0px';
	// A flex or grid item is blockified by its parent, whatever it declares.
	if (name === 'display') return value.replace(/^inline-(?!$)/, '');
	// The minified build writes `background: none` as `0 0`; the same position.
	if (name === 'background-position' && value === '0% 0%') return '0px 0px';
	if (/^background-position-[xy]$/.test(name) && value === '0%') return '0px';
	return value;
}

/*
 * Boxes a component marks but does not draw. The look of each is its
 * element's, so it comes from the element unit when that is loaded and from
 * the page's own styles when not; the component adds one thing to it.
 */
const DELEGATED = {
	'ergo-dropdown-trigger': "the page's button: the dropdown adds a chevron; its look is a button's"
};

/*
 * The docs site's own stylesheet, without its imports of Tailwind and the
 * library: it places the breadcrumb and the pager and spaces the cards, in
 * both renderings alike.
 */
const DOCS_CSS = readFileSync(join(STYLES, '../../routes/layout.css'), 'utf8').replace(
	/^@import\s+['"](tailwindcss|@ergoui\/ergoui)['"];\s*$/gm,
	''
);

async function render(page, css, body, htmlAttributes = '') {
	await page.setContent(
		`<!doctype html><html ${htmlAttributes}><head><meta charset="utf-8"><style>${css}</style></head><body>${body}</body></html>`
	);
	await waitForStyleSettle(page);
}

/** Styles of the component's own boxes, and of each modal dialog among them while open. */
async function measure(page, selector) {
	const closed = await styles(page, selector);
	const open = await page.evaluate(
		new Function(
			'args',
			`${STYLES_FN}
			const out = [];
			for (const dialog of document.querySelectorAll(args.selector)) {
				if (dialog.localName !== 'dialog') continue;
				dialog.showModal();
				const cs = getComputedStyle(dialog);
				const backdrop = getComputedStyle(dialog, '::backdrop');
				out.push({
					tag: 'dialog (open)', cls: dialog.getAttribute('class') || '',
					'border-top-style': cs.borderTopStyle, 'border-top-color': cs.borderTopColor,
					'background-color': cs.backgroundColor, color: cs.color, 'box-shadow': cs.boxShadow,
					'::backdrop background-color': backdrop.backgroundColor,
					'html overflow-y': getComputedStyle(document.documentElement).overflowY,
					'html scrollbar-gutter': getComputedStyle(document.documentElement).scrollbarGutter
				});
				dialog.close();
			}
			return out;`
		),
		{ selector }
	);
	return [...closed, ...open];
}

/** Only differences on boxes whose class names this component, and that it draws. */
function isOwn(difference, name) {
	const cls = difference.match(/class="([^"]*)"/)?.[1] ?? '';
	if (cls.split(/\s+/).some((c) => c in DELEGATED)) return false;
	return cls
		.split(/\s+/)
		.some(
			(c) => c === `ergo-${name}` || c.startsWith(`ergo-${name}-`) || c.startsWith(`ergo-${name}--`)
		);
}

const COMPONENTS = readdirSync(join(STYLES, 'extra/components'))
	.filter((f) => f.endsWith('.css'))
	.map((f) => f.replace(/\.css$/, ''))
	.sort();

test.describe('Entry points: the experimental components', () => {
	test.beforeEach(async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.mobile);
		await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
	});

	test('the inventory of components is not empty', () => {
		expect(COMPONENTS.length).toBeGreaterThanOrEqual(11);
	});

	for (const name of COMPONENTS) {
		test(`ergo-${name} looks the same without the page and element units`, async ({ page }) => {
			const route = `/docs/extra/components/${name}`;
			const own = `[class*="ergo-${name}"]`;
			const exclude = CONTEXTUAL.filter((p) => p !== 'color');

			await page.goto(route, { waitUntil: 'networkidle' });
			await waitForStyleSettle(page);
			const { html, attributes, rootSize } = await page.evaluate(() => {
				const body = document.body.cloneNode(true);
				body.querySelectorAll('script').forEach((s) => s.remove());
				const root = document.documentElement;
				return {
					html: body.innerHTML,
					attributes: root
						.getAttributeNames()
						.map((n) => `${n}="${root.getAttribute(n)}"`)
						.join(' '),
					rootSize: getComputedStyle(root).fontSize
				};
			});
			const whole = await measure(page, own);

			// Everything but the page and element units. The spec pages arrange
			// components with the layout classes, which are experimental, and nest
			// one in another, and neither is a dependency this test is about.
			const css = await compileEntries(
				[
					'core.css',
					'extra/colors/colors.css',
					'more/base.css',
					'extra/colors/viridis.css',
					'extra/regions.css',
					'extra/layouts.css',
					'extra/components.css'
				],
				{
					candidates: classCandidates(html),
					append: DOCS_CSS
				}
			);
			// The same rem: without core/responsive-rem-utilities.css the root would be the
			// browser's default.
			await render(page, `${css}\n:root { font-size: ${rootSize}; }`, html, attributes);
			const alone = await measure(page, own);

			expect(whole.length, `precondition: ${route} shows ergo-${name}`).toBeGreaterThan(0);
			expect(
				differences(whole, alone, exclude).filter((d) => isOwn(d, name)),
				`ergo-${name} looks different without the page and element units, so it depends on them`
			).toEqual([]);
		});
	}
});
