/**
 * axe (WCAG 2.1 AA) over every route, at mobile and desktop, in both schemes,
 * and over the dialog open. It also fails on two kinds of text axe files as
 * incomplete and passes: text the colour of its background, and text over a
 * gradient.
 */

import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { DOCS_PAGES, VIEWPORTS, waitForStyleSettle } from './fixtures.js';

/*
 * Every route, from the filesystem (DOCS_PAGES), so a new page is audited the
 * moment it exists. Not a hand-kept list: one added to by hand stops being added to.
 */
const PAGES_TO_AUDIT = DOCS_PAGES;

/*
 * The eigengrau contrast matrix shows failing pairs on purpose. The tuning
 * bench's panel is dialkit's, which ErgoUI's claims do not cover: its version
 * label measured 2.04:1 (docs/decisions/2026-12-15-tuning-bench.md). Excluded by
 * region, not by page or by disabling a rule, so the rest of the page is audited.
 */
const REGION_EXCLUSIONS = {
	'/docs/extra/colors/eigengrau': ['[data-testid="contrast-matrix"]'],
	'/docs/extra/tuning-bench': ['.dialkit-root']
};

/*
 * At exactly 1:1 axe cannot tell invisible text from text hidden on purpose, so
 * it files the node as incomplete and passes. Nothing in the docs hides text
 * that way, so a 1:1 node is always a defect here.
 */
function equalColourText(results) {
	const contrast = results.incomplete.find((r) => r.id === 'color-contrast');
	return (contrast?.nodes ?? [])
		.filter((n) => n.any.some((c) => c.data?.messageKey === 'equalRatio'))
		.map((n) => `    ${n.html}`);
}

/*
 * axe cannot check contrast over a background image: it files the node as
 * incomplete and passes. The rhythm lines are one, so the audit takes them off
 * first; after that no route has any, so a node here is a new gradient behind text.
 */
function gradientHiddenText(results) {
	const contrast = results.incomplete.find((r) => r.id === 'color-contrast');
	return (contrast?.nodes ?? [])
		.filter((n) => n.any.some((c) => c.data?.messageKey === 'bgGradient'))
		.map((n) => `    ${n.html}`);
}

/*
 * The rhythm lines are drawn on body::before (src/routes/layout.css), so the
 * audit measures text against the surface under them; every text colour clears
 * 4.5:1 where a line crosses it too (computed, CLAUDE.md).
 */
function withoutRhythmLines(page) {
	return page.addStyleTag({ content: 'body::before { display: none !important; }' });
}

function build(page, url) {
	let builder = new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']);
	for (const selector of REGION_EXCLUSIONS[url] ?? []) builder = builder.exclude(selector);
	return builder;
}

test.describe('Accessibility Audits', () => {
	// Guards the discovery: a walk that finds nothing deletes every audit below and passes.
	test('route discovery finds the whole docs site', () => {
		expect(
			PAGES_TO_AUDIT.length,
			'far fewer routes than expected — did discovery break?'
		).toBeGreaterThanOrEqual(25);
		for (const expected of [
			'/',
			'/docs/core/text-scale',
			'/docs/core/text-box-trim-utils',
			'/docs/core/breakpoints'
		]) {
			expect(
				PAGES_TO_AUDIT.map((p) => p.url),
				`discovery missed ${expected}`
			).toContain(expected);
		}
	});

	// Both schemes: the site follows the OS, so passing in light proves nothing about dark.
	for (const scheme of ['light', 'dark']) {
		for (const viewport of ['mobile', 'desktop']) {
			for (const { name, url } of PAGES_TO_AUDIT) {
				test(`${name} page passes axe audit at ${viewport} (${scheme})`, async ({ page }) => {
					await page.emulateMedia({ colorScheme: scheme });
					await page.setViewportSize(VIEWPORTS[viewport]);
					await page.goto(url, { waitUntil: 'networkidle' });
					await withoutRhythmLines(page);
					await waitForStyleSettle(page);

					const results = await build(page, url).analyze();

					expect(
						results.violations,
						`${results.violations.length} accessibility violation(s) found on ${name} ` +
							`(${scheme}):\n` +
							results.violations
								.map(
									(v) =>
										`  [${v.impact}] ${v.id}: ${v.description}\n` +
										v.nodes.map((n) => `    ${n.html}`).join('\n')
								)
								.join('\n')
					).toEqual([]);

					expect(
						equalColourText(results),
						`text exactly the colour of its background on ${name} (${scheme}; axe files ` +
							'this as incomplete):'
					).toEqual([]);

					expect(
						gradientHiddenText(results),
						`text axe could not check on ${name} (${scheme}): a gradient behind it`
					).toEqual([]);
				});
			}
		}
	}
});
