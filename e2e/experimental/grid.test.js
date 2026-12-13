/**
 * The ergo-lt-grid demo's columns, minimum and gap.
 */

import { expect, test } from '@playwright/test';
import { VIEWPORTS } from '../fixtures.js';

test.describe('Grid Layout', () => {
	test('fits multiple columns at desktop', async ({ page }) => {
		const { desktop } = VIEWPORTS;
		await page.setViewportSize({ width: desktop.width, height: desktop.height });
		await page.goto('/docs/experimental/layouts/grid');

		const children = page.locator('[data-testid="grid-default"] > *');
		const box0 = await children.nth(0).boundingBox();
		const box1 = await children.nth(1).boundingBox();

		expect(Math.abs(box0.y - box1.y)).toBeLessThan(5);
	});

	test('fewer columns at mobile', async ({ page }) => {
		const { mobile } = VIEWPORTS;
		await page.setViewportSize({ width: mobile.width, height: mobile.height });
		await page.goto('/docs/experimental/layouts/grid');

		const children = page.locator('[data-testid="grid-default"] > *');
		const box0 = await children.nth(0).boundingBox();

		// At mobile the 17rem minimum leaves room for one column.
		const parent = await page.locator('[data-testid="grid-default"]').boundingBox();
		expect(box0.width).toBeGreaterThan(parent.width * 0.4);
	});

	test('narrower min produces more columns', async ({ page }) => {
		const { desktop } = VIEWPORTS;
		await page.setViewportSize({ width: desktop.width, height: desktop.height });
		await page.goto('/docs/experimental/layouts/grid');

		const defaultChildren = page.locator('[data-testid="grid-default"] > *');
		const narrowChildren = page.locator('[data-testid="grid-narrow-min"] > *');

		const defaultBox = await defaultChildren.nth(0).boundingBox();
		const narrowBox = await narrowChildren.nth(0).boundingBox();

		expect(narrowBox.width).toBeLessThan(defaultBox.width);
	});

	test('single item fills full width', async ({ page }) => {
		const { desktop } = VIEWPORTS;
		await page.setViewportSize({ width: desktop.width, height: desktop.height });
		await page.goto('/docs/experimental/layouts/grid');

		const item = page.locator('[data-testid="grid-single"] > *');
		const parent = page.locator('[data-testid="grid-single"]');

		const itemBox = await item.boundingBox();
		const parentBox = await parent.boundingBox();

		expect(itemBox.width).toBeGreaterThan(parentBox.width * 0.95);
	});

	test('custom gap increases spacing', async ({ page }) => {
		const { desktop } = VIEWPORTS;
		await page.setViewportSize({ width: desktop.width, height: desktop.height });
		await page.goto('/docs/experimental/layouts/grid');

		const defaultChildren = page.locator('[data-testid="grid-default"] > *');
		const customChildren = page.locator('[data-testid="grid-custom-gap"] > *');

		const defaultBox0 = await defaultChildren.nth(0).boundingBox();
		const defaultBox1 = await defaultChildren.nth(1).boundingBox();
		const defaultGap = defaultBox1.x - (defaultBox0.x + defaultBox0.width);

		const customBox0 = await customChildren.nth(0).boundingBox();
		const customBox1 = await customChildren.nth(1).boundingBox();
		const customGap = customBox1.x - (customBox0.x + customBox0.width);

		expect(customGap).toBeGreaterThan(defaultGap);
	});
});
