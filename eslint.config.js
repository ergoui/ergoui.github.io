import prettier from 'eslint-config-prettier';
import { fileURLToPath } from 'node:url';
import { includeIgnoreFile } from '@eslint/compat';
import js from '@eslint/js';
import svelte from 'eslint-plugin-svelte';
import betterTailwindcss from 'eslint-plugin-better-tailwindcss';
import globals from 'globals';

const gitignorePath = fileURLToPath(new URL('./.gitignore', import.meta.url));

/*
 * No text is sized by hand in markup. e2e/type-scale-ledger.test.js reads
 * font-size in CSS and style attributes but cannot see a class, so these
 * restrict every class Tailwind sizes text with, behind any variant: its steps
 * (text-sm, text-sm/6), arbitrary sizes (text-[14px], text-(length:--x)) and
 * arbitrary properties ([font-size:…], [font-size-adjust:…], [font:…]). That
 * test holds the list to exactly those, so text-center and text-[#fff] stay
 * free. No autofix: ergo-text-sm is not the size text-sm was.
 */
const VARIANTS = '^(?:.*:)?!?';
export const TYPE_SCALE_RESTRICTIONS = [
	{
		pattern: `${VARIANTS}text-(xs|sm|base|lg|xl|[2-9]xl)(?:/\\S+)?!?$`,
		message:
			'"$0" is Tailwind\'s font-size, on no step of the type scale. Use ergo-text-* (xs to 5xl), ' +
			'which draws every face with its x-height on a step.'
	},
	{
		pattern: `${VARIANTS}text-(?:\\[(?:length:|percentage:|[\\d.]+[a-z%]*\\]|(?:calc|clamp|min|max)\\()|\\((?:length|percentage):).*$`,
		message: '"$0" sizes text by hand. Use ergo-text-* (xs to 5xl).'
	},
	{
		pattern: `${VARIANTS}\\[(?:font|font-size|font-size-adjust):.*$`,
		message:
			'"$0" sets a font size or resets font-size-adjust in markup. Use ergo-text-* (xs to 5xl); ' +
			'never set font-size-adjust.'
	}
];

/** @type {import('eslint').Linter.Config[]} */ export default [
	includeIgnoreFile(gitignorePath),
	js.configs.recommended,
	...svelte.configs.recommended,
	prettier,
	...svelte.configs.prettier,
	{
		languageOptions: { globals: { ...globals.browser, ...globals.node } }
	},
	{
		files: ['**/*.svelte', '**/*.js'],
		plugins: { 'better-tailwindcss': betterTailwindcss },
		settings: {
			'better-tailwindcss': {
				// Svelte 5's object form, class={{ 'text-sm': big }}: the keys are the
				// classes. The plugin's defaults read keys only in Vue, Angular and Astro.
				selectors: {
					extends: [
						{
							kind: 'attribute',
							name: '^class$',
							match: [{ type: 'strings' }, { type: 'objectKeys' }]
						}
					]
				}
			}
		},
		rules: {
			'better-tailwindcss/no-restricted-classes': ['error', { restrict: TYPE_SCALE_RESTRICTIONS }]
		}
	}
];
