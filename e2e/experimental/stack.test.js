/**
 * The ergo-lt-stack demo's gap.
 */

import { expect, test } from '@playwright/test';
import { VIEWPORTS } from '../fixtures.js';

test.describe('Stack Layout', () => {
	test('children are stacked vertically with gap', async ({ page }) => {
		const { mobile } = VIEWPORTS;
		await page.setViewportSize({ width: mobile.width, height: mobile.height });
		await page.goto('/docs/experimental/layouts/stack');

		const stack = page.locator('.ergo-lt-stack').first();
		const children = stack.locator('> *');

		const count = await children.count();
		expect(count).toBe(3);

		const boxes = await Promise.all([0, 1, 2].map((i) => children.nth(i).boundingBox()));

		expect(boxes[1].y).toBeGreaterThan(boxes[0].y + boxes[0].height);
		expect(boxes[2].y).toBeGreaterThan(boxes[1].y + boxes[1].height);
	});

	test('custom gap via CSS variable increases spacing', async ({ page }) => {
		const { mobile } = VIEWPORTS;
		await page.setViewportSize({ width: mobile.width, height: mobile.height });
		await page.goto('/docs/experimental/layouts/stack');

		// The first stack has the default gap, the second a 4rem gap.
		const defaultStack = page.locator('.ergo-lt-stack').first();
		const customStack = page.locator('.ergo-lt-stack').nth(1);

		const defaultChildren = defaultStack.locator('> *');
		const customChildren = customStack.locator('> *');

		const defaultBox0 = await defaultChildren.nth(0).boundingBox();
		const defaultBox1 = await defaultChildren.nth(1).boundingBox();
		const defaultGap = defaultBox1.y - (defaultBox0.y + defaultBox0.height);

		const customBox0 = await customChildren.nth(0).boundingBox();
		const customBox1 = await customChildren.nth(1).boundingBox();
		const customGap = customBox1.y - (customBox0.y + customBox0.height);

		expect(customGap).toBeGreaterThan(defaultGap);
	});
});
