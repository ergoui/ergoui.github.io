/**
 * Element coverage ledger: every rendered element is styled in `elements/` or
 * in OPT_OUT with a reason, never both. "Deliberately unstyled" is a decision,
 * so it is written down. A ledger, not an effect test: whether a rule works is
 * contracts.test.js's question. The one browser check is survival, since a
 * build can drop a rule that reads fine as source.
 */

import { expect, test } from '@playwright/test';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { compileEntries } from './compile.js';

const MORE_DIR = fileURLToPath(new URL('../src/lib/styles/more', import.meta.url));
/** The element units: every folder in more/ but base. */
const UNIT_DIRS = readdirSync(MORE_DIR)
	.filter((entry) => entry !== 'base' && statSync(join(MORE_DIR, entry)).isDirectory())
	.map((entry) => join(MORE_DIR, entry));
const UTILITY_FILES = [
	'more/base/controls-utilities.css',
	'more/base/overlays-utilities.css',
	'more/base/inline-utilities.css',
	'core/text-scale-utilities.css',
	'core/text-box-trim-utilities.css'
].map((f) => fileURLToPath(new URL(`../src/lib/styles/${f}`, import.meta.url)));

/**
 * Every rendered HTML element, by the spec's content categories, the axis
 * `elements/` is organised along. Metadata, scripting and obsolete elements are
 * left out: none renders.
 */
const ELEMENTS = {
	document: [
		'html',
		'body',
		'address',
		'article',
		'aside',
		'footer',
		'header',
		'hgroup',
		'main',
		'nav',
		'search',
		'section'
	],
	headings: ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'],
	grouping: [
		'blockquote',
		'dd',
		'div',
		'dl',
		'dt',
		'figcaption',
		'figure',
		'hr',
		'li',
		'menu',
		'ol',
		'p',
		'pre',
		'ul'
	],
	'text-level': [
		'a',
		'abbr',
		'b',
		'bdi',
		'bdo',
		'br',
		'cite',
		'code',
		'data',
		'dfn',
		'em',
		'i',
		'kbd',
		'mark',
		'q',
		'rp',
		'rt',
		'ruby',
		's',
		'samp',
		'small',
		'span',
		'strong',
		'sub',
		'sup',
		'time',
		'u',
		'var',
		'wbr'
	],
	edits: ['del', 'ins'],
	embedded: [
		'area',
		'audio',
		'canvas',
		'embed',
		'iframe',
		'img',
		'map',
		'object',
		'picture',
		'source',
		'svg',
		'track',
		'video'
	],
	tabular: ['caption', 'col', 'colgroup', 'table', 'tbody', 'td', 'tfoot', 'th', 'thead', 'tr'],
	forms: [
		'button',
		'datalist',
		'fieldset',
		'form',
		'input',
		'label',
		'legend',
		'meter',
		'optgroup',
		'option',
		'output',
		'progress',
		'select',
		'textarea'
	],
	interactive: ['details', 'dialog', 'summary']
};

const ALL_ELEMENTS = Object.values(ELEMENTS).flat();

/**
 * Elements deliberately unstyled, and why: styling them would make a layout
 * decision that belongs to the consumer, or have no visible effect.
 */
const OPT_OUT = {
	html:
		'Its one rule, the body line as its leading, is on the ergo-base utility ' +
		'(document/body.css), because the switch on the root is that class.',
	thead: 'Its cells carry its border (ergo-th).',
	tbody: 'Its rows carry the hover tint (ergo-tr).',
	tfoot: 'Its cells carry its border (ergo-td).',
	// Margins on a section would be the library deciding the consumer's layout;
	// rhythm between sections is opt-in, via ergo-lt-stack and ergo-lt-prose.
	article: 'Pure structure — spacing between sections belongs to the layout primitives.',
	aside: 'Pure structure.',
	footer: 'Pure structure.',
	header: 'Pure structure.',
	main: 'Pure structure.',
	nav: 'Pure structure — ergo-nav-list (Phase 3) styles navigation, the landmark stays neutral.',
	search: 'Pure structure.',
	section: 'Pure structure.',
	hgroup: 'A wrapper; its headings carry the styling.',

	div: 'No semantics to express.',
	span: 'No semantics to express.',

	br: 'Controls line breaking; has no box to style.',
	wbr: 'A break opportunity; renders nothing.',
	rp: 'Fallback parentheses, hidden by the UA wherever ruby is supported.',

	bdi: 'Direction isolation is behaviour, not appearance.',
	bdo: 'Direction override is behaviour, not appearance.',
	data: 'A machine-readable value carrier with no visual role of its own.',
	time: 'Same as data — it carries a machine-readable datetime, not a look.',

	// The UA picks quotation marks from `lang`; setting `quotes` would replace
	// them with one hardcoded convention.
	q: 'UA quotation marks are locale-correct; overriding them is a localisation regression.',

	picture: 'A selection wrapper with no box — the inner <img> is what renders.',
	source: 'Renders nothing.',
	track: 'Renders nothing; cue styling is ::cue, which is out of scope.',
	area: 'A hotspot on an image map, with no box of its own.',
	map: 'A wrapper with no box of its own.',

	col: 'Accepts almost no properties, and column sizing is a per-table decision.',
	colgroup: 'Same.',

	datalist: 'display:none in every UA; the suggestion popup is not stylable.',
	option: 'Historically unstylable. appearance:base-select is Chrome-only and out of scope.',
	optgroup: 'Same as option.',

	ruby: 'UA defaults are adequate and vary by locale convention.',
	rt: 'Same.'
};

/**
 * Element names anywhere in a selector, not only its subject: `tbody tr:hover`
 * is about both. Loose (`details[open] > summary` credits `details`), which
 * suits "has this element been considered". `:not()` is stripped, since it
 * names what a rule excludes. Shared verbatim with the survival test's browser
 * side, so both look for the same pairs.
 */
const SELECTOR_ELEMENTS = `
	function selectorElements(selectorText) {
		const withoutNegation = selectorText.replace(/:not\\([^)]*\\)/g, ' ');
		return [...withoutNegation.matchAll(/(?:^|[\\s>+~,(])\\s*([a-z][a-z0-9]*)/g)].map((m) => m[1]);
	}`;

/** @type {(selectorText: string) => string[]} */
const selectorElements = new Function(`${SELECTOR_ELEMENTS} return selectorElements;`)();

/**
 * The properties each utility in UTILITY_FILES and the units declares: a unit's
 * `@apply ergo-field` authors them as surely as spelling them out. A functional
 * utility is keyed with its `*` (`ergo-text-*`) and found by prefix. `rest` is
 * the source with the utilities cut out, which leaves the rules on elements.
 */
function readUtilities(files) {
	const css = files
		.map((f) => readFileSync(f, 'utf8'))
		.join('\n')
		.replace(/\/\*[\s\S]*?\*\//g, '');
	const found = new Map();
	let rest = '';
	let end = 0;
	for (const match of css.matchAll(/@utility\s+([-\w]+\*?)\s*\{/g)) {
		// The body runs to the matching brace; nested rules (`&::backdrop`) count.
		let depth = 1;
		let i = match.index + match[0].length;
		const from = i;
		for (; depth > 0 && i < css.length; i++) {
			if (css[i] === '{') depth++;
			else if (css[i] === '}') depth--;
		}
		const body = css.slice(from, i - 1).replace(/[{}]/g, ';');
		found.set(match[1], [
			// --tw-sort is Tailwind's sort key, read and never emitted (more/elements.css).
			...[...body.matchAll(/(?:^|;)\s*([-a-zA-Z]+)\s*:/g)]
				.map((m) => m[1])
				.filter((name) => name !== '--tw-sort'),
			...[...body.matchAll(/@apply\s+([^;]+);/g)].flatMap((m) =>
				m[1]
					.trim()
					.split(/\s+/)
					.filter((n) => !n.startsWith('ergo-'))
					.flatMap(tailwindProperties)
			)
		]);
		rest += css.slice(end, match.index);
		end = i;
	}
	return { found, rest: rest + css.slice(end) };
}

/** Tailwind's own utilities the units apply, each with the properties it sets. */
const TAILWIND = await (async () => {
	const names = new Set();
	(function walk(dir) {
		for (const entry of readdirSync(dir)) {
			const path = join(dir, entry);
			if (statSync(path).isDirectory()) walk(path);
			else if (entry.endsWith('.css'))
				for (const [, list] of readFileSync(path, 'utf8').matchAll(/@apply\s+([^;]+);/g))
					for (const name of list.trim().split(/\s+/))
						if (!name.startsWith('ergo-')) names.add(name);
		}
	})(MORE_DIR);
	const css = await compileEntries(['core.css'], { candidates: [...names] });
	const found = new Map();
	for (const [, selector, body] of css.matchAll(/([^{};]+)\{([^{}]*)\}/g)) {
		const name = selector.trim().replaceAll('\\', '').slice(1);
		if (names.has(name))
			found.set(
				name,
				[...body.matchAll(/(?:^|;)\s*([a-z][-a-z]*)\s*:/g)].map((m) => m[1])
			);
	}
	return found;
})();

function tailwindProperties(name) {
	// A variant's rule is nested in its media query, and its base utility says the property.
	const props = TAILWIND.get(name) ?? TAILWIND.get(name.split(':').pop());
	if (!props && !name.includes(':')) throw new Error(`@apply of an unknown utility: ${name}`);
	return props ?? [];
}

/** Strip CSS comments, then collect every (element, property) pair authored in the element units. */
function styledElements() {
	const files = [];
	for (const unitDir of UNIT_DIRS)
		(function walk(dir) {
			for (const entry of readdirSync(dir)) {
				const path = join(dir, entry);
				if (statSync(path).isDirectory()) walk(path);
				else if (entry.endsWith('.css')) files.push(path);
			}
		})(unitDir);

	const utilities = readUtilities([...UTILITY_FILES, ...files]).found;

	const found = new Map(); // element -> Set of properties
	for (const file of files) {
		// An opt-in unit's rule on its element is under the ergo-base variant: unwrapped.
		const css = readUtilities([file]).rest.replace(/@variant ergo-base\s*\{([^{}]*)\}/g, '$1');
		for (const [, selector, body] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
			const sel = selector.trim();
			if (!sel || sel.startsWith('@')) continue;
			const props = [...body.matchAll(/(?:^|;)\s*([-a-zA-Z]+)\s*:/g)].map((m) => m[1]);
			for (const [, names] of body.matchAll(/@apply\s+([^;]+);/g)) {
				for (const name of names.trim().split(/\s+/)) {
					const key = utilities.has(name)
						? name
						: [...utilities.keys()].find((k) => k.endsWith('*') && name.startsWith(k.slice(0, -1)));
					props.push(...(key ? utilities.get(key) : tailwindProperties(name)));
				}
			}
			if (!props.length) continue;

			for (const element of selectorElements(sel)) {
				if (!found.has(element)) found.set(element, new Set());
				for (const prop of props) found.get(element).add(prop);
			}
		}
	}
	return found;
}

const STYLED = styledElements();

test.describe('Element coverage', () => {
	test('every rendered element is styled or explicitly opted out', () => {
		const unconsidered = [];
		for (const [category, elements] of Object.entries(ELEMENTS)) {
			for (const element of elements) {
				if (STYLED.has(element) || element in OPT_OUT) continue;
				unconsidered.push(`${category}/${element}`);
			}
		}
		expect(
			unconsidered,
			'Each of these renders but has no rule in an element unit and no OPT_OUT entry. ' +
				'Style it, or opt it out with a reason.'
		).toEqual([]);
	});

	// Otherwise a styled element could be opted out, with a reason that is false.
	test('no element is both styled and opted out', () => {
		const contradictions = Object.keys(OPT_OUT).filter((el) => STYLED.has(el));
		expect(
			contradictions,
			'These carry an OPT_OUT reason saying they are deliberately unstyled, ' +
				'but elements/ styles them. One of the two is wrong.'
		).toEqual([]);
	});

	/* A typo in OPT_OUT would otherwise silently excuse nothing at all. */
	test('every opted-out element is a real rendered element', () => {
		const unknown = Object.keys(OPT_OUT).filter((el) => !ALL_ELEMENTS.includes(el));
		expect(unknown, 'Not in the rendered-element inventory — typo, or wrong category.').toEqual([]);
	});

	/*
	 * The inventory is the one hand-kept list here and cannot come from the
	 * filesystem, so its size is guarded: a truncated one passes by asking less.
	 */
	test('the element inventory has not been quietly truncated', () => {
		expect(ALL_ELEMENTS.length).toBeGreaterThanOrEqual(100);
		expect(new Set(ALL_ELEMENTS).size, 'duplicate entries').toBe(ALL_ELEMENTS.length);
	});

	/*
	 * Source says what was authored, not what shipped, so this walks the built
	 * CSSOM for every authored (element, property) pair. A floor, not an
	 * equality: preflight also writes base rules and could satisfy a pair. It
	 * still catches a declaration vanishing.
	 */
	test('every authored element declaration survives into the built CSS', async ({ page }) => {
		await page.goto('/docs/more/elements');

		const authored = [...STYLED].map(([element, props]) => [element, [...props]]);

		/*
		 * Matched in the browser, where getPropertyValue('padding') reassembles the
		 * longhands the CSSOM expands a shorthand into. The minifier can ship a
		 * subset (`background: transparent` as background-color), so a longhand
		 * prefix also counts; that lets `border-radius` meet `border`, which is
		 * fine for a test that claims only the declaration arrived in some form.
		 */
		const missing = await page.evaluate(
			new Function(
				'pairs',
				`${SELECTOR_ELEMENTS}
				const byElement = new Map();
				const visit = (rules) => {
					for (const rule of rules) {
						if (rule.cssRules) visit(rule.cssRules);
						if (!rule.selectorText || !rule.style) continue;
						for (const element of selectorElements(rule.selectorText)) {
							if (!byElement.has(element)) byElement.set(element, []);
							byElement.get(element).push(rule.style);
						}
					}
				};
				for (const sheet of document.styleSheets) {
					try {
						visit(sheet.cssRules);
					} catch {
						/* cross-origin sheet; the library's own is same-origin */
					}
				}

				const absent = [];
				for (const [element, props] of pairs) {
					const declarations = byElement.get(element) ?? [];
					for (const prop of props) {
						const present = declarations.some(
							(style) =>
								style.getPropertyValue(prop) !== '' ||
								[...style].some((name) => name.startsWith(prop + '-'))
						);
						if (!present) absent.push(element + ' { ' + prop + ' }');
					}
				}
				return absent;`
			),
			authored
		);

		expect(
			missing,
			'Authored in an element unit but absent from the built CSSOM — the build dropped it.'
		).toEqual([]);
	});
});
