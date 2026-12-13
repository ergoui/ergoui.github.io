/**
 * The ergo-lt-split demo's fractions and collapse.
 */

import { expect, test } from '@playwright/test';
import { VIEWPORTS } from '../fixtures.js';

test.describe('Split Layout', () => {
	test('default split has roughly equal panels', async ({ page }) => {
		const { desktop } = VIEWPORTS;
		await page.setViewportSize({ width: desktop.width, height: desktop.height });
		await page.goto('/docs/experimental/layouts/split');

		const left = page.locator('[data-testid="split-default"] > :first-child');
		const right = page.locator('[data-testid="split-default"] > :last-child');

		const leftBox = await left.boundingBox();
		const rightBox = await right.boundingBox();

		expect(rightBox.x).toBeGreaterThan(leftBox.x + leftBox.width);

		const ratio = leftBox.width / rightBox.width;
		expect(ratio).toBeGreaterThan(0.85);
		expect(ratio).toBeLessThan(1.15);
	});

	test('fraction 2 makes first panel wider', async ({ page }) => {
		const { desktop } = VIEWPORTS;
		await page.setViewportSize({ width: desktop.width, height: desktop.height });
		await page.goto('/docs/experimental/layouts/split');

		const left = page.locator('[data-testid="split-2-1"] > :first-child');
		const right = page.locator('[data-testid="split-2-1"] > :last-child');

		const leftBox = await left.boundingBox();
		const rightBox = await right.boundingBox();

		expect(leftBox.width).toBeGreaterThan(rightBox.width * 1.5);
	});

	test('fraction 0.5 makes first panel narrower', async ({ page }) => {
		const { desktop } = VIEWPORTS;
		await page.setViewportSize({ width: desktop.width, height: desktop.height });
		await page.goto('/docs/experimental/layouts/split');

		const left = page.locator('[data-testid="split-1-2"] > :first-child');
		const right = page.locator('[data-testid="split-1-2"] > :last-child');

		const leftBox = await left.boundingBox();
		const rightBox = await right.boundingBox();

		expect(rightBox.width).toBeGreaterThan(leftBox.width * 1.5);
	});

	test('collapses to vertical on narrow viewport', async ({ page }) => {
		const { mobile } = VIEWPORTS;
		await page.setViewportSize({ width: mobile.width, height: mobile.height });
		await page.goto('/docs/experimental/layouts/split');

		const left = page.locator('[data-testid="split-default"] > :first-child');
		const right = page.locator('[data-testid="split-default"] > :last-child');

		const leftBox = await left.boundingBox();
		const rightBox = await right.boundingBox();

		expect(rightBox.y).toBeGreaterThan(leftBox.y + leftBox.height);
	});

	test('custom gap increases spacing', async ({ page }) => {
		const { desktop } = VIEWPORTS;
		await page.setViewportSize({ width: desktop.width, height: desktop.height });
		await page.goto('/docs/experimental/layouts/split');

		const defaultLeft = page.locator('[data-testid="split-default"] > :first-child');
		const defaultRight = page.locator('[data-testid="split-default"] > :last-child');
		const customLeft = page.locator('[data-testid="split-custom-gap"] > :first-child');
		const customRight = page.locator('[data-testid="split-custom-gap"] > :last-child');

		const defaultGap =
			(await defaultRight.boundingBox()).x -
			((await defaultLeft.boundingBox()).x + (await defaultLeft.boundingBox()).width);

		const customGap =
			(await customRight.boundingBox()).x -
			((await customLeft.boundingBox()).x + (await customLeft.boundingBox()).width);

		expect(customGap).toBeGreaterThan(defaultGap);
	});
});
