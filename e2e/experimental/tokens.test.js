/**
 * The tokens page's touch-target floors and focus ring.
 */

import { expect, test } from '@playwright/test';
import { VIEWPORTS, waitForStyleSettle } from '../fixtures.js';

test.describe('Design Tokens', () => {
	test('touch target min is 44px', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.desktop);
		await page.goto('/docs/experimental/tokens', { waitUntil: 'networkidle' });
		await waitForStyleSettle(page);
		const el = page.locator('[data-testid="touch-min"]');
		const height = await el.evaluate((el) => parseFloat(getComputedStyle(el).height));
		expect(height).toBeGreaterThanOrEqual(44);
	});

	test('touch target comfortable is at least 48px', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.desktop);
		await page.goto('/docs/experimental/tokens', { waitUntil: 'networkidle' });
		await waitForStyleSettle(page);
		const el = page.locator('[data-testid="touch-comfortable"]');
		const height = await el.evaluate((el) => parseFloat(getComputedStyle(el).height));
		expect(height).toBeGreaterThanOrEqual(48);
	});

	test('touch target large is at least 56px', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.desktop);
		await page.goto('/docs/experimental/tokens', { waitUntil: 'networkidle' });
		await waitForStyleSettle(page);
		const el = page.locator('[data-testid="touch-large"]');
		const height = await el.evaluate((el) => parseFloat(getComputedStyle(el).height));
		expect(height).toBeGreaterThanOrEqual(56);
	});

	test('focus ring appears on Tab', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.desktop);
		await page.goto('/docs/experimental/tokens', { waitUntil: 'networkidle' });
		await waitForStyleSettle(page);
		const button = page.locator('[data-testid="focus-ring-button"]');
		await button.focus();
		await page.keyboard.press('Tab');
		// Focus arrives by Tab, so :focus-visible matches the next element.
		const boxShadow = await page.evaluate(() => {
			const focused = document.activeElement;
			return focused ? getComputedStyle(focused).boxShadow : 'none';
		});
		expect(boxShadow).not.toBe('none');
	});
});
