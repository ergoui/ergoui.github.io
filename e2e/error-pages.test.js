/**
 * The error pages. A server error is the red notebook's cover, previewed at
 * /500; a missing page is the notebook's first page, the one to return it by.
 *
 * axe cannot judge text over the cover's grain, a background image, so the
 * red cover's contrast is a contract here: paper text on the grain's mean.
 * The landing is the same cover, so the cover's layout contract covers it too.
 */

import { devices, expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { VIEWPORTS, VIEWPORT_SETS, waitForStyleSettle } from './fixtures.js';

/**
 * Each text block's baselines, in body lines from the top of the page: a
 * zero-size inline-block at each end of a block sits on its first and last.
 * All probes go in before any is read (text-on-grid.test.js says why).
 */
async function baselinesInLines(page, selector) {
	return page.evaluate((selector) => {
		const line = 3 * parseFloat(getComputedStyle(document.documentElement).fontSize);
		const blocks = [...document.querySelectorAll(selector)];
		const probes = blocks.flatMap((block) =>
			['afterbegin', 'beforeend'].map((where) => {
				const probe = document.createElement('span');
				probe.style.cssText = 'display:inline-block;width:0;height:0';
				block.insertAdjacentElement(where, probe);
				return probe;
			})
		);
		document.body.offsetHeight;
		const out = probes.map((probe) => (probe.getBoundingClientRect().top + scrollY) / line);
		for (const probe of probes) probe.remove();
		return { line, baselines: out };
	}, selector);
}

function expectWholeLines({ line, baselines }, what) {
	expect(baselines.length, `${what}: probes placed`).toBeGreaterThan(0);
	for (const at of baselines)
		// 0.25px, as text-on-grid.test.js allows Chromium.
		expect(Math.abs(at - Math.round(at)) * line, `${what}: baseline at line ${at}`).toBeLessThan(
			0.25
		);
}

function luminance(css) {
	// rgb() is in 0-255; color(srgb …), as the paper resolves, is in 0-1.
	const scale = css.startsWith('color(') ? 1 : 255;
	const [r, g, b] = css
		.replace(/^color\(srgb/, '')
		.match(/[\d.]+/g)
		.slice(0, 3)
		.map((v) => Number(v) / scale);
	const lin = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
	return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

function contrast(a, b) {
	const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x);
	return (high + 0.05) / (low + 0.05);
}

test.describe('Server error: the red cover', () => {
	test('/500 answers 500 with the status, the message, the incident and one link home', async ({
		page
	}) => {
		const response = await page.goto('/500', { waitUntil: 'networkidle' });
		expect(response?.status()).toBe(500);
		const cover = page.getByTestId('error-cover');
		await expect(cover).toBeVisible();
		await expect(cover.locator('h1')).toHaveText('500');
		await expect(cover.locator('p').first()).toHaveText('Internal Error');
		await expect(cover.locator('li')).toHaveText(['Incident reported']);
		const links = cover.locator('a');
		await expect(links).toHaveCount(1);
		await expect(links).toHaveAttribute('href', '/');
		await expect(page).toHaveTitle('500 — ErgoUI');
	});

	test('the page around the cover and the tab bar are the red', async ({ page }) => {
		await page.goto('/500', { waitUntil: 'networkidle' });
		const r = await page.evaluate(() => {
			const probe = document.createElement('div');
			probe.style.color = 'var(--docs-cover)';
			document.body.append(probe);
			const cover = getComputedStyle(probe).color;
			probe.remove();
			const meta = document.createElement('div');
			meta.style.color = document.querySelector('meta[name="theme-color"]')?.content ?? '';
			document.body.append(meta);
			const themeColor = getComputedStyle(meta).color;
			meta.remove();
			return {
				cover,
				themeColor,
				html: getComputedStyle(document.documentElement).backgroundColor,
				paper: getComputedStyle(document.querySelector('.docs-paper')).backgroundColor
			};
		});
		expect(r.cover, 'the red cover colour').toBe('rgb(187, 12, 29)');
		expect(r.html).toBe(r.cover);
		expect(r.paper).toBe(r.cover);
		expect(r.themeColor, 'theme-color, which reads no CSS').toBe(r.cover);
	});

	test('paper text clears 4.5:1 on the grain mean', async ({ page }) => {
		await page.goto('/500', { waitUntil: 'networkidle' });
		const r = await page.evaluate(() => {
			const cover = document.querySelector('[data-testid="error-cover"]');
			return {
				text: getComputedStyle(cover.querySelector('h1')).color,
				ground: getComputedStyle(cover).backgroundColor
			};
		});
		// 5.44:1 computed; on the grain's brightest 1% it is 4.44:1 (measured), accepted.
		expect(contrast(r.text, r.ground)).toBeGreaterThanOrEqual(4.5);
	});

	for (const viewportName of ['mobile', 'laptop'])
		test(`every baseline is on a line at ${viewportName}`, async ({ page }) => {
			await page.setViewportSize(VIEWPORTS[viewportName]);
			await page.goto('/500', { waitUntil: 'networkidle' });
			await waitForStyleSettle(page);
			const r = await baselinesInLines(page, '[data-testid="error-cover"] :is(h1, p, li)');
			expectWholeLines(r, `/500 at ${viewportName}`);
			// Title on the third line, two lines of top space (measured).
			expect(Math.round(r.baselines[0])).toBe(3);
		});

	test('a 404 shows no red cover', async ({ page }) => {
		const response = await page.goto('/404', { waitUntil: 'networkidle' });
		expect(response?.status()).toBe(404);
		await expect(page.getByTestId('error-cover')).toHaveCount(0);
		await expect(page.locator('meta[name="theme-color"]')).toHaveCount(0);
	});
});

test.describe('Covers: the landing and the red cover', () => {
	// Screens the cover's text runs past: a 320px-wide phone, and a phone in landscape.
	const SHORT = ['iPhone SE', 'iPhone 15 Pro landscape'];
	for (const url of ['/', '/500'])
		for (const device of SHORT)
			test(`${url}: the cover is the whole page on ${device}`, async ({ page }) => {
				await page.setViewportSize(devices[device].viewport);
				await page.goto(url, { waitUntil: 'networkidle' });
				await waitForStyleSettle(page);
				const r = await page.evaluate(() => {
					const cover = document.querySelector('.docs-cover').getBoundingClientRect();
					const action = document.querySelector('.docs-cover-action').getBoundingClientRect();
					return {
						page: document.documentElement.scrollHeight,
						cover: cover.bottom + scrollY,
						action: action.bottom + scrollY
					};
				});
				// Within half a pixel: scrollHeight is whole pixels, the cover's edge is not.
				expect(r.cover, 'the cover reaches the end of the page').toBeCloseTo(r.page, 0);
				expect(r.action, 'the link is on the cover').toBeLessThanOrEqual(r.cover);
			});
});

test.describe('Missing page: the first page', () => {
	test('any missing URL answers 404 with the return form and one link home', async ({ page }) => {
		const response = await page.goto('/no/such/page', { waitUntil: 'networkidle' });
		expect(response?.status()).toBe(404);
		const lost = page.getByTestId('lost');
		await expect(lost).toBeVisible();
		await expect(lost.locator('h1')).toHaveText('Error 404');
		await expect(lost.locator('p')).toHaveText([
			'Page not found.',
			'If you find it, please return it to:',
			'ErgoUI',
			'As a reward: $'
		]);
		const links = lost.locator('a');
		await expect(links).toHaveCount(1);
		await expect(links).toHaveAttribute('href', '/');
		await expect(page).toHaveTitle('404 — ErgoUI');
	});

	test('the docs ruler is hidden, and the form is at most 24rem wide', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.laptop);
		await page.goto('/404', { waitUntil: 'networkidle' });
		const r = await page.evaluate(() => ({
			ruler: getComputedStyle(document.querySelector('.docs-paper'), '::before').display,
			width: document.querySelector('[data-testid="lost"]').getBoundingClientRect().width,
			rem: parseFloat(getComputedStyle(document.documentElement).fontSize)
		}));
		expect(r.ruler).toBe('none');
		expect(r.width).toBeLessThanOrEqual(24 * r.rem + 0.5);
	});

	for (const viewportName of ['mobile', 'laptop'])
		test(`every baseline and rule is on a line at ${viewportName}`, async ({ page }) => {
			await page.setViewportSize(VIEWPORTS[viewportName]);
			await page.goto('/404', { waitUntil: 'networkidle' });
			await waitForStyleSettle(page);
			const r = await baselinesInLines(page, '[data-testid="lost"] :is(h1, p)');
			expectWholeLines(r, `/404 at ${viewportName}`);
			const rules = await page.evaluate(() => {
				const form = document.querySelector('[data-testid="lost"]');
				const before = getComputedStyle(form, '::before');
				const line = 3 * parseFloat(getComputedStyle(document.documentElement).fontSize);
				return {
					line,
					size: before.backgroundSize,
					top: (form.getBoundingClientRect().top + scrollY + parseFloat(before.top)) / line
				};
			});
			// The rules repeat every line, from half a rule above a line.
			expect(rules.size).toBe(`100% ${rules.line}px`);
			expect(Math.abs(rules.top - Math.round(rules.top)) * rules.line).toBeLessThan(2);
		});
});

test.describe('Error pages: accessibility', () => {
	for (const url of ['/500', '/404'])
		for (const scheme of ['light', 'dark'])
			for (const viewportName of VIEWPORT_SETS.minimal)
				test(`${url} passes axe in ${scheme} at ${viewportName}`, async ({ page }) => {
					await page.emulateMedia({ colorScheme: scheme });
					await page.setViewportSize(VIEWPORTS[viewportName]);
					await page.goto(url, { waitUntil: 'networkidle' });
					await waitForStyleSettle(page);
					const results = await new AxeBuilder({ page })
						.withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
						.analyze();
					expect(
						results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)
					).toEqual([]);
				});
});
