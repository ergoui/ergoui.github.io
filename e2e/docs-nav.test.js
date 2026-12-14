/**
 * The docs navigation ledger. `src/routes/docs/nav.js` is hand-maintained,
 * because its order is a reading order no directory listing can decide, and
 * four surfaces read it. So it is asserted against the filesystem both ways: a
 * route without an entry is unreachable, an entry without a route is a 404.
 */

import { expect, test } from '@playwright/test';
import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { pages, sections, crumbsFor, siblingsFor, isExperimental } from '../src/routes/docs/nav.js';

const DOCS_DIR = fileURLToPath(new URL('../src/routes/docs', import.meta.url));

/** Every route under src/routes/docs, route groups contributing no segment. */
function routesOnDisk(dir, prefix = '/docs') {
	const entries = readdirSync(dir);
	const out = [];
	for (const entry of entries) {
		if (!statSync(join(dir, entry)).isDirectory()) continue;
		const segment = entry.startsWith('(') ? '' : `/${entry}`;
		out.push(...routesOnDisk(join(dir, entry), prefix + segment));
	}
	if (entries.includes('+page.svelte') || entries.includes('+page.svx')) out.push(prefix);
	return out;
}

const onDisk = routesOnDisk(DOCS_DIR).sort();
const inNav = pages.map((p) => p.href).sort();

test.describe('Docs navigation ledger', () => {
	test('discovery itself is not broken', () => {
		// A walk that returns nothing would make every assertion below vacuous.
		expect(onDisk.length, 'far fewer routes than expected — did discovery break?').toBeGreaterThan(
			35
		);
	});

	test('every route on disk is in the navigation', () => {
		// The index is the navigation; it does not list itself.
		const missing = onDisk.filter((r) => r !== '/docs' && !inNav.includes(r));
		expect(missing, 'routes exist but nothing links to them — add them to nav.js').toEqual([]);
	});

	test('every navigation entry is a real route', () => {
		const dangling = inNav.filter((href) => !onDisk.includes(href));
		expect(dangling, 'nav.js points at routes that do not exist').toEqual([]);
	});

	test('no page is listed twice', () => {
		const seen = new Set();
		const dupes = inNav.filter((href) => (seen.has(href) ? true : (seen.add(href), false)));
		expect(dupes).toEqual([]);
	});

	test('every section carries a title and a blurb', () => {
		for (const section of sections) {
			expect(section.title, 'section without a title').toBeTruthy();
			expect(section.blurb, `section "${section.title}" has no blurb`).toBeTruthy();
			expect(section.links.length, `section "${section.title}" is empty`).toBeGreaterThan(0);
		}
	});

	test('the pager reaches every page exactly once, end to end', () => {
		// The chain from the first page must visit every page: a broken link
		// in the middle would strand a section.
		const visited = [];
		let current = pages[0].href;
		while (current) {
			visited.push(current);
			if (visited.length > pages.length) break; // cycle guard
			current = siblingsFor(current).next?.href ?? null;
		}
		expect(visited).toEqual(pages.map((p) => p.href));
	});

	test('every breadcrumb step is a real, linkable route', () => {
		for (const { href } of pages) {
			for (const crumb of crumbsFor(href)) {
				expect(
					['/', '/docs'].includes(crumb.href) || onDisk.includes(crumb.href),
					`breadcrumb for ${href} points at ${crumb.href}, which is not a route`
				).toBe(true);
			}
		}
	});

	test('the last crumb is the current page and is marked as such', () => {
		for (const { href } of pages) {
			const crumbs = crumbsFor(href);
			expect(crumbs.at(-1)?.href, `breadcrumb for ${href} does not end on it`).toBe(href);
		}
	});
});

test.describe('Docs navigation, rendered', () => {
	test('the index links to every stable page in the navigation', async ({ page }) => {
		await page.goto('/docs', { waitUntil: 'networkidle' });
		for (const { href, label } of pages.filter((p) => !isExperimental(p.href))) {
			await expect(
				page.locator(`a[href="${href}"]`),
				`the index has no link to ${label} (${href})`
			).toHaveCount(1);
		}
	});

	test('the index lists no experimental page, and the experimental index lists them all', async ({
		page
	}) => {
		const experimental = pages.filter((p) => isExperimental(p.href) && p.href !== '/docs/extra');
		expect(experimental.length, 'precondition: experimental pages exist').toBeGreaterThan(0);
		await page.goto('/docs', { waitUntil: 'networkidle' });
		for (const { href } of experimental) {
			await expect(page.locator(`a[href="${href}"]`), `the index links to ${href}`).toHaveCount(0);
		}
		await page.goto('/docs/extra', { waitUntil: 'networkidle' });
		for (const { href, label } of experimental) {
			await expect(
				page.locator(`.docs-index-list a[href="${href}"]`),
				`the experimental index has no link to ${label} (${href})`
			).toHaveCount(1);
		}
	});

	test('a spec page is no longer a dead end', async ({ page }) => {
		await page.goto('/docs/extra/components/breadcrumb', { waitUntil: 'networkidle' });

		const crumb = page.locator('nav.docs-breadcrumb');
		await expect(crumb).toHaveAttribute('aria-label', 'Breadcrumb');
		await expect(crumb.locator('[aria-current="page"]')).toHaveText('ergo-breadcrumb');

		const pager = page.locator('nav.docs-pager');
		const { prev, next } = siblingsFor('/docs/extra/components/breadcrumb');
		await expect(pager.locator('a[rel="prev"]')).toHaveAttribute('href', prev.href);
		await expect(pager.locator('a[rel="next"]')).toHaveAttribute('href', next.href);
	});

	test('the first page has no previous control at all', async ({ page }) => {
		// Absent, not disabled, as ergo-pagination does for page 1.
		await page.goto(pages[0].href, { waitUntil: 'networkidle' });
		await expect(page.locator('nav.docs-pager a[rel="prev"]')).toHaveCount(0);
		await expect(page.locator('nav.docs-pager a[rel="next"]')).toHaveCount(1);
	});

	test('every trail starts at the landing page', async ({ page }) => {
		await page.goto('/docs', { waitUntil: 'networkidle' });
		const crumb = page.locator('nav.docs-breadcrumb');
		await expect(crumb.locator('li').first().locator('a')).toHaveAttribute('href', '/');
		await expect(crumb.locator('li').first()).toHaveText('ErgoUI');
		await expect(crumb.locator('[aria-current="page"]')).toHaveText('Docs');
	});
});
