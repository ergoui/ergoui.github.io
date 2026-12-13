/**
 * The dialog spec page's dialogs open modal and close by form[method=dialog]
 * and Esc.
 */

import { expect, test } from '@playwright/test';

test.describe('Dialog Component', () => {
	test('showModal opens a modal dialog', async ({ page }) => {
		await page.goto('/docs/experimental/components/dialog', { waitUntil: 'networkidle' });

		const dialog = page.locator('#dialog-structured');
		await expect(dialog).toBeHidden();

		await page.getByRole('button', { name: 'Open structured dialog' }).click();

		await expect(dialog).toBeVisible();
		const isModal = await dialog.evaluate((el) => el.matches(':modal'));
		expect(isModal).toBe(true);
	});

	test('form method=dialog closes the dialog', async ({ page }) => {
		await page.goto('/docs/experimental/components/dialog', { waitUntil: 'networkidle' });

		const dialog = page.locator('#dialog-structured');
		await page.getByRole('button', { name: 'Open structured dialog' }).click();
		await expect(dialog).toBeVisible();

		await dialog.getByRole('button', { name: 'Cancel' }).click();
		await expect(dialog).toBeHidden();
	});

	test('Escape closes the dialog', async ({ page }) => {
		await page.goto('/docs/experimental/components/dialog', { waitUntil: 'networkidle' });

		const dialog = page.locator('#dialog-structured');
		await page.getByRole('button', { name: 'Open structured dialog' }).click();
		await expect(dialog).toBeVisible();

		await page.keyboard.press('Escape');
		await expect(dialog).toBeHidden();
	});
});
