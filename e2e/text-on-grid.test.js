/**
 * Every baseline on the /docs index sits on a ruler line, the 3rem body
 * leading drawn on the ground (.docs-on-grid in src/routes/layout.css).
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
// and a selector that matches nothing passes; pitch: the grid in body lines,
// half on a spec page, where text below a heading's half-line margin sits on
// the mid-lines.
const PAGES = [
	{
		url: '/docs',
		text: '.docs-on-grid :is(.docs-page-title, .docs-lede, .docs-map-title, .docs-map-blurb, .docs-map-label, .docs-map-desc)',
		trimmed:
			'.docs-on-grid :is(.docs-page-title, .docs-lede, .docs-map-title, .docs-map-blurb, .docs-map-link)',
		atLeast: 100
	},
	{
		url: '/docs/core/text-box-trim-utils',
		pitch: 0.5,
		// The two untrimmed specimens are off the lines on purpose.
		text: 'main :is(h1, h2, p:not(.ergo-trim-off), dt, dd, .ergo-trim-box)',
		trimmed: 'main :is(h1, h2, p:not(.ergo-trim-off), dt, dd, .ergo-trim-box)',
		atLeast: 30
	}
];

for (const { url, text, trimmed, atLeast, pitch = 1 } of PAGES)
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
					({ text, trimmed, pitch }) => {
						const probe = () => {
							const i = document.createElement('i');
							i.style.cssText = 'display: inline-block; width: 0; height: 0';
							return i;
						};
						// The ruler's pitch is --ergo-space-12, read from a probe.
						const ruler = document.createElement('div');
						ruler.style.height = 'var(--ergo-space-12)';
						document.body.append(ruler);
						const line = ruler.getBoundingClientRect().height * pitch;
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
					{ text, trimmed, pitch }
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
 * Tolerance). A solid line on every body line but the first, a dotted one on
 * every mid-line, and nothing outside the centred line width.
 */
test.describe('The ruler', () => {
	// Not the phone: its 0.1rem line is 1.4px, which a 1x pixel read cannot sample.
	for (const viewportName of ['tablet', 'desktop']) {
		test(`solid lines from the second, dotted mid-lines, none outside the column, at ${viewportName}`, async ({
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
			// Only the ground: every child of <body> hidden, its box kept.
			await page.addStyleTag({ content: 'body > * { visibility: hidden !important; }' });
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
			// Clear of the rounded corners.
			const left = Math.ceil(geo.left) + 30;
			const right = Math.floor(geo.right) - 30;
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

			// Measured: the line rows mark 1.00 of the column, the dots 0.40-0.50.
			expect(share(0), 'no line at the top of the page').toBeLessThan(0.05);
			for (const k of [1, 2, 3]) {
				expect(share(k * line), `the line ${k} leadings down is solid`).toBeGreaterThan(0.95);
				const dots = share((k - 0.5) * line);
				expect(dots, `the mid-line ${k - 0.5} leadings down is dotted`).toBeGreaterThan(0.25);
				expect(dots, `the mid-line ${k - 0.5} leadings down is dotted`).toBeLessThan(0.75);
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
