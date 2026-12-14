/**
 * Source ledgers on colour. A raw palette stop renders right in the scheme it
 * was picked for and wrong only in the other, so they read the source:
 * - outside the `colors/` folders, where the palettes and tokens are defined,
 *   no rule names a stop; rules use the semantic tokens or currentColor;
 * - no currentColor tint behind text exceeds CURRENTCOLOR_TINT_CEILING, since a
 *   tint is paid out of the text's contrast (contracts.test.js holds the tokens
 *   to it);
 * - no token derives from viridis, and in the docs only its own page uses it
 *   (docs/decisions/2026-10-10-viridis-is-for-data.md);
 * - hues.css is exactly what scripts/generate-hues.js produces.
 */

import { expect, test } from '@playwright/test';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { CURRENTCOLOR_TINT_CEILING } from './fixtures.js';
import { renderHuesCss } from '../scripts/generate-hues.js';

// The whole library, experimental parts included: a ledger reads all of it.
const LIB = new URL('../src/lib', import.meta.url).pathname;
const PALETTE_SOURCE = join(LIB, 'styles', 'extra', 'colors');
const PALETTE_SOURCES = [PALETTE_SOURCE, join(LIB, 'experimental', 'styles', 'colors')];
const isPalette = (file) => PALETTE_SOURCES.some((dir) => file.startsWith(dir));
const short = (file) => file.replace(`${LIB}/`, '');
const ROUTES = new URL('../src/routes', import.meta.url).pathname;
const RAW_STOP = /(eigengrau|viridis)-\d+|hue-\d+-\d+/;
const TINT =
	/background(?:-color)?\s*:\s*color-mix\(\s*in\s+[a-z-]+\s*,\s*currentColor\s+([\d.]+)%\s*,\s*transparent\s*\)/g;

/** Library CSS with comments blanked rather than removed, so line numbers match. */
function readSource(file) {
	return readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, ''));
}

function filesEndingIn(dir, extensions) {
	const out = [];
	for (const entry of readdirSync(dir)) {
		const full = join(dir, entry);
		if (statSync(full).isDirectory()) out.push(...filesEndingIn(full, extensions));
		else if (extensions.some((extension) => entry.endsWith(extension))) out.push(full);
	}
	return out;
}

const cssFiles = (dir) => filesEndingIn(dir, ['.css']);

test.describe('Palette ledger', () => {
	test('no library rule outside the palettes names a palette stop', () => {
		const offenders = [];
		for (const file of cssFiles(LIB)) {
			if (isPalette(file)) continue;
			readSource(file)
				.split('\n')
				.forEach((line, i) => {
					if (RAW_STOP.test(line)) offenders.push(`${short(file)}:${i + 1} ${line.trim()}`);
				});
		}

		expect(
			offenders,
			'These name a palette stop directly. Use a semantic token (--ergo-surface, ' +
				'--ergo-on-surface, --ergo-border …) so the rule follows the colour scheme.'
		).toEqual([]);
	});

	// Guards the guard, as the spacing ledger does: a broken walk finds nothing
	// and passes.
	test('the ledger is actually reading the library', () => {
		const files = cssFiles(LIB).filter((f) => !isPalette(f));
		expect(files.length, 'the CSS walk found almost nothing').toBeGreaterThanOrEqual(30);
	});
});

test.describe('Tint budget', () => {
	test(`no currentColor tint behind text exceeds ${CURRENTCOLOR_TINT_CEILING}%`, () => {
		const tints = [];
		for (const file of cssFiles(LIB)) {
			readSource(file)
				.split('\n')
				.forEach((line, i) => {
					for (const match of line.matchAll(TINT))
						tints.push({
							percent: parseFloat(match[1]),
							where: `${short(file)}:${i + 1} ${line.trim()}`
						});
				});
		}

		// A pattern that has stopped matching finds no tints and passes.
		expect(tints.length, 'the tint pattern matched almost nothing').toBeGreaterThanOrEqual(8);

		const over = tints.filter((t) => t.percent > CURRENTCOLOR_TINT_CEILING).map((t) => t.where);
		expect(
			over,
			`These tints exceed the ${CURRENTCOLOR_TINT_CEILING}% the token layer is held to. Either ` +
				'lighten them, or raise CURRENTCOLOR_TINT_CEILING in fixtures.js and let the contracts ' +
				'say whether the text tokens can still afford it.'
		).toEqual([]);
	});
});

test.describe('Viridis is data', () => {
	const VIRIDIS_DEFINITION = join(LIB, 'experimental', 'styles', 'colors', 'viridis.css');
	const AGGREGATOR = join(LIB, 'experimental', 'styles', 'index.css');
	const ALIAS = /^\s*--ergo-viridis-(\d+):\s*var\(--color-viridis-\1\);\s*$/;
	const IMPORT = /^@import '\.\/colors\/viridis\.css';$/;

	test('no library rule or token derives from viridis', () => {
		const offenders = [];
		const aliases = readSource(VIRIDIS_DEFINITION)
			.split('\n')
			.filter((line) => ALIAS.test(line)).length;
		for (const file of cssFiles(LIB)) {
			if (file === VIRIDIS_DEFINITION) continue;
			readSource(file)
				.split('\n')
				.forEach((line, i) => {
					if (!/viridis/.test(line)) return;
					if (file === AGGREGATOR && IMPORT.test(line)) return;
					offenders.push(`${short(file)}:${i + 1} ${line.trim()}`);
				});
		}

		// Counted, because a moved definition would exempt nothing and find nothing.
		expect(aliases, 'the viridis aliases in viridis.css were not found').toBe(11);
		expect(
			offenders,
			'Viridis encodes data. Accent, status and surface colours come from ramps that hold ' +
				'one hue (see docs/decisions/2026-10-10-viridis-is-for-data.md).'
		).toEqual([]);
	});

	test('the docs use viridis only on its own spec page', () => {
		const ownPage = join(ROUTES, 'docs', '(contained)', 'experimental', 'colors', 'viridis');
		const files = filesEndingIn(ROUTES, ['.svelte', '.js', '.css']);
		expect(files.length, 'the routes walk found almost nothing').toBeGreaterThanOrEqual(40);

		const offenders = [];
		for (const file of files) {
			if (file.startsWith(ownPage)) continue;
			readFileSync(file, 'utf8')
				.split('\n')
				.forEach((line, i) => {
					if (/viridis-\d+/.test(line))
						offenders.push(`${file.replace(ROUTES, 'routes')}:${i + 1} ${line.trim()}`);
				});
		}

		expect(
			offenders,
			'ADR 2026-10-10-viridis-is-for-data: no viridis outside data. A heading, a label or a panel in viridis is decoration.'
		).toEqual([]);
	});
});

test.describe('Generated palette', () => {
	test('hues.css is exactly what scripts/generate-hues.js produces', () => {
		const onDisk = readFileSync(join(PALETTE_SOURCE, 'hues.css'), 'utf8');
		expect(
			onDisk === renderHuesCss(),
			'hues.css differs from the generator output. Do not edit it by hand: change ' +
				'scripts/generate-hues.js and run `bun run generate:hues`.'
		).toBe(true);
	});
});
