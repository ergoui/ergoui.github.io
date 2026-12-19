import { svelteDevtools } from '@sveltejs/vite-devtools-svelte';
import adapter from '@sveltejs/adapter-static';
import tailwindcss from '@tailwindcss/vite';
import { mdsvex } from 'mdsvex';
import { defineConfig } from 'vitest/config';
import { playwright } from '@vitest/browser-playwright';
import { sveltekit } from '@sveltejs/kit/vite';
import { isExperimental } from './src/routes/docs/nav.js';
import { dialsDock } from './src/devtools/dials/vite.js';

// The experimental parts' tests run only on request: ERGO_EXPERIMENTAL=1.
const experimental = process.env.ERGO_EXPERIMENTAL ? [] : ['src/lib/experimental/**'];

export default defineConfig({
	plugins: [
		svelteDevtools(),
		dialsDock(),
		tailwindcss(),
		// The docs written in markdown: bare elements, so the element defaults have to
		// carry them (DocsTemplate.svelte, e2e/docs-markdown.test.js).
		mdsvex({
			extensions: ['.svx'],
			// A plain <pre><code>: the pre default, not a highlighter's theme.
			highlight: false,
			templates: { default: new URL('./src/routes/docs/DocsTemplate.svelte', import.meta.url) },
			links: { base: { import: 'resolve', from: '$app/paths' } }
		}),
		sveltekit({
			// A static site for GitHub Pages: every page is rendered at build time,
			// and 404.html boots the app for any other URL, so the notebook's 404
			// (and /500, which only throws) render in the browser.
			adapter: adapter({ fallback: '404.html' }),
			// The public site's origin, so the link-preview tags' absolute URLs
			// (+layout.svelte) name it when pages are rendered at build time.
			paths: { origin: 'https://ergoui.github.io' },
			// A link to a missing anchor fails the build on a stable page. The
			// experimental pages are not held to it: their demo links point nowhere.
			prerender: {
				handleMissingId: ({ path, message }) => {
					if (!isExperimental(path)) throw new Error(message);
				}
			},
			extensions: ['.svelte', '.svx']
		})
	],

	test: {
		expect: { requireAssertions: true },

		projects: [
			{
				extends: './vite.config.js',

				test: {
					name: 'client',

					browser: {
						enabled: true,
						provider: playwright(),
						instances: [{ browser: 'chromium', headless: true }]
					},

					include: ['src/**/*.svelte.{test,spec}.{js,ts}'],
					exclude: ['src/lib/server/**', ...experimental]
				}
			},

			{
				extends: './vite.config.js',

				test: {
					name: 'server',
					environment: 'node',
					include: ['src/**/*.{test,spec}.{js,ts}'],
					exclude: ['src/**/*.svelte.{test,spec}.{js,ts}', ...experimental]
				}
			}
		]
	},
	// The Svelte tools and the dials only: without this the dock offers to install
	// the Rolldown, Vite and Vitest panels.
	devtools: { apply: 'serve', clientAuth: true, builtinDevTools: { integrations: false } }
});
