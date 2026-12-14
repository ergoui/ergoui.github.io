/**
 * The cover's sounds (src/routes/cover-sound.js). The audio itself is checked
 * by ear; this counts the sound sources started, two for each move.
 */

import { expect, test } from '@playwright/test';

test.describe('Cover sounds', () => {
	test.beforeEach(async ({ page }) => {
		await page.addInitScript(() => {
			window.coverSoundStarts = 0;
			const start = AudioBufferSourceNode.prototype.start;
			AudioBufferSourceNode.prototype.start = function (...args) {
				window.coverSoundStarts++;
				return start.apply(this, args);
			};
		});
		await page.emulateMedia({ reducedMotion: 'no-preference' });
	});

	const startsReach = (page, count) =>
		page.waitForFunction((n) => window.coverSoundStarts >= n, count, { timeout: 5000 });

	test('back to the landing sounds, once a click has started the audio', async ({ page }) => {
		await page.goto('/', { waitUntil: 'networkidle' });
		await page.locator('a.docs-cover-action').click();
		await page.waitForURL('**/docs');
		await startsReach(page, 2);

		await page.goBack();
		await page.waitForURL((url) => url.pathname === '/');
		await startsReach(page, 4);
		expect(await page.evaluate(() => window.coverSoundStarts)).toBe(4);
	});
});
