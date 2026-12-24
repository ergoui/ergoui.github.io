/**
 * Every baseline on the /docs index sits on a ruler line, the 3rem body
 * leading drawn on the ground.
 * Baselines are found, not computed: a zero-size inline-block at each end of a
 * block sits on its first and last.
 *
 * All the probes go in, then the page is laid out again, then they are read:
 * Chromium relays out a trimmed multi-line block wrongly after an edit inside
 * it, keeping the space below its last baseline until a full layout (measured;
 * a resize does not do it). Read one by one, a probe measures that fault.
 *
 * Tolerances, measured: Chromium is exact above the phone tier and within
 * 0.125px on it, so 0.25px. WebKit lays out in 1/64px units and each trimmed
 * block comes out up to 1/64px short, so it is allowed 1/64px per trimmed block
 * above the baseline, plus 0.05px.
 */

import { expect, test } from '@playwright/test';
import { VIEWPORTS, VIEWPORT_SETS } from './fixtures.js';

// text: the blocks whose baselines are held; trimmed: the boxes text-box
// trims; atLeast: fewer baselines than that means a selector stopped matching,
// and a selector that matches nothing passes.
const PAGES = [
	{
		url: '/docs',
		text: '.docs-map :is(.docs-map-title, .docs-map-blurb, .docs-map-label, .docs-map-desc)',
		trimmed: '.docs-map :is(.docs-map-title, .docs-map-blurb, .docs-map-label, .docs-map-desc)',
		atLeast: 100
	},
	{
		url: '/docs/core/text-box-trim-utils',
		// The two untrimmed specimens are off the lines on purpose.
		text: 'main :is(h1, h2, p:not(.ergo-trim-off), dt, dd, .ergo-trim-box)',
		trimmed: 'main :is(h1, h2, p:not(.ergo-trim-off), dt, dd, .ergo-trim-box)',
		atLeast: 30
	},
	{
		url: '/docs/thesis',
		text: 'main :is(h1, h2, p, li:not(nav li))',
		trimmed: 'main :is(h1, h2, p, li:not(nav li))',
		atLeast: 12
	},
	{
		url: '/docs/more/headings',
		text: 'main :is(h1, h2, h3, h4, h5, h6, p)',
		trimmed: 'main :is(h1, h2, h3, h4, h5, h6, p)',
		atLeast: 25
	},
	{
		url: '/docs/more/grouping',
		// An item holding a list is untrimmed: its text cannot end its box.
		text: 'main :is(h1, h2, p, dt, dd, figcaption, li:not(:has(ul, ol), nav li))',
		trimmed: 'main :is(h1, h2, p, dt, dd, figcaption, li:not(:has(ul, ol), nav li))',
		atLeast: 70
	},
	...[
		['text-level', 50],
		['document', 16],
		['edits', 20],
		['interactive', 12],
		// The object's fallback is not drawn.
		['embedded', 36]
	].map(([page, atLeast]) => ({
		url: `/docs/more/${page}`,
		text: 'main :is(h1, h2, p:not(object p, dialog p, details:not([open]) p), summary)',
		trimmed: 'main :is(h1, h2, p:not(object p, dialog p, details:not([open]) p), summary)',
		atLeast
	}))
];

for (const { url, text, trimmed, atLeast } of PAGES)
	test.describe(`Text on the grid (${url})`, () => {
		for (const viewportName of VIEWPORT_SETS.standard) {
			test(`every baseline is on a ruler line at ${viewportName}`, async ({
				page,
				browserName
			}) => {
				await page.setViewportSize(VIEWPORTS[viewportName]);
				await page.goto(url, { waitUntil: 'networkidle' });
				await page.evaluate(() => document.fonts.ready);

				const { line, baselines } = await page.evaluate(
					({ text, trimmed }) => {
						const probe = () => {
							const i = document.createElement('i');
							i.style.cssText = 'display: inline-block; width: 0; height: 0';
							return i;
						};
						// The ruler's pitch is --ergo-space-12, read from a probe.
						const ruler = document.createElement('div');
						ruler.style.height = 'var(--ergo-space-12)';
						document.body.append(ruler);
						const line = ruler.getBoundingClientRect().height;
						ruler.remove();
						// The ruler is painted from <body>'s top edge.
						const origin = document.body.getBoundingClientRect().top + scrollY;

						const tops = [...document.querySelectorAll(trimmed)].map(
							(el) => el.getBoundingClientRect().top + scrollY - origin
						);
						const probed = [...document.querySelectorAll(text)].map((el) => {
							const where = el.textContent.trim().slice(0, 32);
							const first = probe();
							const last = probe();
							el.prepend(first);
							el.append(last);
							return [
								[`"${where}" (first line)`, first],
								[`"${where}" (last line)`, last]
							];
						});
						document.body.style.display = 'none';
						document.body.offsetHeight;
						document.body.style.display = '';

						const baselines = probed.flat().map(([where, p]) => {
							const y = p.getBoundingClientRect().bottom + scrollY - origin;
							return {
								where,
								y,
								off: y - Math.round(y / line) * line,
								above: tops.filter((top) => top < y).length
							};
						});
						return { line, baselines };
					},
					{ text, trimmed }
				);

				expect(baselines.length, `far fewer baselines than ${url} holds`).toBeGreaterThanOrEqual(
					atLeast
				);

				const allowed = (b) => (browserName === 'webkit' ? b.above / 64 + 0.05 : 0.25);
				const misses = baselines
					.filter((b) => Math.abs(b.off) > allowed(b))
					.map((b) => `${b.where} at ${b.y.toFixed(2)}px, ${b.off.toFixed(3)}px off its line`);
				expect(misses, `baselines off the ${line}px ruler`).toEqual([]);
			});
		}
	});

/*
 * The ruler, measured in pixels: its lines are fainter than Playwright's
 * per-pixel snapshot threshold, so no snapshot sees them (CLAUDE.md, Snapshot
 * Tolerance). A solid line on every body line but the first, nothing on the
 * mid-lines, and nothing outside the centred line width.
 */
test.describe('The ruler', () => {
	// Not the phone: its 0.1rem line is 1.4px, which a 1x pixel read cannot sample.
	for (const viewportName of ['tablet', 'desktop']) {
		test(`solid lines from the second, no mid-lines, none outside the column, at ${viewportName}`, async ({
			page
		}) => {
			await page.setViewportSize(VIEWPORTS[viewportName]);
			await page.goto('/docs', { waitUntil: 'networkidle' });
			const geo = await page.evaluate(() => {
				const probe = document.createElement('div');
				probe.style.width = 'var(--ergo-line-width)';
				document.body.append(probe);
				const lineWidth = probe.getBoundingClientRect().width;
				probe.remove();
				const body = document.body.getBoundingClientRect();
				const column = Math.min(body.width, lineWidth);
				return {
					rem: parseFloat(getComputedStyle(document.documentElement).fontSize),
					left: body.left + (body.width - column) / 2,
					right: body.left + (body.width + column) / 2
				};
			});
			// Only the ground: every child of the paper hidden, its box kept.
			await page.addStyleTag({ content: '.docs-paper > * { visibility: hidden !important; }' });
			const line = geo.rem * 3;
			// One image pixel per CSS pixel: the WebKit project is Desktop Safari, a
			// 2x device, whose device pixels would double every position.
			const png = await page.screenshot({
				clip: { x: 0, y: 0, width: VIEWPORTS[viewportName].width, height: line * 3 + 2 },
				scale: 'css'
			});
			const { PNG } = await import('pngjs');
			const image = PNG.sync.read(png);
			const lum = (x, y) => {
				const i = (y * image.width + x) * 4;
				return image.data[i] + image.data[i + 1] + image.data[i + 2];
			};
			const left = Math.ceil(geo.left);
			const right = Math.floor(geo.right);
			const ground = lum(left, Math.round(geo.rem / 8));
			const marked = (x, y) => Math.abs(lum(x, y) - ground) > 4;
			// The share of the column a pixel row marks, at its best within a pixel.
			const share = (y) =>
				Math.max(
					...[-1, 0, 1].map((d) => {
						const row = Math.round(y) + d;
						if (row < 0) return 0;
						let n = 0;
						for (let x = left; x <= right; x++) if (marked(x, row)) n++;
						return n / (right - left + 1);
					})
				);

			// Measured: the line rows mark 1.00 of the column.
			expect(share(0), 'no line at the top of the page').toBeLessThan(0.05);
			for (const k of [1, 2, 3]) {
				expect(share(k * line), `the line ${k} leadings down is solid`).toBeGreaterThan(0.95);
				expect(
					share((k - 0.5) * line),
					`nothing on the mid-line ${k - 0.5} leadings down`
				).toBeLessThan(0.05);
			}
			if (geo.left > 12) {
				expect(
					marked(Math.round(geo.left) - 6, Math.round(line)),
					'a line outside the column'
				).toBe(false);
			}
		});
	}
});
