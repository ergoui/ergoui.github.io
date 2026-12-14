/**
 * The base step's x-height measured in ink, the scale's order, and the docs
 * heading face per region.
 */

import { expect, test } from '@playwright/test';
import { VIEWPORTS, installUsedFontSize, waitForStyleSettle } from './fixtures.js';

test.describe('Typography', () => {
	test('ergo-font-Roboto applies Roboto font family', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.desktop);
		await page.goto('/docs/core/text-scale', { waitUntil: 'networkidle' });
		await waitForStyleSettle(page);

		const robotoElement = page.locator('.ergo-font-Roboto').first();
		const fontFamily = await robotoElement.evaluate((el) => getComputedStyle(el).fontFamily);

		expect(fontFamily).toMatch(/Roboto|sans-serif/i);
	});

	test('ergo-font-Inter applies Inter font family', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.desktop);
		await page.goto('/docs/core/text-scale', { waitUntil: 'networkidle' });
		await waitForStyleSettle(page);

		const interElement = page.locator('.ergo-font-Inter').first();
		const fontFamily = await interElement.evaluate((el) => getComputedStyle(el).fontFamily);

		expect(fontFamily).toMatch(/Inter|sans-serif/i);
	});

	test('ergo-text-base draws the face in use at the base step at mobile', async ({ page }) => {
		await installUsedFontSize(page);
		await page.setViewportSize(VIEWPORTS.mobile);
		await page.goto('/docs/core/text-scale', { waitUntil: 'networkidle' });
		await waitForStyleSettle(page);

		const baseElement = page.locator('.ergo-text-base').first();
		const m = await baseElement.evaluate((el) => {
			const cs = getComputedStyle(el);
			const ctx = document.createElement('canvas').getContext('2d');
			ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${window.ergoUsedFontSize(el)}px ${cs.fontFamily}`;
			return {
				fontSize: parseFloat(cs.fontSize),
				root: parseFloat(getComputedStyle(document.documentElement).fontSize),
				xHeight: ctx.measureText('x').actualBoundingBoxAscent
			};
		});

		// A nominal font-size of twice the step, and the face drawn with its
		// x-height on the step, one rem. The first on the page is the docs chrome, in B612.
		expect(m.fontSize, 'the nominal size is 2rem').toBeCloseTo(2 * m.root, 1);
		expect(m.xHeight / m.root, 'the x-height is one rem').toBeCloseTo(1, 1);
	});

	test('type scale maintains proper hierarchy', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.desktop);
		await page.goto('/docs/core/text-scale', { waitUntil: 'networkidle' });
		await waitForStyleSettle(page);

		// Probes, not the page's specimens: it renders three steps.
		const sizes = await page.evaluate(() => {
			const scale = ['xs', 'sm', 'base', 'lg', 'xl', '2xl', '3xl', '4xl', '5xl'];
			return scale.map((size) => {
				const el = document.createElement('p');
				el.className = `ergo-text-${size}`;
				document.body.append(el);
				const px = parseFloat(getComputedStyle(el).fontSize);
				el.remove();
				return px;
			});
		});

		for (let i = 1; i < sizes.length; i++) {
			expect(sizes[i]).toBeGreaterThan(sizes[i - 1]);
		}
	});

	/*
	 * --docs-signika (src/routes/layout.css) is Signika on a light ground and
	 * Signika Negative on a dark one, decided by the heading's own region. A face
	 * read once on :root would pass the unpinned regions and fail the pinned ones.
	 */
	test('the docs heading face follows the scheme of its region', async ({ page }) => {
		await page.goto('/docs/core/text-scale', { waitUntil: 'networkidle' });
		const expected = {
			light: { light: 'Signika', dark: 'Signika Negative', system: 'Signika', none: 'Signika' },
			dark: {
				light: 'Signika',
				dark: 'Signika Negative',
				system: 'Signika Negative',
				none: 'Signika Negative'
			}
		};
		for (const os of ['light', 'dark']) {
			await page.emulateMedia({ colorScheme: os });
			await waitForStyleSettle(page);
			const faces = await page.evaluate(() => {
				const host = document.querySelector('.docs-shell-body');
				const out = {};
				for (const theme of ['light', 'dark', 'system', null]) {
					const region = document.createElement('div');
					if (theme) region.setAttribute('data-theme', theme);
					const heading = document.createElement('h3');
					heading.textContent = 'x';
					region.appendChild(heading);
					host.appendChild(region);
					out[theme ?? 'none'] = getComputedStyle(heading)
						.fontFamily.split(',')[0]
						.replace(/["']/g, '')
						.trim();
					region.remove();
				}
				return out;
			});
			expect(faces, `OS ${os}`).toEqual(expected[os]);
		}
	});
});
