/**
 * The base step's x-height measured in ink, the scale's order, and the docs
 * heading face.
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

	test('docs headings are in the heading face, at every level', async ({ page }) => {
		await page.goto('/docs/core/text-scale', { waitUntil: 'networkidle' });
		const faces = await page.evaluate(() => {
			const host = document.querySelector('.docs-shell-body');
			return ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'].map((level) => {
				const heading = document.createElement(level);
				heading.textContent = 'x';
				host.append(heading);
				const face = getComputedStyle(heading).fontFamily.split(',')[0].replace(/["']/g, '').trim();
				heading.remove();
				return face;
			});
		});
		expect(faces).toEqual(Array(6).fill('Atkinson Hyperlegible Next'));
	});
});
