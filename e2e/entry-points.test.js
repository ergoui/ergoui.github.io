/**
 * Entry points: each layer keeps to itself. Core and more/base alone change
 * nothing, an element unit only its elements, a core part needs only the parts
 * recorded for it, and ergo-base and ergo-base-off bound the units. The docs site shows
 * one configuration, so each test compiles its own (e2e/compile.js), renders it
 * and compares computed styles, minus what comes from context: inherited
 * properties and derived geometry. Both engines, since the variant's selector
 * matching is the engine's.
 */

import { expect, test } from '@playwright/test';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { compileEntries as compileFiles, compileImports, ROOT, STYLES } from './compile.js';
import { VIEWPORTS, waitForStyleSettle } from './fixtures.js';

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

async function render(page, css, body, htmlAttributes = '') {
	await page.setContent(
		`<!doctype html><html ${htmlAttributes}><head><meta charset="utf-8"><style>${css}</style></head><body>${body}</body></html>`
	);
	await waitForStyleSettle(page);
}

/*
 * One of every rendered element, in the structures it needs: list items in
 * lists, cells in a table, controls in a form. Nothing is nested inside an
 * element that changes colour (mark), so a currentColor border elsewhere
 * cannot move with it. Images are data URIs, so nothing waits on the network.
 */
const PIXEL = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='20'/%3E`;
const SPECIMEN = `
	<header><nav><a href="#x">Link in a nav</a></nav></header>
	<main>
		<article><section>
			<h1>One</h1><h2>Two</h2><h3>Three</h3><h4>Four</h4><h5>Five</h5><h6>Six</h6>
			<hgroup><h2>Grouped</h2><p>Subtitle</p></hgroup>
			<p>Text with <a href="#x">a link</a>, <strong>strong</strong>, <b>b</b>, <em>em</em>,
				<i>i</i>, <cite>cite</cite>, <dfn>dfn</dfn>, <var>var</var>, <small>small</small>,
				<abbr title="abbreviation">abbr</abbr>, <sub>sub</sub>, <sup>sup</sup>, <s>s</s>,
				<u>u</u>, <code>code</code>, <kbd>kbd</kbd>, <samp>samp</samp>, <ins>ins</ins>,
				<del>del</del>, <q>q</q>, <time>time</time>, <data value="1">data</data>,
				<span>span</span>, <bdi>bdi</bdi>, <bdo dir="rtl">bdo</bdo>,
				<ruby>ruby<rp>(</rp><rt>rt</rt><rp>)</rp></ruby>, line<br>break, w<wbr>br.</p>
			<p><mark>mark</mark></p>
			<p><em>Outer <em>inner</em></em> <i>outer <cite>inner</cite></i>
				<cite>outer <i>inner</i> <dfn>inner</dfn> <var>inner</var></cite></p>
			<ul><li>One<ul><li>Two<ul><li>Three</li></ul></li></ul></li></ul>
			<ol><li>One</li><li>Two</li></ol>
			<menu><li>Command</li></menu>
			<dl><dt>Term</dt><dd>Description</dd><dt>Term</dt><dd>Description</dd></dl>
			<blockquote><p>Quoted</p></blockquote>
			<hr>
			<div style="display: flex"><span>A</span><hr aria-orientation="vertical"><span>B</span></div>
			<figure><img src="${PIXEL}" alt="" width="40" height="20"><figcaption>Caption</figcaption></figure>
			<pre><code>pre &gt; code</code></pre>
			<address>Address</address>
			<aside>Aside</aside>
			<search>Search</search>
			<table>
				<caption>Caption</caption>
				<colgroup><col></colgroup>
				<thead><tr><th>Head</th></tr></thead>
				<tbody><tr><td>Cell</td></tr></tbody>
				<tfoot><tr><td>Foot</td></tr></tfoot>
			</table>
			<details open><summary>Summary</summary><p>Details</p></details>
			<dialog>Dialog</dialog>
			<form>
				<fieldset><legend>Legend</legend>
					<label for="t">Label</label><input id="t" type="text" placeholder="placeholder">
					<input><input type="email"><input type="number"><input type="date">
					<label><input type="checkbox"> Checkbox</label>
					<label><input type="radio"> Radio</label>
					<input type="color"><input type="range"><input type="file">
					<input type="button" value="Input button"><input type="submit"><input type="reset">
					<input type="text" disabled><button type="button" disabled>Disabled</button>
				</fieldset>
				<textarea></textarea>
				<select><option>Option</option><optgroup label="Group"><option>Two</option></optgroup></select>
				<select multiple><option>One</option></select>
				<button type="button">Button</button>
				<output>Output</output>
				<progress value="0.5"></progress>
				<meter value="0.5"></meter>
			</form>
			<picture><source srcset="${PIXEL}"><img src="${PIXEL}" alt="" width="40" height="20"></picture>
			<svg width="40" height="20"></svg>
			<video width="40" height="20"></video>
			<audio controls></audio>
			<canvas width="40" height="20"></canvas>
			<iframe title="Frame" srcdoc="" width="40" height="20"></iframe>
			<embed type="image/svg+xml" src="${PIXEL}" width="40" height="20">
			<object type="image/svg+xml" data="${PIXEL}" width="40" height="20"></object>
			<map name="m"><area shape="rect" coords="0,0,1,1" href="#x" alt="Area"></map>
			<div>Division</div>
		</section></article>
	</main>
	<footer>Footer</footer>`;

/** What an element unit is compiled after: core, the colours it still reads, and more/base. */
/** The switch's classes are always in the markup's candidates, as a scanner would find them. */
const compileEntries = (files, { candidates = [], ...options } = {}) =>
	compileFiles(files, { ...options, candidates: ['ergo-base', 'ergo-base-off', ...candidates] });

const BASE = ['core.css', 'extra/colors/colors.css', 'more/base.css'];

/** The HTML categories: the folders in more/ but base. */
const CATEGORIES = readdirSync(join(STYLES, 'more')).filter(
	(entry) => entry !== 'base' && statSync(join(STYLES, 'more', entry)).isDirectory()
);

/** Every element unit, by its path under src/lib/styles. */
function units() {
	const out = [];
	for (const category of CATEGORIES) {
		const path = join(STYLES, 'more', category);
		for (const file of readdirSync(path)) {
			if (file.endsWith('.css')) out.push(relative(STYLES, join(path, file)));
		}
	}
	return out.sort();
}

/** The element names a unit's selectors mention — what it may touch. */
function elementsOf(file) {
	const css = readFileSync(join(STYLES, file), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
	const names = new Set();
	for (const [, selector] of css.matchAll(/([^{}@;]+)\{/g)) {
		const withoutNegation = selector.replace(/:not\([^)]*\)/g, ' ');
		for (const [, name] of withoutNegation.matchAll(/(?:^|[\s>+~,(])\s*([a-z][a-z0-9]*)/g)) {
			names.add(name);
		}
	}
	return names;
}

test.describe('Entry points', () => {
	test.beforeEach(async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.mobile);
		await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
	});

	test('the inventory of units is not empty', () => {
		// A broken directory walk would otherwise make every test below pass by
		// generating none.
		expect(units().length).toBeGreaterThanOrEqual(50);
	});

	// Core is inert too: responsive rem waits for its utility, which SPECIMEN does not write.
	for (const files of [['core.css'], ['core.css', 'more/base.css']]) {
		test(`${files.join(' + ')} renders exactly what Tailwind alone renders`, async ({ page }) => {
			const all = ['html', 'body', 'body *'].join(', ');
			await render(page, await compileEntries([]), SPECIMEN);
			const bare = await styles(page, all);
			await render(page, await compileEntries(files), SPECIMEN);
			const imported = await styles(page, all);

			expect(
				differences(bare, imported),
				`${files.join(' + ')} must be inert: these changed by importing it`
			).toEqual([]);
		});
	}

	const OPT_IN = [
		['hr', 'grouping/hr', (c) => `<hr${c}>`],
		['p', 'grouping/p', (c) => `<p${c}>Text</p>`],
		['ul', 'grouping/lists', (c) => `<ul${c}><li>Item</li></ul>`],
		['ol', 'grouping/lists', (c) => `<ol${c}><li>Item</li></ol>`],
		['li', 'grouping/lists', (c) => `<ul><li${c}>Item</li></ul>`],
		['dl', 'grouping/dl', (c) => `<dl${c}><dt>Term</dt><dd>Text</dd></dl>`],
		['dt', 'grouping/dl', (c) => `<dl><dt${c}>Term</dt><dd>Text</dd></dl>`],
		['dd', 'grouping/dl', (c) => `<dl><dt>Term</dt><dd${c}>Text</dd></dl>`],
		['blockquote', 'grouping/blockquote', (c) => `<blockquote${c}>Text</blockquote>`],
		['figure', 'grouping/figure', (c) => `<figure${c}>Text</figure>`],
		['figcaption', 'grouping/figure', (c) => `<figure><figcaption${c}>Text</figcaption></figure>`],
		['pre', 'grouping/pre', (c) => `<pre${c}>Text</pre>`],
		// Not tr, which has only a hover.
		['table', 'tabular/table', (c) => `<table${c}><tr><td>Cell</td></tr></table>`],
		['caption', 'tabular/table', (c) => `<table><caption${c}>Text</caption></table>`],
		['th', 'tabular/table', (c) => `<table><thead><tr><th${c}>Head</th></tr></thead></table>`],
		['td', 'tabular/table', (c) => `<table><tr><td${c}>Cell</td></tr></table>`],
		['a', 'text-level/a', (c) => `<p><a href="#x"${c}>Text</a></p>`],
		['abbr', 'text-level/abbr', (c) => `<p><abbr title="Text"${c}>Text</abbr></p>`],
		// Not the italics, sub or sup, which look the same without the unit: it
		// restates the browser's or preflight's own style.
		['ins', 'edits/ins', (c) => `<p><ins${c}>Text</ins></p>`],
		['del', 'edits/del', (c) => `<p><del${c}>Text</del></p>`],
		['address', 'document/address', (c) => `<address${c}>Text</address>`],
		['details', 'interactive/details', (c) => `<details${c}><summary>Text</summary></details>`],
		['summary', 'interactive/details', (c) => `<details><summary${c}>Text</summary></details>`],
		// Not img or video, which preflight caps already.
		...['svg', 'canvas', 'iframe', 'embed', 'object', 'audio'].map((tag) => [
			tag,
			`embedded/${tag}`,
			(c) => `<div><${tag}${c}></${tag}></div>`
		]),
		...['b', 'code', 'kbd', 'mark', 's', 'samp', 'small', 'strong', 'u'].map((tag) => [
			tag,
			`text-level/${tag}`,
			(c) => `<p><${tag}${c}>Text</${tag}></p>`
		]),
		...[1, 2, 3, 4, 5, 6].map((n) => [`h${n}`, `headings/h${n}`, (c) => `<h${n}${c}>Text</h${n}>`]),
		['form', 'forms/form', (c) => `<form${c}>Text</form>`],
		['fieldset', 'forms/fieldset', (c) => `<fieldset${c}><legend>Text</legend></fieldset>`],
		['legend', 'forms/fieldset', (c) => `<fieldset><legend${c}>Text</legend></fieldset>`],
		['label', 'forms/label', (c) => `<p>Text</p><label${c}>Text</label>`],
		['textarea', 'forms/textarea', (c) => `<textarea${c}></textarea>`],
		['select', 'forms/select', (c) => `<select${c}><option>Text</option></select>`],
		['button', 'forms/button', (c) => `<button type="button"${c}>Text</button>`],
		['output', 'forms/output', (c) => `<output${c}>Text</output>`],
		['progress', 'forms/progress', (c) => `<progress value="0.5"${c}></progress>`],
		['meter', 'forms/meter', (c) => `<meter value="0.5"${c}></meter>`],
		['input', 'forms/button', (c) => `<input type="submit"${c}>`, 'button'],
		['input', 'forms/input-text', (c) => `<input type="email"${c}>`, 'input-text'],
		...['checkbox', 'radio'].map((type) => [
			'input',
			'forms/input-checkbox-radio',
			(c) => `<input type="${type}"${c}>`,
			`input-${type}`
		]),
		[
			'label',
			'forms/input-checkbox-radio',
			(c) => `<label${c}><input type="checkbox"> Text</label>`,
			'label-wrapping'
		],
		...['color', 'range', 'file'].map((type) => [
			'input',
			`forms/input-${type}`,
			(c) => `<input type="${type}"${c}>`,
			`input-${type}`
		])
	].map(([tag, unit, markup, name = tag]) => [tag, `more/${unit}.css`, markup, `ergo-${name}`]);

	for (const [tag, unit, markup, name] of OPT_IN) {
		test(`<${tag}> waits for ergo-base or ${name} (${unit})`, async ({ page }) => {
			const compile = (files) => compileEntries(files, { candidates: [name] });
			const without = await compile(BASE);
			const css = await compile([...BASE, unit]);
			const look = async (sheet, body, attributes) => {
				await render(page, sheet, body, attributes);
				return styles(page, tag);
			};
			// An li or a dd inherits from the list around it, which a container styles too.
			const compare = (a, b) => differences(a, b, CONTEXTUAL);
			const plain = await look(without, markup(''));
			const named = await look(css, markup(` class="${name}"`));

			// The same markup, so every property counts, inherited ones too.
			expect(differences(plain, await look(css, markup(''))), 'imported, not named').toEqual([]);
			expect(differences(plain, named), `${name} must style the element`).not.toEqual([]);
			expect(
				compare(named, await look(css, `<div class="ergo-base">${markup('')}</div>`)),
				`in ergo-base it must look like ${name}`
			).toEqual([]);
			expect(
				compare(named, await look(css, markup(''), 'class="ergo-base"')),
				`with ergo-base on the root it must look like ${name}`
			).toEqual([]);
			expect(
				compare(
					plain,
					await look(css, `<div class="ergo-base-off">${markup('')}</div>`, 'class="ergo-base"')
				),
				'off inside a container stops it'
			).toEqual([]);
		});
	}

	/*
	 * Tailwind orders utilities by property, shorthands first, so a class setting
	 * margin-bottom would beat m-1 without its sort key.
	 */
	test("a Tailwind utility beside an element's class wins", async ({ page }) => {
		const files = units();
		const classes = files.flatMap((unit) =>
			[...readFileSync(join(STYLES, unit), 'utf8').matchAll(/@utility (ergo-[\w-]+)/g)].map(
				(m) => m[1]
			)
		);
		expect(classes.length).toBeGreaterThanOrEqual(70);
		const UTILITIES = {
			'm-1': ['margin-top', 'margin-bottom', 'margin-left'],
			'my-1': ['margin-top', 'margin-bottom'],
			'p-1': ['padding-top', 'padding-bottom', 'padding-left'],
			'py-1': ['padding-top', 'padding-bottom'],
			'px-1': ['padding-left', 'padding-right'],
			'border-0': ['border-top-width', 'border-bottom-width'],
			'rounded-none': ['border-top-left-radius'],
			'font-normal': ['font-weight'],
			'leading-6': ['line-height'],
			'opacity-100': ['opacity'],
			'max-w-none': ['max-width'],
			'min-h-1': ['min-height'],
			grid: ['display']
		};
		const css = await compileEntries([...BASE, ...files], {
			candidates: [...classes, ...Object.keys(UTILITIES)]
		});
		await render(page, css, '');
		const lost = await page.evaluate(
			([classes, utilities]) => {
				// Each place a class has a nested rule for: a list in a list, a first
				// child, a cell in a section, an item or a fieldset holding a block.
				const places = [
					['<div>', ''],
					['<div><p></p>', ''],
					['<ul><li><ul><li>', '<p></p>'],
					['<fieldset><legend></legend>', '<legend></legend>'],
					['<table><thead><tr>', ''],
					['<table><tfoot><tr>', '']
				];
				const out = [];
				for (const [around, inside] of places) {
					const host = document.createElement('div');
					host.innerHTML = around;
					document.body.append(host);
					let parent = host;
					while (parent.lastElementChild && !/^(p|legend)$/.test(parent.lastElementChild.localName))
						parent = parent.lastElementChild;
					for (const name of classes) {
						for (const [utility, properties] of Object.entries(utilities)) {
							const look = (className) => {
								const el = document.createElement('div');
								el.setAttribute('aria-orientation', 'vertical');
								el.setAttribute('multiple', '');
								el.className = className;
								el.innerHTML = inside;
								parent.append(el);
								const cs = getComputedStyle(el);
								const values = properties.map((p) => cs.getPropertyValue(p)).join(' ');
								el.remove();
								return values;
							};
							const [both, alone] = [look(`${name} ${utility}`), look(utility)];
							if (both !== alone) out.push(`${around} ${name} ${utility}: ${both}, not ${alone}`);
						}
					}
					host.remove();
				}
				return out;
			},
			[classes, UTILITIES]
		);
		expect(lost).toEqual([]);
	});

	test('body text waits for ergo-base, on the root or a container', async ({ page }) => {
		const without = await compileEntries(BASE);
		const css = await compileEntries([...BASE, 'more/document/body.css']);
		const text = async (sheet, attributes, container = '') => {
			await render(page, sheet, `<div${container}><span>Text</span></div>`, attributes);
			return page.evaluate(() => {
				const root = getComputedStyle(document.documentElement);
				const s = getComputedStyle(document.querySelector('span'));
				return [root.lineHeight, s.fontSize, s.fontSizeAdjust, s.lineHeight, s.hyphens];
			});
		};
		const plain = await text(without, '');
		const root = await text(css, 'class="ergo-base"');
		const base = await text(css, '', ' class="ergo-base"');

		expect(await text(css, ''), 'imported, not named').toEqual(plain);
		expect(root[1], 'on the root it sets the text').not.toBe(plain[1]);
		expect(base.slice(1), 'a container holds the same text').toEqual(root.slice(1));
		expect(base[0], 'and leaves the root alone').toBe(plain[0]);
		expect(
			await text(css, '', ' class="ergo-base ergo-base-off"'),
			'off on the container stops it'
		).toEqual(plain);
	});

	test('dialog waits for ergo-base, and so does its scroll lock', async ({ page }) => {
		const without = await compileEntries(BASE);
		const css = await compileEntries([...BASE, 'more/interactive/dialog.css']);
		const open = async (sheet, attributes, container = '') => {
			await render(page, sheet, `<div${container}><dialog>Text</dialog></div>`, attributes);
			return page.evaluate(() => {
				const dialog = document.querySelector('dialog');
				dialog.showModal();
				const s = getComputedStyle(dialog);
				return [getComputedStyle(document.documentElement).overflowY, s.padding, s.borderRadius];
			});
		};
		const plain = await open(without, '');
		const root = await open(css, 'class="ergo-base"');

		expect(await open(css, ''), 'imported, not named').toEqual(plain);
		expect(root[0], 'the page behind stops scrolling').toBe('hidden');
		expect(root[1], 'and the dialog is styled').not.toBe(plain[1]);
		expect(await open(css, '', ' class="ergo-base"'), 'in a container').toEqual(root);
		expect(
			await open(css, 'class="ergo-base"', ' class="ergo-base-off"'),
			'off around it stops both'
		).toEqual(plain);
	});

	for (const unit of units()) {
		test(`${unit} changes nothing outside its own elements`, async ({ page }) => {
			const mine = elementsOf(unit);
			const bare = await compileEntries(BASE);
			const withUnit = await compileEntries([...BASE, unit]);
			await render(page, bare, SPECIMEN);
			const before = await styles(page, 'body *');
			await render(page, withUnit, SPECIMEN);
			const after = await styles(page, 'body *');

			const outside = (list) => list.filter((s) => !mine.has(s.tag));
			const reached = differences(outside(before), outside(after), [
				...CONTEXTUAL,
				'font-size (relative to parent)'
			]);
			expect(reached, `${unit} reaches elements it does not name`).toEqual([]);

			// It adds rules: a unit that compiles to nothing is a broken import. Not
			// "changes a pixel": some units restate preflight on purpose.
			expect(withUnit.length, `${unit} compiled to nothing`).toBeGreaterThan(bare.length);
		});
	}
});

/* Rules a unit may state outside the ergo-base variant. */
const OUTSIDE_THE_VARIANT = [
	/^:root:has\(dialog:modal/ // the page behind a dialog
];

const squash = (css) =>
	css
		.replace(/\s+/g, ' ')
		.replace(/\s*([(),>])\s*/g, '$1')
		.trim();

/** The top-level rules of a unit's `@layer base`, as [selector, body] pairs. */
function topLevelRules(file) {
	const css = readFileSync(join(STYLES, file), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
	const start = css.indexOf('@layer base {');
	const rules = [];
	let depth = 0;
	let prelude = '';
	let body = '';
	for (let i = start + '@layer base {'.length; i < css.length; i++) {
		const ch = css[i];
		if (depth === 0) {
			if (ch === '{') {
				depth = 1;
				body = '';
			} else if (ch === '}') break;
			else prelude += ch;
		} else {
			if (ch === '{') depth++;
			if (ch === '}') depth--;
			if (depth === 0) {
				rules.push([prelude.trim(), body]);
				prelude = '';
			} else body += ch;
		}
	}
	return rules;
}

test.describe('Entry points: ergo-base and ergo-base-off', () => {
	const WITHOUT = [...BASE, 'extra/colors/scheme.css', 'more/focus.css'];
	const WITH = [...WITHOUT, 'more/elements.css'];
	// Calibrated, as a page using the defaults is: responsive rem waits for its utility.
	const compile = (files, options = {}) =>
		compileEntries(files, { ...options, candidates: ['ergo-responsive-rem'] });
	const CALIBRATED = 'class="ergo-responsive-rem ergo-base"';
	const CALIBRATED_OFF = 'class="ergo-responsive-rem ergo-base ergo-base-off"';

	test.beforeEach(async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.mobile);
		await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
	});

	test('every element unit puts each of its rules under the ergo-base variant', () => {
		const strays = [];
		for (const unit of units()) {
			for (const [selector, body] of topLevelRules(unit)) {
				if (OUTSIDE_THE_VARIANT.some((rule) => rule.test(squash(selector)))) continue;
				if (/^\s*@variant ergo-base \{[^{}]*\}\s*$/.test(body)) continue;
				strays.push(`${unit}: "${squash(selector)}" applies without ergo-base`);
			}
		}
		expect(strays).toEqual([]);
	});

	test('inside off, every element computes what it would with no element units', async ({
		page
	}) => {
		const markup = `<div class="ergo-base-off">${SPECIMEN}</div>`;
		const inside = '.ergo-base-off, .ergo-base-off *';
		await render(page, await compile(WITHOUT), markup, CALIBRATED);
		const [noneBoundary, ...none] = await styles(page, inside);
		await render(page, await compile(WITH), markup, CALIBRATED);
		const [offBoundary, ...off] = await styles(page, inside);

		expect(
			differences(none, off, DERIVED),
			'an element inside ergo-base-off still takes an element default (or the leading leaks in)'
		).toEqual([]);
		// The boundary's size is compared absolutely, not as a ratio to body (the
		// base step with the units, the root's size without): it must give the root's back.
		expect(
			differences([noneBoundary], [offBoundary], [...DERIVED, 'font-size (relative to parent)']),
			'the boundary must give back what an element with no element units inherits'
		).toEqual([]);
	});

	test('off on the root leaves an ergo-base region of its own styled', async ({ page }) => {
		const markup = `<div id="bare">${SPECIMEN}</div><section class="ergo-base">${SPECIMEN}</section>`;
		const bare = '#bare, #bare *';
		const region = 'section.ergo-base *';

		await render(page, await compile(WITHOUT), markup, CALIBRATED);
		const none = await styles(page, bare);
		await render(page, await compile(WITH), markup, CALIBRATED);
		const everywhere = await styles(page, region);
		await render(page, await compile(WITH), markup, CALIBRATED_OFF);
		const optInBare = await styles(page, bare);
		const optInRegion = await styles(page, region);

		expect(
			differences(none, optInBare, DERIVED),
			'outside every ergo-base region of such a page, an element default still applies'
		).toEqual([]);
		expect(
			differences(everywhere, optInRegion, DERIVED),
			'inside the region, the elements must look as they do on an ordinary page'
		).toEqual([]);
	});

	test('an off inside such a region stops them again', async ({ page }) => {
		const markup = `<section class="ergo-base"><div class="ergo-base-off">${SPECIMEN}</div></section>`;
		// div: on this page <html> carries ergo-base-off as well.
		const inside = 'div.ergo-base-off *';
		await render(page, await compile(WITHOUT), markup, CALIBRATED);
		const none = await styles(page, inside);
		await render(page, await compile(WITH), markup, CALIBRATED_OFF);
		const hole = await styles(page, inside);

		expect(differences(none, hole, DERIVED)).toEqual([]);
	});

	/*
	 * The nearest switch decides, at any depth: one wrapper per name, outermost
	 * first. The `applied` pair is a consumer's own class with @apply; `both` is
	 * the two classes on one wrapper, and the `laptop` rows switch at that tier.
	 */
	const SWITCH = {
		on: 'ergo-base',
		off: 'ergo-base-off',
		both: 'ergo-base ergo-base-off',
		'applied-on': 'applied-on',
		'applied-off': 'applied-off',
		'laptop-on': 'ergo-base-off laptop:ergo-base',
		'laptop-off': 'ergo-base laptop:ergo-base-off'
	};
	const APPLIED = `.applied-on { @apply ergo-base; } .applied-off { @apply ergo-base-off; }`;
	const NESTED = [
		['on', true],
		['off', false],
		['both', false],
		['on off', false],
		['on both', false],
		['on on off', false],
		['on off on', true],
		['on off off on', true],
		['off on off', false],
		['on off on off', false],
		['on off on off on off', false],
		['on off on off on off on', true],
		['applied-on', true],
		['applied-on applied-off', false],
		['on applied-off on', true],
		['laptop-on', true],
		['on laptop-on', true],
		['laptop-off', false],
		['on laptop-off', false],
		['on laptop-off on', true]
	];
	const nest = (row, inner) =>
		row
			.split(' ')
			.filter(Boolean)
			.reduceRight((html, name) => `<div class="${SWITCH[name]}">${html}</div>`, inner);

	/** Whether a plain h1 is styled, and the text a plain span inherits. */
	const look = async (page, css, row, root) => {
		await render(page, css, nest(row, '<h1>Text</h1><span>Text</span>'), `class="${root}"`);
		return page.evaluate(() => {
			const s = getComputedStyle(document.querySelector('span'));
			return {
				styled: getComputedStyle(document.querySelector('h1')).fontWeight === '700',
				text: [s.fontSize, s.fontSizeAdjust, s.lineHeight, s.hyphens, s.overflowWrap].join(' ')
			};
		});
	};

	for (const root of ['ergo-responsive-rem', 'ergo-yolo', 'ergo-yolo ergo-base-off']) {
		test(`the nearest switch decides, on <html class="${root}">`, async ({ page }) => {
			await page.setViewportSize(VIEWPORTS.laptop);
			const css = await compileEntries(['index.css'], {
				candidates: [
					'ergo-yolo',
					'ergo-responsive-rem',
					'laptop:ergo-base',
					'laptop:ergo-base-off'
				],
				append: APPLIED
			});
			const on = await look(page, css, '', 'ergo-yolo');
			const off = await look(page, css, '', 'ergo-responsive-rem');
			expect(on.styled).toBe(true);
			expect(off.styled).toBe(false);
			expect(on.text).not.toBe(off.text);

			const wrong = [];
			for (const [row, isOn] of [['', root === 'ergo-yolo'], ...NESTED]) {
				const got = await look(page, css, row, root);
				const want = isOn ? on : off;
				if (got.styled !== want.styled || got.text !== want.text)
					wrong.push(`${row || 'no switch'}: ${JSON.stringify(got)}, not ${JSON.stringify(want)}`);
			}
			expect(wrong).toEqual([]);
		});
	}

	test('the scroll lock follows the nearest switch, to four of them', async ({ page }) => {
		const css = await compile(WITH);
		const wrong = [];
		for (const [row, on] of NESTED) {
			// It reads the markup, so not a switch under a variant or @apply.
			if (/laptop|applied/.test(row) || row.split(' ').length > 4) continue;
			await render(page, css, nest(row, '<dialog>Text</dialog>'));
			const locked = await page.evaluate(() => {
				document.querySelector('dialog').showModal();
				return getComputedStyle(document.documentElement).overflowY === 'hidden';
			});
			if (locked !== on) wrong.push(`${row}: ${locked ? 'locked' : 'free'}`);
		}
		expect(wrong).toEqual([]);
	});

	test('an ergo-base inside another does not reset the size of its text', async ({ page }) => {
		await render(
			page,
			await compile(WITH),
			nest('on', `<div style="font-size: 10px">${nest('on', '<span>Text</span>')}</div>`)
		);
		expect(await page.locator('span').evaluate((el) => getComputedStyle(el).fontSize)).toBe('10px');
	});

	test("a consumer's own element rule, written after the library in the same layer, still wins", async ({
		page
	}) => {
		const consumer = `@layer base { h2 { margin-top: 7px; } hr { padding-top: 3px; } }`;
		await render(page, await compile(WITH, { append: consumer }), SPECIMEN, CALIBRATED);
		const result = await page.evaluate(() => ({
			h2: getComputedStyle(document.querySelector('h2')).marginTop,
			hr: getComputedStyle(document.querySelector('hr')).paddingTop
		}));
		expect(result, 'the boundary must add no specificity and no scope proximity').toEqual({
			h2: '7px',
			hr: '3px'
		});
	});
});

/*
 * The exports map is the interface: a consumer writes `@ergoui/ergoui/more/hr`,
 * never a path. These hold the map and the files to each other both ways, and
 * compile every CSS entry by its package name.
 */
test.describe('Entry points: package exports', () => {
	const PKG = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'));

	/** Resolve `@ergoui/ergoui/<name>` through the exports map, patterns included. */
	function resolveExport(name) {
		const key = `./${name}`;
		if (typeof PKG.exports[key] === 'string') return PKG.exports[key];
		for (const [pattern, target] of Object.entries(PKG.exports)) {
			if (!pattern.endsWith('/*') || typeof target !== 'string') continue;
			const prefix = pattern.slice(0, -1);
			if (key.startsWith(prefix)) return target.replace('*', key.slice(prefix.length));
		}
		return null;
	}

	/** Every CSS entry point the library promises, by name, with the file it must reach. */
	function promised() {
		const out = [
			['more', 'more.css'],
			['more/base', 'more/base.css'],
			['more/focus', 'more/focus.css'],
			['extra/colors', 'extra/colors.css'],
			['more/elements', 'more/elements.css']
		];
		for (const category of CATEGORIES) out.push([`more/${category}`, `more/${category}.css`]);
		for (const unit of units())
			out.push([`more/${unit.split('/').pop().replace('.css', '')}`, unit]);
		return out;
	}

	test.beforeEach(({ browserName }) => {
		test.skip(browserName !== 'chromium', 'reads files and compiles in Node; no engine involved');
	});

	test('every unit, category and layer part has an entry point', () => {
		const wrong = promised()
			.map(([name, file]) => [name, file, resolveExport(name)])
			.filter(([, file, target]) => target !== `./src/lib/styles/${file}`)
			.map(
				([name, file, target]) =>
					`@ergoui/ergoui/${name} → ${target} (expected ./src/lib/styles/${file})`
			);
		expect(wrong).toEqual([]);
	});

	test('every export points at a file that exists', () => {
		const missing = Object.entries(PKG.exports)
			.flatMap(([key, target]) =>
				typeof target === 'string' ? [[key, target]] : Object.entries(target)
			)
			.filter(([, target]) => !target.includes('*'))
			.filter(([, target]) => {
				try {
					return !statSync(join(ROOT, target)).isFile();
				} catch {
					return true;
				}
			})
			.map(([key, target]) => `${key} → ${target}`);
		expect(missing).toEqual([]);
	});

	test('every CSS entry point compiles by its package name, after core, the colours and more/base', async () => {
		const FIRST = [
			'@ergoui/ergoui/core',
			'@ergoui/ergoui/extra/colors',
			'@ergoui/ergoui/more/base'
		];
		const bare = await compileImports(FIRST);
		const broken = [];
		for (const [name] of promised()) {
			if (FIRST.includes(`@ergoui/ergoui/${name}`)) continue;
			try {
				const css = await compileImports([...FIRST, `@ergoui/ergoui/${name}`]);
				if (css.length <= bare.length) broken.push(`@ergoui/ergoui/${name} added nothing`);
			} catch (error) {
				broken.push(`@ergoui/ergoui/${name}: ${error.message.split('\n')[0]}`);
			}
		}
		expect(broken).toEqual([]);
	});
});

test.describe('Entry points: core', () => {
	/**
	 * Each core part and the core parts it needs before it. Read from the source
	 * below, so a dependency added or dropped fails here until it is recorded.
	 */
	const NEEDS = {
		'breakpoints-variants': [],
		'breakpoints-theme': [],
		'spacing-scale-theme': [],
		'text-scale-theme': [],
		'responsive-rem-utilities': ['breakpoints-theme', 'breakpoints-variants'],
		'text-scale-utilities': ['text-scale-theme'],
		'text-box-trim-utilities': ['text-scale-theme'],
		'orientation-variants': []
	};
	/** One hub per suffix, importing every part that has it, and the hubs it needs before it. */
	const HUBS = { theme: [], variants: [], utilities: ['theme', 'variants'] };
	/** Read by core but owned by Tailwind. */
	const TAILWIND = ['--spacing'];

	const source = (part) =>
		readFileSync(join(STYLES, 'core', `${part}.css`), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
	const defines = (css) => ({
		vars: [...css.matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1]),
		variants: [
			...[...css.matchAll(/@custom-variant\s+([\w-]+)/g)].map((m) => m[1]),
			...[...css.matchAll(/--breakpoint-([\w-]+)\s*:/g)].map((m) => m[1])
		]
	});

	test.beforeEach(({ browserName }) => {
		test.skip(browserName !== 'chromium', 'reads files and compiles in Node; no engine involved');
	});

	test('every file in core is a recorded part', () => {
		const files = readdirSync(join(STYLES, 'core')).map((f) => f.replace('.css', ''));
		expect(files.sort()).toEqual([...Object.keys(NEEDS), ...Object.keys(HUBS)].sort());
	});

	test('each hub imports every part with its suffix, and core imports the hubs', () => {
		const imports = (css) =>
			[...css.matchAll(/@import '\.\/(?:core\/)?([\w-]+)\.css'/g)].map((m) => m[1]);
		for (const hub of Object.keys(HUBS)) {
			expect(imports(source(hub)).sort(), `core/${hub}`).toEqual(
				Object.keys(NEEDS)
					.filter((part) => part.endsWith(`-${hub}`))
					.sort()
			);
		}
		expect(imports(readFileSync(join(STYLES, 'core.css'), 'utf8')), 'core').toEqual(
			Object.keys(HUBS)
		);
	});

	test('each part needs exactly the parts recorded for it, and nothing outside core', () => {
		const wrong = [];
		for (const [part, recorded] of Object.entries(NEEDS)) {
			const css = source(part);
			const own = defines(css);
			const needed = new Set();
			const owner = (test) =>
				Object.keys(NEEDS).find((other) => other !== part && test(defines(source(other))));
			for (const [, name] of css.matchAll(/var\(\s*(--[\w-]+)/g)) {
				if (own.vars.includes(name) || TAILWIND.includes(name)) continue;
				const found = owner((d) => d.vars.includes(name));
				if (found) needed.add(found);
				else wrong.push(`${part} reads ${name}, which no core part defines`);
			}
			for (const [, name] of css.matchAll(/@variant\s+([\w-]+)/g)) {
				if (own.variants.includes(name)) continue;
				const found = owner((d) => d.variants.includes(name));
				if (found) needed.add(found);
				else wrong.push(`${part} uses @variant ${name}, which no core part defines`);
			}
			const actual = [...needed].sort();
			if (actual.join() !== [...recorded].sort().join())
				wrong.push(`${part} needs [${actual}], recorded [${recorded}]`);
		}
		expect(wrong).toEqual([]);
	});

	test("more/base's hubs import every file with their suffix, and more/base imports the hubs", () => {
		const base = join(STYLES, 'more/base');
		const imports = (file) =>
			[...readFileSync(file, 'utf8').matchAll(/@import '\.\/(?:base\/)?([\w-]+)\.css'/g)].map(
				(m) => m[1]
			);
		const hubs = Object.keys(HUBS);
		const files = readdirSync(base).map((f) => f.replace('.css', ''));
		expect(hubs.flatMap((hub) => imports(join(base, `${hub}.css`))).sort()).toEqual(
			files.filter((f) => !hubs.includes(f)).sort()
		);
		for (const hub of hubs) {
			const strays = imports(join(base, `${hub}.css`)).filter((f) => !f.endsWith(`-${hub}`));
			expect(strays, `more/base/${hub}`).toEqual([]);
		}
		expect(imports(join(STYLES, 'more/base.css'))).toEqual(hubs);
	});

	test('core and each part compile by package name, after the parts they need', async () => {
		const broken = [];
		const tries = [
			['core'],
			...Object.entries({ ...NEEDS, ...HUBS }).map(([part, needs]) => [
				...needs.map((n) => `core/${n}`),
				`core/${part}`
			])
		];
		for (const names of tries) {
			try {
				await compileImports(names.map((n) => `@ergoui/ergoui/${n}`));
			} catch (error) {
				broken.push(`${names.join(' + ')}: ${error.message.split('\n')[0]}`);
			}
		}
		expect(broken).toEqual([]);
	});
});
