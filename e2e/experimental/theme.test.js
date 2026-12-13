/**
 * Box-sizing and the safe-area inset variables apply on the theme page.
 */

import { expect, test } from '@playwright/test';
import { VIEWPORTS, waitForStyleSettle } from '../fixtures.js';

test.describe('Theme', () => {
	test('box-sizing is border-box on div', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.desktop);
		await page.goto('/docs/experimental/theme', { waitUntil: 'networkidle' });
		await waitForStyleSettle(page);
		const boxSizing = await page.evaluate(() => {
			const div = document.querySelector('[data-testid="box-sizing-demo"]');
			return div ? getComputedStyle(div).boxSizing : null;
		});
		expect(boxSizing).toBe('border-box');
	});

	test('safe area inset variables resolve', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.desktop);
		await page.goto('/docs/experimental/theme', { waitUntil: 'networkidle' });
		await waitForStyleSettle(page);
		const insetTop = await page.evaluate(() => {
			return getComputedStyle(document.documentElement)
				.getPropertyValue('--safe-area-inset-top')
				.trim();
		});
		// 0px on a desktop, so the check is only that it is set.
		expect(insetTop).toBeTruthy();
	});
});
