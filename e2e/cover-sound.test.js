/**
 * The site's sounds: the cover's own clips (src/routes/cover-sound.js), and
 * cuelume-svelte's cue for every other move between pages (pageCue in
 * src/routes/+layout.svelte). The audio itself is checked by ear; this counts
 * the sound sources started: two for each cover move, and for a cue as many as
 * cuelume takes.
 */

import { expect, test } from '@playwright/test';

test.describe('Cover sounds', () => {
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
	const coverIsStill = (page) =>
		page.waitForFunction(() => !document.documentElement.dataset.cover);

	const openCover = async (page) => {
		await page.goto('/', { waitUntil: 'networkidle' });
		await page.locator('a.docs-cover-action').click();
		await page.waitForURL('**/docs');
	};
	const openPage = async (page) => {
		await page.locator('main a[href$="/docs/core/text-scale"]').first().click();
		await page.waitForURL('**/docs/core/text-scale');
	};

	test("the cover has its own sounds, and other pages cuelume's", async ({ page }) => {
		await page.emulateMedia({ reducedMotion: 'no-preference' });
		await openCover(page);
		await startsReach(page, 2);
		await coverIsStill(page);
		expect(await starts(page), 'opening: its two clips alone').toBe(2);

		await openPage(page);
		await startsReach(page, 3);
		const forward = await starts(page);
		await page.goBack();
		await page.waitForURL('**/docs');
		await startsReach(page, forward + 1);
		const before = await starts(page);

		// Back carries no gesture: the first click has started the audio.
		await page.goBack();
		await page.waitForURL((url) => url.pathname === '/');
		await startsReach(page, before + 2);
		await page.locator('a.docs-cover-action').waitFor();
		await coverIsStill(page);
		expect(await starts(page), 'closing: its two clips alone').toBe(before + 2);
	});

	test('the cover is silent under reduced motion', async ({ page }) => {
		await page.emulateMedia({ reducedMotion: 'reduce' });
		await openCover(page);

		// Forward and back take as many sources each, so any more are the cover's.
		await openPage(page);
		await startsReach(page, 1);
		const forward = await starts(page);
		await page.goBack();
		await page.waitForURL('**/docs');
		await startsReach(page, forward + 1);
		expect(await starts(page)).toBe(forward * 2);
	});
});
