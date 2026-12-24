/**
 * No stable page scrolls sideways at 320px, the width WCAG 1.4.10 asks for: a
 * wide table scrolls in its own region. axe does not check it. The experimental
 * pages are not held to it.
 */

import { expect, test } from '@playwright/test';
import { isExperimental } from '../src/routes/docs/nav.js';
import { DOCS_PAGES, waitForStyleSettle } from './fixtures.js';

const PAGES = DOCS_PAGES.filter(({ url }) => !isExperimental(url));

test('route discovery finds the stable pages', () => {
	expect(PAGES.length).toBeGreaterThanOrEqual(25);
});

for (const { name, url } of PAGES) {
	test(`${name} page does not scroll sideways at 320px`, async ({ page }) => {
		await page.setViewportSize({ width: 320, height: 640 });
		await page.goto(url, { waitUntil: 'networkidle' });
		await waitForStyleSettle(page);
		const overflow = await page.evaluate(
			() => document.documentElement.scrollWidth - document.documentElement.clientWidth
		);
		expect(overflow, 'px wider than the screen').toBeLessThanOrEqual(0);
	});
}
