/**
 * Page views (GoatCounter: the snippet in src/app.html, the moves between pages
 * in src/routes/+layout.svelte). A stub stands in for its script, which counts
 * nothing on localhost; like it, the stub counts the page that loads.
 */

import { expect, test } from '@playwright/test';

test('each page is counted once: the one that loads, then each move', async ({ page }) => {
	await page.route(/gc\.zgo\.at\/count\.js/, (route) =>
		route.fulfill({
			contentType: 'text/javascript',
			body: `
				window.views = [];
				goatcounter.count = ({ referrer } = {}) =>
					views.push({ path: goatcounter.path(location.pathname), title: document.title, referrer });
				goatcounter.count();
			`
		})
	);
	const viewsReach = (count) => page.waitForFunction((n) => window.views?.length >= n, count);

	await page.goto('/');
	await viewsReach(1);
	const { origin, host } = new URL(page.url());
	const landing = await page.title();

	await page.locator('a.docs-cover-action').click();
	await viewsReach(2);

	// A jump inside the page is no view.
	await page.locator('a[href="#main-content"]').focus();
	await page.keyboard.press('Enter');
	await page.waitForURL('**/docs#main-content');

	await page.locator('main a[href$="/docs/core/text-scale"]').first().click();
	await viewsReach(3);

	const views = await page.evaluate(() => window.views);
	expect(views.map(({ path, referrer }) => [path, referrer])).toEqual([
		[`${host}/`, undefined],
		[`${host}/docs`, `${origin}/`],
		[`${host}/docs/core/text-scale`, `${origin}/docs#main-content`]
	]);
	expect(views[0].title).toBe(landing);
	expect(views[2].title, 'the new page, not the one left').toBe(await page.title());
});
