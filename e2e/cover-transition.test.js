/**
 * The cover's move between the landing and the docs (src/routes/transition-rules.js,
 * and data-cover in src/routes/layout.css). How it looks is checked by eye; this
 * holds what has to be true while it runs and once it has.
 */

import { expect, test } from '@playwright/test';

const LEAVING = '.glowing-ice-page--leaving';

test.describe('Cover transition', () => {
	test.beforeEach(async ({ page }) => {
		// Short, so the landing scrolls too.
		await page.setViewportSize({ width: 390, height: 500 });
		await page.emulateMedia({ reducedMotion: 'no-preference' });
		await page.goto('/', { waitUntil: 'networkidle' });
	});

	/** Follows the link where it stands: Playwright's own click scrolls it into view. */
	const openCover = (page) =>
		page.evaluate(() => document.querySelector('a.docs-cover-action').click());
	const scrollTo = (page, top) =>
		page.evaluate((y) => {
			window.scrollTo({ top: y, behavior: 'instant' });
			return window.scrollY;
		}, top);

	/** Waits for a move and stops it at its first frame. */
	const stopAtStart = (page, move) =>
		page.waitForFunction((name) => {
			if (!document.querySelector(`.glowing-ice-page[data-cover='${name}']`)) return false;
			const moving = document.getAnimations().filter((a) => a.animationName?.startsWith('docs-'));
			if (moving.length < 4) return false;
			for (const animation of moving) {
				animation.pause();
				animation.currentTime = 0;
			}
			return true;
		}, move);
	const goOn = (page) =>
		page.evaluate(() => document.getAnimations().forEach((animation) => animation.play()));
	const atRest = (page) =>
		page.waitForFunction(
			() =>
				document.querySelectorAll('.glowing-ice-page').length === 1 &&
				!document.querySelector('[data-cover]')
		);

	const during = (page, inLeaving) =>
		page.evaluate(
			([leaving, part]) => {
				const old = document.querySelector(leaving);
				const shown = document.querySelector(`.glowing-ice-page:not(${leaving})`);
				return {
					leavingTop: old.querySelector(part).getBoundingClientRect().top,
					leavingOver:
						Number(getComputedStyle(old).zIndex) >
						Number(getComputedStyle(shown.firstElementChild).zIndex),
					shownHeight: shown.offsetHeight,
					documentHeight: document.documentElement.scrollHeight,
					documentWidth: document.documentElement.scrollWidth
				};
			},
			[LEAVING, inLeaving]
		);

	test('each page leaves from where it was, in a document the size of the next', async ({
		page
	}) => {
		const landing = await scrollTo(page, 40);
		expect(landing).toBeGreaterThan(0);
		await openCover(page);
		await stopAtStart(page, 'open');
		const opening = await during(page, '.docs-cover');
		expect(opening.leavingTop).toBeCloseTo(-landing, 0);
		expect(opening.leavingOver, 'the cover opens over the docs').toBe(true);
		expect(opening.documentHeight).toBe(opening.shownHeight);
		expect(opening.documentWidth).toBe(390);
		await goOn(page);
		await atRest(page);

		const docs = await scrollTo(page, 600);
		expect(docs).toBe(600);
		await page.goBack();
		await stopAtStart(page, 'close');
		const closing = await during(page, '.docs-shell');
		expect(closing.leavingTop).toBeCloseTo(-docs, 0);
		expect(closing.leavingOver, 'the cover closes over the docs').toBe(false);
		expect(closing.documentHeight).toBe(closing.shownHeight);
		expect(closing.documentWidth).toBe(390);
		await goOn(page);
		await atRest(page);
		await expect(
			page.locator('.glowing-ice'),
			'at rest, a page wider than the screen scrolls sideways'
		).toHaveCSS('overflow', 'visible');
	});

	test('a closing cover outlasts the opening it interrupts', async ({ page }) => {
		await openCover(page);
		// Late enough in the opening's 900ms that the closing's 600ms end after it.
		await page.waitForFunction(() =>
			document
				.getAnimations()
				.some((a) => a.animationName === 'docs-cover-open' && a.currentTime > 450)
		);
		const closingWhenOpeningEnds = await page.evaluate(
			() =>
				new Promise((resolve) => {
					const closing = () => document.querySelector(".glowing-ice-stage[data-cover='close']");
					let begun = false;
					const look = () => {
						begun ||= Boolean(closing());
						if (begun && !document.querySelector(".glowing-ice-page[data-cover='open']"))
							resolve(Boolean(closing()));
						else requestAnimationFrame(look);
					};
					history.back();
					look();
				})
		);
		expect(closingWhenOpeningEnds).toBe(true);
		await atRest(page);
		await expect(page.locator('h1')).toHaveText('ErgoUI');
	});

	test('pages swap at once under reduced motion', async ({ page }) => {
		await page.emulateMedia({ reducedMotion: 'reduce' });
		await page.evaluate(() => {
			window.moves = 0;
			new MutationObserver(() => window.moves++).observe(document.body, {
				subtree: true,
				attributeFilter: ['data-cover']
			});
		});
		await openCover(page);
		await page.waitForURL('**/docs');
		await atRest(page);
		expect(await page.evaluate(() => window.moves)).toBe(0);
	});
});
