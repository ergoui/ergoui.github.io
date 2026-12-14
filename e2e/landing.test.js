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

	// Read from the HTML as served, because a link scraper runs no script.
	test('link previews name the public site and an image of the declared size', async ({ page }) => {
		const html = await (await page.request.get('/docs/core/text-scale')).text();
		const meta = await page.evaluate((source) => {
			const doc = new DOMParser().parseFromString(source, 'text/html');
			const read = (property) =>
				doc.querySelector(`meta[property="${property}"]`)?.getAttribute('content');
			return {
				url: read('og:url'),
				image: read('og:image'),
				width: Number(read('og:image:width')),
				height: Number(read('og:image:height'))
			};
		}, html);
		expect(meta.url).toBe('https://ergoui.github.io/docs/core/text-scale');
		expect(meta.image).toMatch(/^https:\/\/ergoui\.github\.io\//);

		// A PNG's width and height are the big-endian words at bytes 16 and 20.
		const response = await page.request.get(new URL(meta.image).pathname);
		expect(response.ok()).toBe(true);
		const png = await response.body();
		expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([meta.width, meta.height]);
	});
});
