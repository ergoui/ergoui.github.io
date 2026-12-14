/**
 * A landscape phone stays at the mobile tier, and the breakpoints page shows
 * the tier it is at.
 */

import { expect, test } from '@playwright/test';
import { waitForStyleSettle } from './fixtures.js';

test.describe('Breakpoints', () => {
	test('tablet breakpoint requires both dimensions >= 507px', async ({ page }) => {
		await page.setViewportSize({ width: 800, height: 400 });
		await page.goto('/docs/core/breakpoints');
		await waitForStyleSettle(page);

		// Read from the computed weight, not the class: `tablet:font-bold` is in
		// the attribute whether or not the variant applies. The current tier's
		// row is bold.
		const activeBadges = () =>
			page
				.getByTestId('tier-rows')
				.evaluate((body) =>
					[...body.rows]
						.filter((row) => getComputedStyle(row).fontWeight === '700')
						.map((row) => row.cells[0].textContent.trim())
				);

		expect(await activeBadges(), 'a landscape phone is still mobile').toEqual(['Mobile']);

		await page.setViewportSize({ width: 600, height: 600 });
		await waitForStyleSettle(page);

		expect(await activeBadges(), 'both dimensions >= 507px is tablet').toEqual(['Tablet']);
	});
});
