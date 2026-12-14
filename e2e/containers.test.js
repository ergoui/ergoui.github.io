/**
 * Everything meant to be the line (the container, the line layouts, the docs
 * column) measures --ergo-line-width.
 */

import { expect, test } from '@playwright/test';
import { VIEWPORTS } from './fixtures.js';

test.describe('Containers', () => {
	test('ergo-container respects max-width on tablet+', async ({ page }) => {
		const { laptop } = VIEWPORTS;
		await page.setViewportSize({ width: laptop.width, height: laptop.height });
		await page.goto('/docs/more/base/containers');

		const container = page.locator('.ergo-container').first();
		const laptopBox = await container.boundingBox();

		expect(laptopBox.width).toBeLessThan(laptop.width);
	});

	/*
	 * The expected width is the token laid on a probe, never a figure: a stale
	 * copy of the width renders as cleanly as a right one, so no snapshot fails.
	 */
	for (const viewportName of ['laptop', 'desktop']) {
		test(`the docs column and the line layouts measure the line at ${viewportName}`, async ({
			page
		}) => {
			const vp = VIEWPORTS[viewportName];
			await page.setViewportSize({ width: vp.width, height: vp.height });
			await page.goto('/docs/more/base/containers', { waitUntil: 'networkidle' });

			const m = await page.evaluate(() => {
				const add = (className, style = '') => {
					const el = document.createElement('div');
					el.className = className;
					el.style.cssText = style;
					document.body.append(el);
					return el.getBoundingClientRect().width;
				};
				return {
					viewport: window.innerWidth,
					line: add('', 'width: var(--ergo-line-width)'),
					lede: document.querySelector('.docs-lede').getBoundingClientRect().width,
					section: document.querySelector('.docs-shell-body > section').getBoundingClientRect()
						.width,
					container: document.querySelector('.ergo-container').getBoundingClientRect().width,
					center: add('ergo-lt-center'),
					prose: add('ergo-lt-prose')
				};
			});

			expect(m.line, 'precondition: the line fits this viewport').toBeLessThan(m.viewport);
			for (const name of ['lede', 'section', 'container', 'center', 'prose']) {
				expect(m[name], `${name} is the line`).toBeCloseTo(m.line, 1);
			}
		});
	}
});
