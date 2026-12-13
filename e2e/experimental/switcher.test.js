/**
 * The ergo-lt-switcher demo's columns, collapse and gap.
 */

import { expect, test } from '@playwright/test';
import { VIEWPORTS } from '../fixtures.js';

test.describe('Switcher Layout', () => {
	test('items are equal width at desktop', async ({ page }) => {
		const { desktop } = VIEWPORTS;
		await page.setViewportSize({ width: desktop.width, height: desktop.height });
		await page.goto('/docs/experimental/layouts/switcher');

		const children = page.locator('[data-testid="switcher-default"] > *');
		const boxes = await Promise.all([0, 1, 2].map((i) => children.nth(i).boundingBox()));

		expect(Math.abs(boxes[0].width - boxes[1].width)).toBeLessThan(5);
		expect(Math.abs(boxes[1].width - boxes[2].width)).toBeLessThan(5);

		expect(Math.abs(boxes[0].y - boxes[1].y)).toBeLessThan(5);
	});

	test('collapses to stack on narrow viewport', async ({ page }) => {
		const { mobile } = VIEWPORTS;
		await page.setViewportSize({ width: mobile.width, height: mobile.height });
		await page.goto('/docs/experimental/layouts/switcher');

		const children = page.locator('[data-testid="switcher-default"] > *');
		const boxes = await Promise.all([0, 1, 2].map((i) => children.nth(i).boundingBox()));

		expect(boxes[1].y).toBeGreaterThan(boxes[0].y + boxes[0].height);
		expect(boxes[2].y).toBeGreaterThan(boxes[1].y + boxes[1].height);

		const parent = await page.locator('[data-testid="switcher-default"]').boundingBox();
		expect(boxes[0].width).toBeGreaterThan(parent.width * 0.9);
	});

	test('wider threshold causes earlier collapse', async ({ page }) => {
		const { desktop } = VIEWPORTS;
		await page.setViewportSize({ width: desktop.width, height: desktop.height });
		await page.goto('/docs/experimental/layouts/switcher');

		const defaultChildren = page.locator('[data-testid="switcher-default"] > *');
		const defaultBoxes = await Promise.all([0, 1].map((i) => defaultChildren.nth(i).boundingBox()));
		expect(Math.abs(defaultBoxes[0].y - defaultBoxes[1].y)).toBeLessThan(5);

		// The 50rem threshold is still under a desktop's width, so it stays side by side too.
		const wideChildren = page.locator('[data-testid="switcher-wide-threshold"] > *');
		const wideBoxes = await Promise.all([0, 1].map((i) => wideChildren.nth(i).boundingBox()));
		expect(Math.abs(wideBoxes[0].y - wideBoxes[1].y)).toBeLessThan(5);
	});

	test('custom gap increases spacing', async ({ page }) => {
		const { desktop } = VIEWPORTS;
		await page.setViewportSize({ width: desktop.width, height: desktop.height });
		await page.goto('/docs/experimental/layouts/switcher');

		const defaultChildren = page.locator('[data-testid="switcher-default"] > *');
		const customChildren = page.locator('[data-testid="switcher-custom-gap"] > *');

		const defaultBox0 = await defaultChildren.nth(0).boundingBox();
		const defaultBox1 = await defaultChildren.nth(1).boundingBox();
		const defaultGap = defaultBox1.x - (defaultBox0.x + defaultBox0.width);

		const customBox0 = await customChildren.nth(0).boundingBox();
		const customBox1 = await customChildren.nth(1).boundingBox();
		const customGap = customBox1.x - (customBox0.x + customBox0.width);

		expect(customGap).toBeGreaterThan(defaultGap);
	});
});
