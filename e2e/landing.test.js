import { expect, test } from '@playwright/test';
import { ROUTES, VIEWPORTS } from './fixtures.js';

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

	/*
	 * Every page says what it is wherever a link to it is pasted: a title and a
	 * description, the same in the tags and the tab. A docs page's description
	 * is its lede (docs/DocsHead.svelte). /500 only throws, so it has no HTML.
	 */
	test('every page has a title and a description, and a docs page is described by its lede', async ({
		page
	}) => {
		const wrong = [];
		for (const route of ROUTES.filter((r) => r !== '/500')) {
			const html = await (await page.request.get(route)).text();
			const found = await page.evaluate((source) => {
				const doc = new DOMParser().parseFromString(source, 'text/html');
				const read = (key) =>
					doc.head
						.querySelector(`meta[property="${key}"], meta[name="${key}"]`)
						?.getAttribute('content') ?? null;
				const lede = doc.querySelector('.docs-lede');
				return {
					title: doc.title,
					description: read('description'),
					ogTitle: read('og:title'),
					ogDescription: read('og:description'),
					ogUrl: read('og:url'),
					// As DocsHead's callers write it: whitespace collapsed, none before a stop.
					lede: lede
						? lede.textContent
								.replace(/\s+/g, ' ')
								.trim()
								.replace(/\s+([.,;:])/g, '$1')
						: null
				};
			}, html);
			const say = (claim) => wrong.push(`${route}: ${claim}`);
			if (!found.title) say('no <title>');
			if (!found.description) say('no meta description');
			if (found.ogTitle !== found.title) say(`og:title ${found.ogTitle} is not the title`);
			if (found.ogDescription !== found.description) say('og:description is not the description');
			if (found.ogUrl !== new URL(route, 'https://ergoui.github.io').href)
				say(`og:url is ${found.ogUrl}`);
			if (found.lede && found.description !== found.lede)
				say(`described as "${found.description}", not by its lede "${found.lede}"`);
		}
		expect(wrong).toEqual([]);
	});
});
