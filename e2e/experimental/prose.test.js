/**
 * The ergo-lt-prose demo's centring, width and gap.
 */

import { expect, test } from '@playwright/test';
import { VIEWPORTS } from '../fixtures.js';

test.describe('Prose Layout', () => {
	test('prose is horizontally centered at desktop', async ({ page }) => {
		const { desktop } = VIEWPORTS;
		await page.setViewportSize({ width: desktop.width, height: desktop.height });
		await page.goto('/docs/experimental/layouts/prose');

		const prose = page.locator('[data-testid="prose-default"]');
		const box = await prose.boundingBox();

		const leftMargin = box.x;
		const rightMargin = desktop.width - (box.x + box.width);
		expect(Math.abs(leftMargin - rightMargin)).toBeLessThan(5);
	});

	test('prose has max-width constraint', async ({ page }) => {
		const { desktop } = VIEWPORTS;
		await page.setViewportSize({ width: desktop.width, height: desktop.height });
		await page.goto('/docs/experimental/layouts/prose');

		const prose = page.locator('[data-testid="prose-default"]');
		const box = await prose.boundingBox();

		expect(box.width).toBeLessThan(desktop.width);
	});

	test('children have vertical rhythm (gap)', async ({ page }) => {
		const { desktop } = VIEWPORTS;
		await page.setViewportSize({ width: desktop.width, height: desktop.height });
		await page.goto('/docs/experimental/layouts/prose');

		const children = page.locator('[data-testid="prose-default"] > *');
		const box0 = await children.nth(0).boundingBox();
		const box1 = await children.nth(1).boundingBox();

		const gap = box1.y - (box0.y + box0.height);
		expect(gap).toBeGreaterThan(0);
	});

	test('narrower prose has smaller max-width', async ({ page }) => {
		const { desktop } = VIEWPORTS;
		await page.setViewportSize({ width: desktop.width, height: desktop.height });
		await page.goto('/docs/experimental/layouts/prose');

		const defaultProse = page.locator('[data-testid="prose-default"]');
		const narrowProse = page.locator('[data-testid="prose-narrow"]');

		const defaultBox = await defaultProse.boundingBox();
		const narrowBox = await narrowProse.boundingBox();

		expect(narrowBox.width).toBeLessThan(defaultBox.width);
	});

	test('wider gap increases vertical spacing', async ({ page }) => {
		const { desktop } = VIEWPORTS;
		await page.setViewportSize({ width: desktop.width, height: desktop.height });
		await page.goto('/docs/experimental/layouts/prose');

		const defaultChildren = page.locator('[data-testid="prose-default"] > *');
		const wideChildren = page.locator('[data-testid="prose-wide-gap"] > *');

		// Paragraph to paragraph in both, so only the gap differs: the two open with
		// headings of different levels, whose margins differ.
		const defaultBox1 = await defaultChildren.nth(1).boundingBox();
		const defaultBox2 = await defaultChildren.nth(2).boundingBox();
		const defaultGap = defaultBox2.y - (defaultBox1.y + defaultBox1.height);

		const wideBox1 = await wideChildren.nth(1).boundingBox();
		const wideBox2 = await wideChildren.nth(2).boundingBox();
		const wideGap = wideBox2.y - (wideBox1.y + wideBox1.height);

		expect(wideGap).toBeGreaterThan(defaultGap);
	});
});
