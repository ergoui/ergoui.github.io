/**
 * Every stable route snapshotted in light and dark at every tier, and the
 * states in snapshots.config.js. The routes are SvelteKit's, read from src/routes, so a
 * new page is covered the moment it exists, and its files follow its URL.
 *
 * A local tool, out of the default run: the baselines are git-ignored. Record
 * before a change (`npm run snapshots:record`), compare after
 * (`npm run snapshots:compare`). The contracts hold the claims; a comparison
 * shows what nothing measures.
 */

import { expect, test } from '@playwright/test';
import { VIEWPORTS, snapshotPath, waitForStyleSettle } from './fixtures.js';
import {
	CONTENT_CSS,
	SNAPSHOT_SCHEMES,
	SNAPSHOT_URLS,
	SNAPSHOT_VIEWPORTS,
	STATES,
	routeFile
} from './snapshots.config.js';

test.describe('Snapshots', () => {
	// Guards the walk: a discovery that finds nothing deletes every test below
	// and leaves the suite green.
	test('route discovery finds the whole site', () => {
		expect(SNAPSHOT_URLS.length, 'far fewer routes than expected').toBeGreaterThanOrEqual(25);
	});

	for (const url of SNAPSHOT_URLS) {
		for (const scheme of SNAPSHOT_SCHEMES) {
			for (const viewport of SNAPSHOT_VIEWPORTS) {
				test(`${url} in ${scheme} at ${viewport}`, async ({ page }) => {
					await page.emulateMedia({ colorScheme: scheme });
					await page.setViewportSize(VIEWPORTS[viewport]);
					await page.goto(url, { waitUntil: 'networkidle' });
					await page.evaluate(() => document.fonts.ready);
					await waitForStyleSettle(page);
					await expect(page).toHaveScreenshot(snapshotPath(page, routeFile(scheme, viewport)), {
						fullPage: true,
						animations: 'disabled',
						stylePath: CONTENT_CSS
					});
				});
			}
		}
	}

	for (const state of STATES) {
		test(`${state.url} ${state.file}`, async ({ page }) => {
			await page.emulateMedia({
				colorScheme: 'light',
				reducedMotion: state.reducedMotion ? 'reduce' : 'no-preference'
			});
			await page.setViewportSize(VIEWPORTS[state.viewport]);
			await page.goto(state.url, { waitUntil: 'networkidle' });
			await page.evaluate(() => document.fonts.ready);
			await state.setup?.(page);
			await waitForStyleSettle(page);
			await expect(page).toHaveScreenshot(snapshotPath(page, state.file), {
				fullPage: state.fullPage ?? false,
				animations: 'disabled',
				...(state.chrome ? {} : { stylePath: CONTENT_CSS })
			});
		});
	}
});
