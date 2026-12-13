/**
 * The hue families page shows its measured numbers.
 * The palette's claims are asserted in contracts.test.js.
 */

import { expect, test } from '@playwright/test';
import { VIEWPORTS, waitForStyleSettle } from '../fixtures.js';

test.describe('Hue families', () => {
	test('all 132 swatches render, each painted', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.desktop);
		await page.goto('/docs/experimental/colors/hues', { waitUntil: 'networkidle' });
		const swatches = page.locator('[data-testid^="hue-"][data-testid$="0"]');
		await expect(page.locator('[data-testid="hue-ramps"] td [data-testid^="hue-"]')).toHaveCount(
			132
		);
		const unpainted = await swatches.evaluateAll((elements) =>
			elements
				.filter((el) => /rgba\(0, 0, 0, 0\)|transparent/.test(getComputedStyle(el).backgroundColor))
				.map((el) => el.dataset.testid)
		);
		expect(unpainted, 'swatches whose custom property did not resolve').toEqual([]);
	});

	test('every measured number is filled in, not left pending', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.desktop);
		await page.goto('/docs/experimental/colors/hues', { waitUntil: 'networkidle' });
		await waitForStyleSettle(page);
		await expect(page.locator('[data-testid="measured-ramps"]')).toBeVisible();
		const pending = await page.locator('[data-testid^="gap-"]', { hasText: '…' }).count();
		expect(pending, 'neighbour gaps still showing the placeholder after load').toBe(0);
	});
});
