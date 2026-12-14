/**
 * The orientation page's variants under each orientation.
 * Playwright cannot emulate device orientation (detection returns null), so
 * these set data-orientation-extended on <html> by hand: they test the CSS
 * variants, not the JS detection, which needs a real device or an emulator.
 */

import { expect, test } from '@playwright/test';
import { setOrientation, waitForStyleSettle } from './fixtures.js';

const ORIENTATIONS = [
	'portrait-primary',
	'portrait-secondary',
	'landscape-primary',
	'landscape-secondary'
];

test.describe('Orientation Extended', () => {
	test('the page shows the orientation the root attribute holds', async ({ page }) => {
		await page.goto('/docs/core/orientation-ext', { waitUntil: 'networkidle' });

		const attribute = await page.evaluate(() =>
			document.documentElement.getAttribute('data-orientation-extended')
		);
		expect(ORIENTATIONS).toContain(attribute);
		await expect(page.locator('section').first().locator('span').first()).toHaveText(attribute);
	});

	test('orientation indicators highlight correctly', async ({ page }) => {
		await page.goto('/docs/core/orientation-ext');
		const indicatorsGrid = page.locator('.grid.grid-cols-2').first();

		for (const orientation of ORIENTATIONS) {
			await setOrientation(page, orientation);
			await waitForStyleSettle(page);

			// Read from computed colour, not the class: `portrait-primary:bg-…` is in
			// the attribute whether or not the variant applies. The active card is inverse video.
			const highlighted = await indicatorsGrid.evaluate((grid) => {
				const ink = getComputedStyle(grid.closest('.docs-chrome')).color;
				return [...grid.children]
					.filter((card) => getComputedStyle(card).backgroundColor === ink)
					.map((card) => card.querySelector('.font-medium').textContent.trim());
			});
			expect(highlighted, `with ${orientation} set`).toEqual([orientation]);
		}
	});

	test('conditional padding applies based on orientation', async ({ page }) => {
		await page.goto('/docs/core/orientation-ext');

		const demoBox = page.locator('.bg-eigengrau-800').first();

		await setOrientation(page, 'portrait-primary');
		await waitForStyleSettle(page);

		const padding = await demoBox.evaluate((el) => {
			const style = getComputedStyle(el);
			return { top: parseFloat(style.paddingTop), bottom: parseFloat(style.paddingBottom) };
		});

		// portrait-primary:pb-32 against the p-4 on the other edges. A fixed px threshold
		// passes on p-4 alone wherever the root is larger than it.
		expect(padding.bottom).toBeGreaterThan(padding.top);
	});
});
