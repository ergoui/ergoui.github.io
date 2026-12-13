/**
 * A drawer closes by Esc and by a click on the strip of page. The library's
 * claims are asserted in contracts.test.js.
 */

import { expect, test } from '@playwright/test';
import { VIEWPORTS } from '../fixtures.js';

test.describe('Drawer', () => {
	test('Esc closes a drawer and focus goes back to what opened it', async ({ page }) => {
		await page.goto('/docs/experimental/components/drawer', { waitUntil: 'networkidle' });
		const trigger = page.getByRole('button', { name: 'Filters (end)' });
		await trigger.click();
		await expect(page.locator('#drawer-end')).toBeVisible();
		await page.keyboard.press('Escape');
		await expect(page.locator('#drawer-end')).toBeHidden();
		await expect(trigger).toBeFocused();
	});

	// This suite runs only in Chromium, which has closedby="any"; WebKit does not.
	test('with closedby="any", a click on the strip of page closes the drawer', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.mobile);
		await page.emulateMedia({ reducedMotion: 'reduce' });
		await page.goto('/docs/experimental/components/drawer', { waitUntil: 'networkidle' });
		await page.getByRole('button', { name: 'Open a drawer wider than the screen' }).click();
		const drawer = page.locator('#drawer-wide');
		await expect(drawer).toBeVisible();
		const box = await drawer.boundingBox();
		await page.mouse.click(box.x / 2, VIEWPORTS.mobile.height / 2);
		await expect(drawer).toBeHidden();
	});
});
