/**
 * Compile a chosen set of entry points the way the build does. The docs site
 * shows only the whole library, so any other configuration has to be built to
 * be checked. The two steps `@tailwindcss/vite` runs: Tailwind's compiler, then
 * `optimize` (Lightning CSS at Tailwind's targets), which rewrites selectors.
 *
 * `files` are paths under src/lib/styles, after Tailwind's own entry.
 * `candidates` are the utility classes the markup uses, since there is no scanner.
 */

import { compile, optimize } from '@tailwindcss/node';
import { fileURLToPath } from 'node:url';

export const ROOT = fileURLToPath(new URL('..', import.meta.url));
export const STYLES = fileURLToPath(new URL('../src/lib/styles/', import.meta.url));

/**
 * @param {string[]} files
 * @param {{ candidates?: string[], append?: string }} [options] `append` is CSS
 *   of the page's own, after the library, as in a consumer's stylesheet.
 */
export async function compileEntries(files, { candidates = [], append = '' } = {}) {
	const source = [
		`@import 'tailwindcss';`,
		...files.map((f) => `@import '${STYLES}${f}';`),
		append
	].join('\n');
	const compiler = await compile(source, { base: ROOT, onDependency() {} });
	return optimize(compiler.build(candidates), { minify: false }).code;
}

/** Every class token in a fragment of markup, as Tailwind candidates. */
export function classCandidates(html) {
	const out = new Set();
	for (const [, list] of html.matchAll(/class="([^"]*)"/g)) {
		for (const token of list.split(/\s+/)) if (token) out.add(token);
	}
	return [...out];
}

/**
 * Compile import specifiers as a consumer writes them (`@ergoui/ergoui/elements/hr`),
 * resolved through the package's `exports` map, the interface being promised.
 *
 * @param {string[]} specifiers
 */
export async function compileImports(specifiers) {
	const source = [`@import 'tailwindcss';`, ...specifiers.map((s) => `@import '${s}';`)].join('\n');
	const compiler = await compile(source, { base: ROOT, onDependency() {} });
	return optimize(compiler.build([]), { minify: false }).code;
}
