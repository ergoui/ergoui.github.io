/**
 * The ergo-lt-cluster demo's wrapping, gap and alignment.
 */

import { expect, test } from '@playwright/test';
import { VIEWPORTS } from '../fixtures.js';

test.describe('Cluster Layout', () => {
	test('items are arranged horizontally', async ({ page }) => {
		const { desktop } = VIEWPORTS;
		await page.setViewportSize({ width: desktop.width, height: desktop.height });
		await page.goto('/docs/experimental/layouts/cluster');

		const cluster = page.locator('.ergo-lt-cluster').first();
		const children = cluster.locator('> *');

		const count = await children.count();
		expect(count).toBe(8);

		const box0 = await children.nth(0).boundingBox();
		const box1 = await children.nth(1).boundingBox();
		const box2 = await children.nth(2).boundingBox();

		expect(box0.y).toBe(box1.y);
		expect(box1.y).toBe(box2.y);

		expect(box1.x).toBeGreaterThan(box0.x + box0.width);
		expect(box2.x).toBeGreaterThan(box1.x + box1.width);
	});

	test('items wrap to next line on narrow viewport', async ({ page }) => {
		const { mobile } = VIEWPORTS;
		await page.setViewportSize({ width: mobile.width, height: mobile.height });
		await page.goto('/docs/experimental/layouts/cluster');

		const cluster = page.locator('.ergo-lt-cluster').first();
		const children = cluster.locator('> *');

		const firstBox = await children.first().boundingBox();
		const lastBox = await children.last().boundingBox();

		expect(lastBox.y).toBeGreaterThan(firstBox.y);
	});

	test('custom gap via CSS variable changes spacing', async ({ page }) => {
		const { desktop } = VIEWPORTS;
		await page.setViewportSize({ width: desktop.width, height: desktop.height });
		await page.goto('/docs/experimental/layouts/cluster');

		// The first cluster has the default gap, the second a 1rem gap.
		const defaultCluster = page.locator('.ergo-lt-cluster').first();
		const customCluster = page.locator('.ergo-lt-cluster').nth(1);

		const defaultChildren = defaultCluster.locator('> *');
		const customChildren = customCluster.locator('> *');

		const defaultBox0 = await defaultChildren.nth(0).boundingBox();
		const defaultBox1 = await defaultChildren.nth(1).boundingBox();
		const defaultGap = defaultBox1.x - (defaultBox0.x + defaultBox0.width);

		const customBox0 = await customChildren.nth(0).boundingBox();
		const customBox1 = await customChildren.nth(1).boundingBox();
		const customGap = customBox1.x - (customBox0.x + customBox0.width);

		expect(customGap).toBeLessThan(defaultGap);
	});

	test('justify-center centers items', async ({ page }) => {
		const { desktop } = VIEWPORTS;
		await page.setViewportSize({ width: desktop.width, height: desktop.height });
		await page.goto('/docs/experimental/layouts/cluster');

		// The third cluster is justify-center.
		const cluster = page.locator('.ergo-lt-cluster').nth(2);
		const children = cluster.locator('> *');

		const clusterBox = await cluster.boundingBox();
		const firstBox = await children.first().boundingBox();
		const lastBox = await children.last().boundingBox();

		const leftSpace = firstBox.x - clusterBox.x;
		const rightSpace = clusterBox.x + clusterBox.width - (lastBox.x + lastBox.width);

		expect(Math.abs(leftSpace - rightSpace)).toBeLessThan(5);
	});
});
