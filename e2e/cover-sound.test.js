/**
 * The cover's sound (coverCue in src/routes/+layout.svelte), played by
 * cuelume-svelte. The audio itself is checked by ear; this counts the sound
 * sources started, and how many a cue takes is cuelume's business.
 */

import { expect, test } from '@playwright/test';

test.describe('Cover sound', () => {
	test.beforeEach(async ({ page }) => {
		await page.addInitScript(() => {
			window.soundStarts = 0;
			for (const { prototype } of [AudioBufferSourceNode, OscillatorNode]) {
				const start = prototype.start;
				prototype.start = function (...args) {
					window.soundStarts++;
					return start.apply(this, args);
				};
			}
		});
	});

	const starts = (page) => page.evaluate(() => window.soundStarts);
	const startsReach = (page, count) =>
		page.waitForFunction((n) => window.soundStarts >= n, count, { timeout: 5000 });

	const openCover = async (page) => {
		await page.goto('/', { waitUntil: 'networkidle' });
		await page.locator('a.docs-cover-action').click();
		await page.waitForURL('**/docs');
	};
	const coverIsStill = (page) =>
		page.waitForFunction(() => !document.documentElement.dataset.cover);
	const closeCover = async (page) => {
		await page.goBack();
		await page.locator('a.docs-cover-action').waitFor();
	};

	test('opening and closing the cover sound, and no other move does', async ({ page }) => {
		await page.emulateMedia({ reducedMotion: 'no-preference' });
		await openCover(page);
		await startsReach(page, 1);
		await coverIsStill(page);
		const opened = await starts(page);

		await page.locator('main a[href$="/docs/core/text-scale"]').first().click();
		await page.waitForURL('**/docs/core/text-scale');
		await page.goBack();
		await page.waitForURL('**/docs');

		// Back carries no gesture: the first click has started the audio. Closing
		// takes as many sources as opening, so any more are a docs page's.
		await closeCover(page);
		await startsReach(page, opened + 1);
		await coverIsStill(page);
		expect(await starts(page)).toBe(opened * 2);
	});

	test('the cover is silent under reduced motion', async ({ page }) => {
		await page.emulateMedia({ reducedMotion: 'reduce' });
		await openCover(page);

		// With motion back, closing and opening take as many sources each, so any
		// more are the silent opening's.
		await page.emulateMedia({ reducedMotion: 'no-preference' });
		await closeCover(page);
		await startsReach(page, 1);
		await coverIsStill(page);
		const closed = await starts(page);
		await page.goForward();
		await page.waitForURL('**/docs');
		await startsReach(page, closed + 1);
		await coverIsStill(page);
		expect(await starts(page)).toBe(closed * 2);
	});
});
