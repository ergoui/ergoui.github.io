/**
 * The x-height page's line (beside the letter x, --ergo-text-base tall) is one
 * rem at every tier, not a length that looks right at one, and the live
 * readings are filled in.
 */

import { expect, test } from '@playwright/test';
import { VIEWPORTS, VIEWPORT_SETS } from './fixtures.js';

test.describe('x-height', () => {
	for (const viewportName of VIEWPORT_SETS.standard) {
		const vp = VIEWPORTS[viewportName];
		test(`the line is one rem at ${viewportName}`, async ({ page }) => {
			await page.setViewportSize({ width: vp.width, height: vp.height });
			await page.goto('/docs/x-height');
			const { root, heights } = await page.evaluate(() => ({
				root: parseFloat(getComputedStyle(document.documentElement).fontSize),
				heights: [...document.querySelectorAll('[data-x-height-line]')].map(
					(line) => line.getBoundingClientRect().height
				)
			}));
			expect(heights).toHaveLength(2);
			for (const height of heights) expect(height).toBeCloseTo(root, 2);
			await expect(page.locator('[data-reading]')).toHaveCount(2);
			await expect(page.locator('[data-root]')).toContainText(`${root.toFixed(2)}px`);
		});

		/*
		 * One rem is nominally 0.380°, so a 0.5° square is 25/19 rem and the x 76%
		 * of it. The 20° grid (52.6rem) fits inside the 54rem line, so it scrolls
		 * only where the screen is narrower than the line (a phone, a tablet in portrait).
		 */
		test(`a grid square is 0.5° at ${viewportName}`, async ({ page }) => {
			await page.setViewportSize({ width: vp.width, height: vp.height });
			await page.goto('/docs/x-height');
			const measured = await page.evaluate(() => {
				const grid = document.querySelector('[data-angle-grid]');
				const region = grid.closest('[role="region"]');
				const box = grid.getBoundingClientRect();
				return {
					root: parseFloat(getComputedStyle(document.documentElement).fontSize),
					width: box.width,
					height: box.height,
					scrolls: region.scrollWidth > region.clientWidth
				};
			});
			expect(measured.width / 40).toBeCloseTo(measured.root * (25 / 19), 2);
			expect(measured.height).toBeCloseTo(measured.width, 2);
			const narrowerThanTheLine = viewportName === 'mobile' || viewportName === 'tablet';
			expect(
				measured.scrolls,
				narrowerThanTheLine ? 'the screen is narrower than the grid' : 'the line holds the grid'
			).toBe(narrowerThanTheLine);
			await expect(page.locator('[data-grid-reading]')).toContainText('76.0% of a square');
		});
	}
});
