/**
 * The ergo-lt-cover demo's implicit and explicit placement.
 * The page stacks five covers, each 100dvh, so a test scrolls to its own.
 */

import { expect, test } from '@playwright/test';
import { VIEWPORTS, waitForStyleSettle } from '../fixtures.js';

test.describe('Cover Layout', () => {
	test('cover fills viewport height', async ({ page }) => {
		const { mobile } = VIEWPORTS;
		await page.setViewportSize({ width: mobile.width, height: mobile.height });
		await page.goto('/docs/experimental/layouts/cover');

		const cover = page.locator('.ergo-lt-cover').first();
		const box = await cover.boundingBox();

		expect(box.height).toBeGreaterThanOrEqual(mobile.height);
	});

	test('single child is vertically centered', async ({ page }) => {
		const { mobile } = VIEWPORTS;
		await page.setViewportSize({ width: mobile.width, height: mobile.height });
		await page.goto('/docs/experimental/layouts/cover');

		const container = page.locator('.ergo-lt-cover').first();
		const child = container.locator('> *').first();

		const containerBox = await container.boundingBox();
		const childBox = await child.boundingBox();

		const containerCenter = containerBox.y + containerBox.height / 2;
		const childCenter = childBox.y + childBox.height / 2;

		expect(Math.abs(containerCenter - childCenter)).toBeLessThan(5);
	});

	test('two children: first at top, second centered', async ({ page }) => {
		const { mobile } = VIEWPORTS;
		await page.setViewportSize({ width: mobile.width, height: mobile.height });
		await page.goto('/docs/experimental/layouts/cover');

		await page.evaluate(() => window.scrollTo(0, window.innerHeight));
		await waitForStyleSettle(page);

		const container = page.locator('.ergo-lt-cover').nth(1);
		const firstChild = container.locator('> *').first();
		const secondChild = container.locator('> *').nth(1);

		const containerBox = await container.boundingBox();
		const firstBox = await firstChild.boundingBox();
		const secondBox = await secondChild.boundingBox();

		expect(Math.abs(firstBox.y - containerBox.y)).toBeLessThan(2);

		// Below the centre: the first child pushes it down.
		const containerCenter = containerBox.y + containerBox.height / 2;
		const secondCenter = secondBox.y + secondBox.height / 2;
		expect(secondCenter).toBeGreaterThan(containerCenter - 30);
	});

	test('three children: first at top, middle centered, last at bottom', async ({ page }) => {
		const { mobile } = VIEWPORTS;
		await page.setViewportSize({ width: mobile.width, height: mobile.height });
		await page.goto('/docs/experimental/layouts/cover');

		await page.evaluate(() => window.scrollTo(0, window.innerHeight * 2));
		await waitForStyleSettle(page);

		const container = page.locator('.ergo-lt-cover').nth(2);
		const firstChild = container.locator('> *').first();
		const middleChild = container.locator('> *').nth(1);
		const lastChild = container.locator('> *').last();

		const containerBox = await container.boundingBox();
		const firstBox = await firstChild.boundingBox();
		const middleBox = await middleChild.boundingBox();
		const lastBox = await lastChild.boundingBox();

		expect(Math.abs(firstBox.y - containerBox.y)).toBeLessThan(2);

		const lastBottom = lastBox.y + lastBox.height;
		const containerBottom = containerBox.y + containerBox.height;
		expect(Math.abs(lastBottom - containerBottom)).toBeLessThan(2);

		expect(middleBox.y).toBeGreaterThan(firstBox.y + firstBox.height);
		expect(middleBox.y + middleBox.height).toBeLessThan(lastBox.y);
	});

	test('explicit classes override implicit behavior', async ({ page }) => {
		const { mobile } = VIEWPORTS;
		await page.setViewportSize({ width: mobile.width, height: mobile.height });
		await page.goto('/docs/experimental/layouts/cover');

		await page.evaluate(() => window.scrollTo(0, window.innerHeight * 4));
		await waitForStyleSettle(page);

		const container = page.locator('.ergo-lt-cover').nth(4);
		const centerChild = container.locator('.ergo-lt-cover-center');
		const bottomChild = container.locator('.ergo-lt-cover-bottom');

		const containerBox = await container.boundingBox();
		const centerBox = await centerChild.boundingBox();
		const bottomBox = await bottomChild.boundingBox();

		expect(centerBox.y + centerBox.height).toBeLessThan(bottomBox.y);

		const bottomBottom = bottomBox.y + bottomBox.height;
		const containerBottom = containerBox.y + containerBox.height;
		expect(Math.abs(bottomBottom - containerBottom)).toBeLessThan(2);
	});
});
