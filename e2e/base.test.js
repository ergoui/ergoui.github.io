/**
 * more/base's touch-target floors and safe areas, and more/focus's ring, on their pages.
 */

import { expect, test } from '@playwright/test';
import { VIEWPORTS, waitForStyleSettle } from './fixtures.js';

test.describe('Base and focus', () => {
	test('touch target min is 44px', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.desktop);
		await page.goto('/docs/more/base', { waitUntil: 'networkidle' });
		await waitForStyleSettle(page);
		const el = page.locator('[data-testid="touch-min"]');
		const height = await el.evaluate((el) => parseFloat(getComputedStyle(el).height));
		expect(height).toBeGreaterThanOrEqual(44);
	});

	test('touch target comfortable is at least 48px', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.desktop);
		await page.goto('/docs/more/base', { waitUntil: 'networkidle' });
		await waitForStyleSettle(page);
		const el = page.locator('[data-testid="touch-comfortable"]');
		const height = await el.evaluate((el) => parseFloat(getComputedStyle(el).height));
		expect(height).toBeGreaterThanOrEqual(48);
	});

	test('touch target large is at least 56px', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.desktop);
		await page.goto('/docs/more/base', { waitUntil: 'networkidle' });
		await waitForStyleSettle(page);
		const el = page.locator('[data-testid="touch-large"]');
		const height = await el.evaluate((el) => parseFloat(getComputedStyle(el).height));
		expect(height).toBeGreaterThanOrEqual(56);
	});

	test('focus ring appears on Tab', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.desktop);
		await page.goto('/docs/more/focus', { waitUntil: 'networkidle' });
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

	test('safe area inset variables resolve', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.desktop);
		await page.goto('/docs/more/base', { waitUntil: 'networkidle' });
		await waitForStyleSettle(page);
		const insetTop = await page.evaluate(() => {
			return getComputedStyle(document.documentElement)
				.getPropertyValue('--safe-area-inset-top')
				.trim();
		});
		// 0px on a desktop, so the check is only that it is set.
		expect(insetTop).toBeTruthy();
	});

	// ErgoUI's own motion runs on these, so they are how it honours the preference.
	test('every duration token is 0ms under reduced motion, and only then', async ({ page }) => {
		const read = () =>
			page.evaluate(() =>
				['instant', 'fast', 'normal', 'slow', 'slower'].map((name) => {
					// In ms: the build writes them in seconds (`.1s`).
					const value = getComputedStyle(document.documentElement)
						.getPropertyValue(`--ergo-duration-${name}`)
						.trim();
					return value.endsWith('ms') ? parseFloat(value) : parseFloat(value) * 1000;
				})
			);
		await page.emulateMedia({ reducedMotion: 'no-preference' });
		await page.goto('/docs/more/base', { waitUntil: 'networkidle' });
		expect(await read()).toEqual([0, 100, 200, 300, 500]);
		await page.emulateMedia({ reducedMotion: 'reduce' });
		expect(await read()).toEqual([0, 0, 0, 0, 0]);
	});
});
