/**
 * The viridis page treats the ramp as data: neutral
 * labels, each stop measured as a mark. See
 * docs/decisions/2026-10-10-viridis-is-for-data.md.
 */

import { expect, test } from '@playwright/test';
import { VIEWPORTS, waitForStyleSettle } from '../fixtures.js';

test.describe('Viridis Colors', () => {
	test('all 11 swatch elements exist', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.desktop);
		await page.goto('/docs/experimental/colors/viridis', { waitUntil: 'networkidle' });
		const swatches = page.locator('[data-testid^="swatch-"]');
		await expect(swatches).toHaveCount(11);
	});

	test('viridis-500 swatch resolves to expected color', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.desktop);
		await page.goto('/docs/experimental/colors/viridis', { waitUntil: 'networkidle' });
		const el = page.locator('[data-testid="swatch-500"]');
		const bg = await el.evaluate((el) => getComputedStyle(el).backgroundColor);
		expect(bg).toBe('rgb(33, 145, 140)');
	});

	// A heatmap label is text, and text is never viridis.
	test('every swatch label is neutral ink or paper, at 4.5:1 or better', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.desktop);
		await page.goto('/docs/experimental/colors/viridis', { waitUntil: 'networkidle' });
		const labels = await page.locator('[data-testid^="swatch-"]').evaluateAll((swatches) => {
			// eigengrau is declared in oklch() and computes as oklch(); the canvas
			// converts any colour to sRGB.
			const context = document.createElement('canvas').getContext('2d');
			const toRgb = (css) => {
				context.fillStyle = css;
				context.fillRect(0, 0, 1, 1);
				return Array.from(context.getImageData(0, 0, 1, 1).data).slice(0, 3);
			};
			const luminance = (rgb) => {
				const [r, g, b] = rgb.map((c) => {
					c /= 255;
					return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
				});
				return 0.2126 * r + 0.7152 * g + 0.0722 * b;
			};
			return swatches.map((swatch) => {
				const { color, backgroundColor } = getComputedStyle(swatch);
				const label = toRgb(color);
				const [high, low] = [luminance(label), luminance(toRgb(backgroundColor))].sort(
					(x, y) => y - x
				);
				return { swatch: swatch.dataset.testid, label, ratio: (high + 0.05) / (low + 0.05) };
			});
		});
		expect(labels).toHaveLength(11);
		const neutral = { ink: [22, 22, 29], paper: [255, 255, 255] }; // eigengrau-950, white
		for (const { swatch, label, ratio } of labels) {
			const isNeutral = Object.values(neutral).some((reference) =>
				reference.every((channel, i) => Math.abs(channel - label[i]) <= 1)
			);
			expect(isNeutral, `${swatch} label is rgb(${label}), not ink or paper`).toBe(true);
			expect(ratio, `${swatch} label contrast`).toBeGreaterThanOrEqual(4.5);
		}
	});

	test('every ratio on the page is measured, not left pending', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.desktop);
		await page.goto('/docs/experimental/colors/viridis', { waitUntil: 'networkidle' });
		await waitForStyleSettle(page);
		await expect(page.locator('[data-testid="surface-contrast"] td')).toHaveCount(66);
		const pending = await page
			.locator('[data-testid="surface-contrast"] td, [data-testid="why-data"]', { hasText: '…' })
			.count();
		expect(pending, 'ratios still showing the placeholder after load').toBe(0);
	});
});
