/**
 * The docs chrome on the experimental layout pages, whose demos run edge to
 * edge. Outside the default run: ERGO_EXPERIMENTAL=1 runs it.
 */

import { expect, test } from '@playwright/test';

test.describe('Docs navigation: full-width demos', () => {
	test('a full-width layout demo carries navigation in its footer', async ({ page }) => {
		// The demo runs edge to edge, so the chrome lives in the usage footer.
		await page.goto('/docs/experimental/layouts/center', { waitUntil: 'networkidle' });
		await expect(page.locator('footer.docs-demo-footer nav.docs-breadcrumb')).toHaveCount(1);
		await expect(page.locator('footer.docs-demo-footer nav.docs-pager')).toHaveCount(1);
	});
});
