/**
 * Spacing scale ledger: nothing in the library's source bypasses
 * --ergo-space-*, --ergo-radius-* or the leading tokens. A source test, because
 * a bypassed scale renders perfectly: `padding: 0.75em` and
 * `padding: var(--ergo-space-6)` are the same pixels in body text and differ
 * only in a heading, a caption or at another tier. font-size has its own
 * ledger, type-scale-ledger.test.js.
 */

import { expect, test } from '@playwright/test';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const STYLES = new URL('../src/lib/styles', import.meta.url).pathname;
// The whole library, experimental parts included: the ledger reads all of it.
const LIB = new URL('../src/lib', import.meta.url).pathname;

/** Properties whose lengths are spacing and must come from the scale. */
const SPACING_PROPERTY =
	/^(margin|padding|gap|row-gap|column-gap|inset)(-(block|inline|top|right|bottom|left|start|end|x|y))*$|^border[a-z-]*radius$/;

/**
 * Where the scales are defined, so the only files allowed raw lengths. By
 * name, not pattern, so no other file acquires the licence.
 */
const SCALE_SOURCES = ['core/spacing-scale-theme.css', 'more/base/tokens-theme.css'].map((f) =>
	join(STYLES, f)
);

/**
 * Leading is on the grid from `--ergo-line`, `--ergo-space-*`, or `--ergo-leading-x-heights`,
 * which the type scale rounds to whole lines. contracts.test.js measures it.
 */
const ON_THE_GRID =
	/var\(--ergo-space-|var\(--ergo-(?:half-)?line\)|var\(--ergo-leading-x-heights\)/;

/**
 * Leading deliberately off the scale, keyed by the exact `file — declaration`,
 * with its reason. Not filenames: a file exempt by name would be exempt for
 * every line-height it ever grows. A stale key fails as loudly as a missing one.
 */
const LEADING_OPT_OUT = {
	'styles/more/document/body.css — line-height: 1.5':
		"Preflight's ratio, given back on an ergo-base-off boundary: the " +
		"library's leading stops there, and what is inside gets the leading it would " +
		'have had with no element defaults.',
	'styles/more/document/body.css — line-height: inherit':
		'An element with both switches, where nothing around it is on: off undoes ' +
		'the leading ergo-base set, so the text is what it was.',
	'styles/more/text-level/sub-sup.css — line-height: 0':
		'sub/sup. Zeroes the line box so a superscript cannot grow the line it ' +
		'sits in. This is line-box suppression, not leading — there is no ' +
		'baseline-to-baseline distance being expressed.',
	'styles/extra/components/dialog.css — line-height: 1':
		'.ergo-dialog-close. Centres a × glyph inside a box already fixed by ' +
		'--ergo-touch-min. An icon dimension, like the font-size beside it, and ' +
		'deliberately off the reading scales.',
	'styles/extra/components/divider.css — line-height: inherit':
		'.ergo-divider. Undoes the leading a heading brings with it when one is ' +
		'used as the label, so the divider is one line of the text around it. ' +
		'With font-size: inherit beside it; it states no leading of its own.'
};

function cssFiles(dir) {
	const out = [];
	for (const entry of readdirSync(dir)) {
		const full = join(dir, entry);
		if (statSync(full).isDirectory()) out.push(...cssFiles(full));
		else if (entry.endsWith('.css')) out.push(full);
	}
	return out;
}

/** Declarations, with comments stripped so prose can mention any value it likes. */
function declarations(source) {
	const withoutComments = source.replace(/\/\*[\s\S]*?\*\//g, '');
	return [...withoutComments.matchAll(/(^|[;{])\s*([a-z-]+)\s*:\s*([^;{}]+)/gm)].map((m) => ({
		property: m[2],
		value: m[3].trim()
	}));
}

/** Raw em/rem lengths, ignoring anything already inside a var() reference. */
function rawLengths(value) {
	const withoutVars = value.replace(/var\([^)]*\)/g, ' ');
	return [...withoutVars.matchAll(/(?<![\w-])-?[0-9]*\.?[0-9]+(r?em)\b/g)].map((m) => m[0]);
}

test.describe('Spacing scale ledger', () => {
	test('no spacing or radius declaration uses a raw em/rem length', () => {
		const offenders = [];

		for (const file of cssFiles(LIB)) {
			if (SCALE_SOURCES.includes(file)) continue;
			for (const { property, value } of declarations(readFileSync(file, 'utf8'))) {
				if (!SPACING_PROPERTY.test(property)) continue;
				const raw = rawLengths(value);
				if (raw.length) {
					offenders.push(`${file.replace(`${LIB}/`, '')} — ${property}: ${value}`);
				}
			}
		}

		expect(
			offenders,
			'Each of these bypasses the spacing scale. Use --ergo-space-* or ' +
				'--ergo-radius-*; if the value genuinely does not belong on the grid, ' +
				'give it a named token in tokens-theme.css with a stated reason.'
		).toEqual([]);
	});

	/*
	 * The scales are rem because core/responsive-rem-utilities.css makes rem the angular unit;
	 * an em token would pass the test above and defeat it. The exceptions are
	 * glyph-relative: an underline has to clear the descenders of its own text.
	 */
	test('the scales themselves contain no em', () => {
		const source = SCALE_SOURCES.map((f) => readFileSync(f, 'utf8'))
			.join('\n')
			.replace(/\/\*[\s\S]*?\*\//g, '');

		const GLYPH_RELATIVE = [
			'--ergo-underline-offset',
			'--ergo-rule-thickness',
			'--ergo-sup-offset',
			'--ergo-sub-offset'
		];

		const emTokens = [...source.matchAll(/(--ergo-[a-z0-9-]+):\s*([^;]*\bem\b[^;]*);/g)]
			.map((m) => ({ name: m[1], value: m[2].trim() }))
			.filter((t) => !GLYPH_RELATIVE.includes(t.name));

		expect(
			emTokens.map((t) => `${t.name}: ${t.value}`),
			'A scale token in em opts spacing out of the responsive-rem calibration ' +
				'that every other ergonomic claim in this library rests on.'
		).toEqual([]);
	});

	/*
	 * Not folded into the test above: a bypassed line-height has no length
	 * (`1.25` is unitless), so the offence is a missing token, not a literal.
	 * Unitless is the CSS convention, so here the ordinary thing is the mistake.
	 */
	test('every leading declaration comes from the spacing scale', () => {
		const offenders = [];
		const seen = new Set();

		for (const file of cssFiles(LIB)) {
			const short = file.replace(`${LIB}/`, '');
			for (const { property, value } of declarations(readFileSync(file, 'utf8'))) {
				if (property !== 'line-height') continue;
				const entry = `${short} — line-height: ${value}`;
				if (entry in LEADING_OPT_OUT) {
					seen.add(entry);
					continue;
				}
				if (!ON_THE_GRID.test(value)) offenders.push(entry);
			}
		}

		expect(
			offenders,
			'A unitless line-height is a multiple of font-size, and font-size is ' +
				'the quantity the x-height scale exists because it cannot be trusted. ' +
				'Use --ergo-space-*, or add the declaration to LEADING_OPT_OUT with a reason.'
		).toEqual([]);

		expect(
			Object.keys(LEADING_OPT_OUT).filter((k) => !seen.has(k)),
			'These opt-outs no longer match any declaration. A stale exemption ' +
				'claims a decision about code that is gone.'
		).toEqual([]);
	});

	/* An @apply is not a declaration, so the walks above miss an arbitrary value in one. */
	test('an arbitrary value in an @apply is built on a token', () => {
		const offenders = [];
		for (const file of cssFiles(LIB)) {
			const source = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
			for (const [, list] of source.matchAll(/@apply ([^;]+);/g))
				for (const name of list.split(/\s+/))
					if (/\[[^\]]*\d/.test(name) && !name.includes('var(--ergo-'))
						offenders.push(`${file.replace(`${LIB}/`, '')} — ${name}`);
		}
		expect(offenders).toEqual([]);
	});

	// Guards the guard: a broken walk or a pattern that stops matching finds nothing and passes.
	test('the ledger is actually reading the library', () => {
		const files = cssFiles(LIB);
		expect(files.length, 'the CSS walk found almost nothing').toBeGreaterThanOrEqual(30);

		const spacingDeclarations = files
			.flatMap((f) => declarations(readFileSync(f, 'utf8')))
			.filter((d) => SPACING_PROPERTY.test(d.property));

		expect(
			spacingDeclarations.length,
			'the property pattern matched almost nothing, so the ledger proves nothing'
		).toBeGreaterThanOrEqual(50);

		// And it must still catch a known-bad declaration.
		expect(rawLengths('0.75em')).toHaveLength(1);
		expect(rawLengths('var(--ergo-space-3)')).toHaveLength(0);
		expect(rawLengths('calc(var(--ergo-space-3) * 2)')).toHaveLength(0);
	});
});
