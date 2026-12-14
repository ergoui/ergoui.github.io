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
		await expect(page.getByTestId('orientation-now')).toHaveText(attribute);
	});

	test('orientation variants mark the active row', async ({ page }) => {
		await page.goto('/docs/core/orientation-ext');
		const rows = page.getByTestId('orientation-rows');

		for (const orientation of ORIENTATIONS) {
			await setOrientation(page, orientation);
			await waitForStyleSettle(page);

			// Read from the computed weight, not the class: `portrait-primary:font-bold` is in
			// the attribute whether or not the variant applies.
			const bold = await rows.evaluate((tbody) =>
				[...tbody.rows]
					.filter((row) => Number(getComputedStyle(row).fontWeight) >= 700)
					.map((row) => row.cells[0].textContent.trim().replace(/:$/, ''))
			);
			expect(bold, `with ${orientation} set`).toEqual([orientation]);
		}
	});

	test('conditional padding applies based on orientation', async ({ page }) => {
		await page.goto('/docs/core/orientation-ext');

		const demoBox = page.getByTestId('orientation-box');

		await setOrientation(page, 'portrait-primary');
		await waitForStyleSettle(page);

		const padding = await demoBox.evaluate((el) => {
			const style = getComputedStyle(el);
			return { top: parseFloat(style.paddingTop), bottom: parseFloat(style.paddingBottom) };
		});

		// portrait-primary:pb-32 against the card's half line on the other edges. A fixed px threshold
		// passes on p-4 alone wherever the root is larger than it.
		expect(padding.bottom).toBeGreaterThan(padding.top);
	});
});
