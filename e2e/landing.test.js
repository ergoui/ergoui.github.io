import { expect, test } from '@playwright/test';
import { VIEWPORTS } from './fixtures.js';

test.describe('Landing Page', () => {
	test('page loads without errors', async ({ page }) => {
		const errors = [];
		page.on('pageerror', (err) => errors.push(err.message));
		await page.goto('/', { waitUntil: 'networkidle' });
		expect(errors).toHaveLength(0);
	});

	test('link to specs exists', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.desktop);
		await page.goto('/', { waitUntil: 'networkidle' });
		const link = page.locator('a[href="/docs"]').first();
		await expect(link).toBeVisible();
	});
});
