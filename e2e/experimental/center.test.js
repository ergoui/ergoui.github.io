/**
 * The ergo-lt-center demo's centring and width.
 */

import { expect, test } from '@playwright/test';
import { VIEWPORTS } from '../fixtures.js';

test.describe('Center Layout', () => {
	test('content is horizontally centered', async ({ page }) => {
		const { desktop } = VIEWPORTS;
		await page.setViewportSize({ width: desktop.width, height: desktop.height });
		await page.goto('/docs/experimental/layouts/center');

		const center = page.locator('.ergo-lt-center').first();
		const box = await center.boundingBox();

		const leftMargin = box.x;
		const rightMargin = desktop.width - (box.x + box.width);

		expect(Math.abs(leftMargin - rightMargin)).toBeLessThan(5);
	});

	test('respects max-width constraint', async ({ page }) => {
		const { desktop } = VIEWPORTS;
		await page.setViewportSize({ width: desktop.width, height: desktop.height });
		await page.goto('/docs/experimental/layouts/center');

		const center = page.locator('.ergo-lt-center').first();
		const box = await center.boundingBox();

		expect(box.width).toBeLessThan(desktop.width);
	});

	test('custom width via CSS variable works', async ({ page }) => {
		const { desktop } = VIEWPORTS;
		await page.setViewportSize({ width: desktop.width, height: desktop.height });
		await page.goto('/docs/experimental/layouts/center');

		const defaultCenter = page.locator('.ergo-lt-center').first();
		const customCenter = page.locator('.ergo-lt-center').nth(1);

		const defaultBox = await defaultCenter.boundingBox();
		const customBox = await customCenter.boundingBox();

		expect(customBox.width).toBeLessThan(defaultBox.width);
	});
});
