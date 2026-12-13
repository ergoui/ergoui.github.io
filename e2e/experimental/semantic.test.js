/**
 * The semantic tokens page measures every ratio it shows. The claims are
 * asserted in contracts.test.js.
 */

import { expect, test } from '@playwright/test';
import { VIEWPORTS, waitForStyleSettle } from '../fixtures.js';

test.describe('Semantic tokens', () => {
	test('every ratio on the page is measured, not left pending', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.desktop);
		await page.goto('/docs/experimental/colors/semantic', { waitUntil: 'networkidle' });
		await waitForStyleSettle(page);
		const pending = await page.locator('[data-testid="schemes"] li', { hasText: '…' }).count();
		expect(pending, 'ratios still showing the placeholder after load').toBe(0);
	});
});
