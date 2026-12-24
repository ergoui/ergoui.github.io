/**
 * Viewports, constants and helpers shared by the Playwright suites.
 */

import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { isExperimental } from '../src/routes/docs/nav.js';

/**
 * Viewport presets for the device tiers in core/breakpoints-variants.css. Desktop 4K
 * is not tested, a CI limitation.
 */
export const VIEWPORTS = {
	mobile: { width: 390, height: 699 },
	'mobile-landscape': { width: 699, height: 390 },
	tablet: { width: 768, height: 1024 },
	'tablet-landscape': { width: 1024, height: 768 },
	laptop: { width: 1280, height: 800 },
	desktop: { width: 1920, height: 1080 }
};

/** Common viewport subsets for different test scenarios */
export const VIEWPORT_SETS = {
	/** Mobile and desktop only - for quick visual checks */
	minimal: ['mobile', 'desktop'],
	/** Standard responsive breakpoints */
	standard: ['mobile', 'tablet', 'laptop', 'desktop'],
	/** All viewports including landscape variants */
	full: ['mobile', 'mobile-landscape', 'tablet', 'tablet-landscape', 'laptop', 'desktop']
};

/**
 * The heaviest `color-mix(in srgb, currentColor N%, transparent)` tint the
 * library paints behind its own text (button hover). A tint is spent out of the
 * text's contrast: palette-ledger.test.js holds the source to it, and
 * contracts.test.js holds every text token to 4.5:1 on it, on every surface, in
 * both schemes. Raising it is a token-layer decision.
 */
export const CURRENTCOLOR_TINT_CEILING = 10;

/**
 * A snapshot's path: the folders of the page's URL, then the file, so a page's
 * snapshots move with it. The landing's sit at the top of the tree.
 * @param {import('@playwright/test').Page} page the page on screen
 * @param {string} file the snapshot's file name, such as 'mobile.png'
 * @returns {string[]} path segments for toHaveScreenshot
 */
export function snapshotPath(page, file) {
	return [...new URL(page.url()).pathname.split('/').filter(Boolean), file];
}

/**
 * Wait two animation frames, so styles and layout settle after a DOM or
 * viewport change. Not a fixed timeout: it waits for rendered frames.
 * @param {import('@playwright/test').Page} page
 */
export async function waitForStyleSettle(page) {
	await page.evaluate(
		() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
	);
}

/**
 * Install `window.ergoUsedFontSize(el)`: the size the browser draws an
 * element's face at, in px, under `font-size-adjust`. Call before `page.goto`.
 * A canvas ignores the adjust, so ink measured at the computed size is the
 * wrong size's ink. Measured from layout (a run of x with the adjust against
 * one without), not derived from the face's proportions, which would assume
 * the very claim the contracts check.
 * @param {import('@playwright/test').Page} page
 */
export async function installUsedFontSize(page) {
	await page.addInitScript(() => {
		window.ergoUsedFontSize = (el) => {
			const style = getComputedStyle(el);
			const run = (adjust) => {
				const span = document.createElement('span');
				span.textContent = 'x'.repeat(40);
				span.style.cssText =
					'position: absolute; visibility: hidden; white-space: nowrap; letter-spacing: normal';
				span.style.fontSizeAdjust = adjust;
				el.appendChild(span);
				const width = span.getBoundingClientRect().width;
				span.remove();
				return width;
			};
			return parseFloat(style.fontSize) * (run(style.fontSizeAdjust) / run('none'));
		};
	});
}

/**
 * Set data-orientation-extended, first stopping any orientation observer that
 * would override it. Set twice, around a settle, so it sticks after async JS.
 * @param {import('@playwright/test').Page} page
 * @param {string} orientation
 */
export async function setOrientation(page, orientation) {
	await page.evaluate(() => {
		if (window.__orientationExtendedCleanup) {
			window.__orientationExtendedCleanup();
		}
	});
	await page.evaluate(
		(o) => document.documentElement.setAttribute('data-orientation-extended', o),
		orientation
	);
	await waitForStyleSettle(page);
	await page.evaluate(
		(o) => document.documentElement.setAttribute('data-orientation-extended', o),
		orientation
	);
	await waitForStyleSettle(page);
}

/**
 * Remove data-orientation-extended, for the portrait fallback, and pin
 * screen.orientation.type so the JS cannot set it again. Removed twice, around
 * a settle, for async handlers.
 * @param {import('@playwright/test').Page} page
 */
export async function clearOrientation(page) {
	await page.evaluate(() => {
		document.documentElement.removeAttribute('data-orientation-extended');
		if (screen.orientation) {
			Object.defineProperty(screen.orientation, 'type', {
				value: 'portrait-primary',
				writable: false
			});
		}
	});
	await waitForStyleSettle(page);
	await page.evaluate(() => {
		document.documentElement.removeAttribute('data-orientation-extended');
	});
	await waitForStyleSettle(page);
}

function docsRoutes(dir, prefix = '') {
	const entries = readdirSync(dir);
	const out = [];
	for (const entry of entries) {
		if (!statSync(join(dir, entry)).isDirectory()) continue;
		// Route groups like (contained) contribute no path segment.
		const segment = entry.startsWith('(') ? '' : `/${entry}`;
		out.push(...docsRoutes(join(dir, entry), prefix + segment));
	}
	// SvelteKit's rule: any +page file makes a route, so /500, a +page.js alone, counts.
	if (entries.some((entry) => /^\+page(\.server)?\.(svelte|svx|js|ts)$/.test(entry))) {
		out.push(prefix || '/');
	}
	return out;
}

/** Every route under src/routes, the experimental ones included. */
export const ROUTES = docsRoutes('src/routes').sort();

/**
 * Every route under src/routes, from the filesystem, because a list kept by
 * hand stops being kept. accessibility.test.js and snapshots.test.js read it,
 * and both guard it against a broken walk.
 * @type {{ name: string, url: string }[]}
 */
export const DOCS_PAGES = ROUTES
	// The experimental pages only on request: ERGO_EXPERIMENTAL=1.
	.filter((url) => process.env.ERGO_EXPERIMENTAL || !isExperimental(url))
	.map((url) => ({
		// A docs route is named for its path under /docs, /docs itself 'index';
		// any other route for its path.
		name: url === '/' ? 'landing' : url.replace(/^\/(docs\/?)?/, '').replace(/\//g, '-') || 'index',
		url
	}));
