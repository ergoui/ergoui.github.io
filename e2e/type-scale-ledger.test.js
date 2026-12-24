/**
 * Type scale ledger: no text is sized by hand. The scale sets a font-size of
 * twice a step and `font-size-adjust: 0.5`, so every face is drawn with its
 * x-height on the step; a hand-typed size is an x-height on no step, and a reset
 * adjust takes a face back to its own proportions. A source test, because a
 * hand-typed size renders plausibly until the face changes.
 *
 * Every font-size in the library and the docs is ON_THE_SCALE or in NOT_TEXT
 * with its reason; every font-size-adjust is in NOT_TEXT. Markup is ESLint's
 * (eslint.config.js), and the last describe holds that rule to exactly the
 * classes Tailwind sizes text with, in every way Svelte writes a class.
 */

import { expect, test } from '@playwright/test';
import { compile } from '@tailwindcss/node';
import { ESLint } from 'eslint';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { TYPE_SCALE_RESTRICTIONS } from '../eslint.config.js';

const SRC = new URL('../src', import.meta.url).pathname;

/** Values that are the scale, or a ratio on it, wherever they appear. */
const ON_THE_SCALE = [
	// A ratio between two steps of the scale, against the 12u base.
	/^calc\(\d+ \/ 12 \* 1em\)$/,
	// The size of the context.
	/^1em$/,
	/^inherit$/,
	// The relative steps, each with its reason in typography-theme.css.
	/^calc\(var\(--ergo-text-relative-(small|fine)\) \* 1em\)$/
];

/**
 * The scale's own definition, and the declarations that are not text, keyed by
 * the exact `file — property: value` they must appear as (a file listed by
 * name would be exempt for every size it ever grows). A stale key fails as
 * loudly as a missing one.
 */
const NOT_TEXT = {
	'lib/styles/core/text-scale-utilities.css — font-size: calc(2 * --value(--ergo-text-*))':
		'The type scale itself: twice the step’s x-height target, drawn under the adjust below.',
	'lib/styles/core/text-scale-utilities.css — font-size-adjust: 0.5':
		'The type scale itself: every face drawn with its x-height at half its font-size.',
	'lib/styles/core/responsive-rem-utilities.css — font-size: calc(var(--ergo-responsive-rem-unit) * 7)':
		'The root at the mobile tier. It is the grid unit, one x-height, not a text size.',
	'lib/styles/core/responsive-rem-utilities.css — font-size: calc(var(--ergo-responsive-rem-unit) * 8)':
		'The root at the tablet tier: the grid unit.',
	'lib/styles/core/responsive-rem-utilities.css — font-size: calc(var(--ergo-responsive-rem-unit) * 9)':
		'The root at the laptop tier: the grid unit.',
	'lib/styles/core/responsive-rem-utilities.css — font-size: calc(var(--ergo-responsive-rem-unit) * 10)':
		'The root at the desktop tiers: the grid unit.',
	'lib/styles/more/document/body.css — font-size: 1rem':
		'Given back on an ergo-base-off boundary: what markup that asked ' +
		'for no element defaults would inherit without the body unit. Not a size ' +
		'anyone chose.',
	'lib/styles/more/document/body.css — font-size-adjust: none':
		'Given back on the same boundary, with the root’s font-size: markup without ' +
		'the element units inherits no adjust.',
	'lib/styles/more/document/body.css — font-size-adjust: inherit':
		'An element with both switches, where nothing around it is on: off undoes ' +
		'the adjust ergo-base set, so the text is what it was.',
	'lib/styles/extra/components/dialog.css — font-size: var(--ergo-dialog-close-size, 1.5rem)':
		'.ergo-dialog-close. The × is an icon drawn with a glyph, sized to its ' +
		'touch target, never read as text.',
	'routes/docs/(contained)/more/embedded/+page.svx — font: 16px system-ui':
		'The document inside an <iframe> specimen. It loads no ErgoUI CSS, so it ' +
		'has no root calibration and no scale to size by.'
};

/** Every .css file, and every .svelte and .svx file (for <style> blocks and style attributes). */
function sourceFiles(dir) {
	const out = [];
	for (const entry of readdirSync(dir)) {
		const full = join(dir, entry);
		if (statSync(full).isDirectory()) out.push(...sourceFiles(full));
		else if (['.css', '.svelte', '.svx'].some((extension) => entry.endsWith(extension)))
			out.push(full);
	}
	return out;
}

/** The CSS a file holds: all of it for .css; <style> blocks and style attributes for a page. */
function cssOf(file, source) {
	if (file.endsWith('.css')) return [source];
	return [
		...[...source.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]),
		...[...source.matchAll(/\bstyle="([^"]*)"/g)].map((m) => `{${m[1]}}`),
		...[...source.matchAll(/\bstyle:(font(?:-size)?)=\{([^}]*)\}/g)].map(
			(m) => `{${m[1]}: ${m[2]}}`
		)
	];
}

/**
 * font-size, font-size-adjust and font declarations, with comments stripped so
 * prose can mention any value.
 */
function sizeDeclarations(css) {
	const withoutComments = css.replace(/\/\*[\s\S]*?\*\//g, '');
	return [
		...withoutComments.matchAll(/(^|[;{])\s*(font-size-adjust|font-size|font)\s*:\s*([^;{}]+)/gm)
	].map((m) => ({ property: m[2], value: m[3].trim() }));
}

/** Whether a declaration is on the scale without an exemption. An adjust never is. */
function onTheScale({ property, value }) {
	if (property === 'font-size-adjust') return false;
	return ON_THE_SCALE.some((pattern) => pattern.test(value));
}

function ledger() {
	const offenders = [];
	const seen = new Set();
	let count = 0;
	for (const file of sourceFiles(SRC)) {
		const short = file.replace(`${SRC}/`, '');
		for (const css of cssOf(file, readFileSync(file, 'utf8'))) {
			for (const { property, value } of sizeDeclarations(css)) {
				count += 1;
				const entry = `${short} — ${property}: ${value}`;
				if (entry in NOT_TEXT) {
					seen.add(entry);
					continue;
				}
				if (!onTheScale({ property, value })) offenders.push(entry);
			}
		}
	}
	return { offenders, seen, count };
}

test.describe('Type scale ledger', () => {
	test('no text is sized by hand', () => {
		const { offenders } = ledger();
		expect(
			offenders,
			'Each of these sizes text outside the type scale. Use ergo-text-*, ' +
				'or 1em for the size of the context; never set ' +
				'font-size-adjust. If it is not text, add it to NOT_TEXT with the reason.'
		).toEqual([]);
	});

	test('every exemption still matches a declaration', () => {
		const { seen } = ledger();
		expect(
			Object.keys(NOT_TEXT).filter((key) => !seen.has(key)),
			'These exemptions no longer match any declaration. A stale exemption ' +
				'claims a decision about code that is gone.'
		).toEqual([]);
	});

	/*
	 * Guards the guard: a broken walk or pattern passes by finding nothing.
	 */
	test('the ledger is actually reading the sources', () => {
		expect(sourceFiles(SRC).length, 'the walk found almost nothing').toBeGreaterThanOrEqual(100);
		expect(ledger().count, 'the pattern matched almost nothing').toBeGreaterThanOrEqual(20);
		// And it still catches the defects it exists for.
		const caught = (css) => sizeDeclarations(css).filter((d) => !onTheScale(d));
		expect(caught('p { font-size: 1rem }')).toHaveLength(1);
		expect(caught('p { font-size: 14px; }')).toHaveLength(1);
		expect(caught('p { font: 600 0.875em/1.2 serif }')).toHaveLength(1);
		expect(caught('h2 { font-size: calc(20 / 12 * 1em) }')).toHaveLength(0);
		expect(caught('p { font-size-adjust: none }')).toHaveLength(1);
		expect(caught('p { font-size-adjust: inherit }')).toHaveLength(1);
		expect(caught('p { letter-spacing: 0.03em }')).toHaveLength(0);
		expect(cssOf('x.svelte', '<p style="font-size: 12px">x</p>')).toHaveLength(1);
	});
});

/*
 * The rule for markup, which this ledger cannot read. It rejects a class if
 * and only if Tailwind compiles it to a font-size, font-size-adjust or font, so
 * text-center and text-[#fff] stay free; and it reaches every way Svelte writes a class.
 */
test.describe('Type scale in markup (ESLint)', () => {
	const restricted = (candidate) =>
		TYPE_SCALE_RESTRICTIONS.some(({ pattern }) => new RegExp(pattern).test(candidate));

	/** Whether Tailwind's own utilities size text with this class. */
	async function sizesText(candidate) {
		// A fresh compiler each time: build() accumulates every candidate it has seen.
		const compiler = await compile(
			`@import 'tailwindcss/theme'; @import 'tailwindcss/utilities';`,
			{
				base: process.cwd(),
				onDependency() {}
			}
		);
		const css = compiler.build([candidate]).replace(/--[\w-]+\s*:[^;]*;/g, '');
		return /(^|[\s;{])(font-size|font-size-adjust|font)\s*:/.test(css);
	}

	test('it rejects exactly the classes Tailwind sizes text with', async () => {
		const candidates = [
			...'xs sm base lg xl 2xl 3xl 4xl 5xl 6xl 7xl 8xl 9xl'.split(' ').map((s) => `text-${s}`),
			'md:text-sm',
			'[&_p]:text-xs',
			'text-sm/6',
			'text-lg/[1.2]',
			'!text-lg',
			'text-lg!',
			'text-[14px]',
			'text-[.875rem]',
			'text-[50%]',
			'text-[2vw]',
			'text-[length:var(--x)]',
			'text-(length:--x)',
			'text-[percentage:50%]',
			'text-[calc(1rem+2px)]',
			'text-[clamp(1rem,2vw,2rem)]',
			'text-[min(1rem,2vw)]',
			'text-[max(1rem,2vw)]',
			'[font-size:12px]',
			'hover:[font-size:1em]',
			'[font-size-adjust:none]',
			'[font:600_1rem/1_serif]',
			// Free: colour, alignment, wrapping, shadow, family, weight, leading.
			'text-ergo-on-surface',
			'text-red-500',
			'text-[#fff]',
			'text-[color:var(--x)]',
			'text-[var(--ergo-text-base)]',
			'text-(--x)',
			'text-current',
			'text-center',
			'text-start',
			'text-wrap',
			'text-balance',
			'text-ellipsis',
			'text-shadow-sm',
			'[font-weight:600]',
			'[font-family:serif]',
			'font-bold',
			'leading-6'
		];
		const disagreements = [];
		for (const candidate of candidates) {
			const sizes = await sizesText(candidate);
			if (restricted(candidate) !== sizes)
				disagreements.push(`${candidate} (Tailwind sizes text: ${sizes})`);
		}
		expect(disagreements, 'the rule and Tailwind disagree about these classes').toEqual([]);
		// The scale's own utilities are what the rule points to.
		expect(['ergo-text-base', 'md:ergo-text-5xl'].filter(restricted)).toEqual([]);
	});

	test('it reaches every way a Svelte component writes a class', async () => {
		const source = [
			'<script>let big = $state(false);</script>',
			'<p class="text-sm ergo-text-sm">string</p>',
			"<p class={{ 'text-lg/6': big, 'ergo-text-base': true }}>object key</p>",
			'<p class:text-xl={big}>directive</p>',
			"<p class={['text-2xl', big && 'ergo-text-lg']}>array</p>",
			"<p class={big ? 'text-[14px]' : 'ergo-text-lg'}>ternary</p>",
			'<p class="text-ergo-on-surface text-center [font-weight:600]">free</p>'
		].join('\n');
		const [result] = await new ESLint().lintText(source, { filePath: 'src/routes/probe.svelte' });
		const caught = result.messages
			.filter((m) => m.ruleId === 'better-tailwindcss/no-restricted-classes')
			.map((m) => m.line);
		expect(caught).toEqual([2, 3, 4, 5, 6]);
	});
});
