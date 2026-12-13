/**
 * The eigengrau page's swatches and its backdrop specimen.
 */

import { expect, test } from '@playwright/test';
import { VIEWPORTS } from '../fixtures.js';

test.describe('Eigengrau Colors', () => {
	test('all 11 swatch elements exist', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.desktop);
		await page.goto('/docs/experimental/colors/eigengrau', { waitUntil: 'networkidle' });
		const swatches = page.locator('[data-testid^="swatch-"]');
		await expect(swatches).toHaveCount(11);
	});

	test('ramp renders distinct values across stops', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.desktop);
		await page.goto('/docs/experimental/colors/eigengrau', { waitUntil: 'networkidle' });
		const lightest = await page
			.locator('[data-testid="swatch-50"]')
			.evaluate((el) => getComputedStyle(el).backgroundColor);
		const darkest = await page
			.locator('[data-testid="swatch-950"]')
			.evaluate((el) => getComputedStyle(el).backgroundColor);
		expect(lightest).toBeTruthy();
		expect(darkest).toBeTruthy();
		expect(lightest).not.toBe(darkest);
	});

	/*
	 * Read from the pixels, since a snapshot cannot tell the specimen from its
	 * failure: an overlay outside the grid is painted over by both bases.
	 */
	test('the backdrop specimen actually darkens both bases', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.desktop);
		await page.goto('/docs/experimental/colors/eigengrau', { waitUntil: 'networkidle' });
		const specimen = page.getByTestId('backdrop-specimen');
		await specimen.scrollIntoViewIfNeeded();
		// Decoded in the browser, so the test needs no image library.
		const png = (await specimen.screenshot()).toString('base64');
		const [light, dark] = await page.evaluate(async (data) => {
			const img = new Image();
			img.src = `data:image/png;base64,${data}`;
			await img.decode();
			const ctx = Object.assign(document.createElement('canvas'), {
				width: img.width,
				height: img.height
			}).getContext('2d');
			ctx.drawImage(img, 0, 0);
			const at = (fx) => [
				...ctx.getImageData(img.width * fx, img.height / 2, 1, 1).data.slice(0, 3)
			];
			return [at(0.25), at(0.75)];
		}, png);
		// 50% black over white is ~128; anything near 255 means no backdrop.
		expect(Math.max(...light), `light base renders rgb(${light})`).toBeLessThan(200);
		// And over eigengrau-900 (31, 31, 41) it must be darker still.
		expect(Math.max(...dark), `dark base renders rgb(${dark})`).toBeLessThan(31);
	});
});
