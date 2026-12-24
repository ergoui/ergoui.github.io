/**
 * The docs written in markdown (+page.svx) are a test bench for the element
 * defaults: markdown gives bare elements, so a page cannot style its way past a
 * default it disagrees with; the default is fixed instead. This holds them to
 * it. A class on one is ErgoUI's own (ergo-*), and a style attribute is none,
 * unless it is a specimen's, named below with its reason, as the type-scale
 * ledger names its exemptions.
 */

import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { expect, test } from '@playwright/test';

const ROUTES = new URL('../src/routes', import.meta.url).pathname;
const CORE = 'docs/(contained)/core';

/** Utility classes and style attributes a specimen needs, by page, with the reason. */
const EXEMPT = [
	{
		page: 'docs/(contained)/more/grouping/+page.svx',
		classes: ['h-48', 'h-24', 'w-full', 'w-64', 'max-w-full', 'bg-current/10'],
		reason: 'The placeholder images the figures hold, whole lines tall.'
	},
	{
		page: 'docs/(contained)/more/document/+page.svx',
		classes: ['max-w-60'],
		reason: 'The narrow column whose words wrap, the specimen.'
	},
	{
		page: 'docs/(contained)/more/embedded/+page.svx',
		classes: ['h-36', 'h-48', 'inline'],
		reason:
			'Boxes of whole lines around pictures whose height follows from their width, and the utility that puts one in a sentence.'
	},
	{
		page: `${CORE}/text-box-trim-utils/+page.svx`,
		classes: ['bg-current/10', 'bg-clip-content'],
		reason:
			'Tints a paragraph, or its content box alone, so the box the trim sets, the specimen, can be seen.'
	},
	{
		page: `${CORE}/spacing-scale/+page.svx`,
		classes: ['inline-block', 'h-3', 'bg-current/40'],
		styles: ['width: var({name(step)})'],
		reason: 'A bar the length of each spacing token, drawn by the token itself.'
	},
	{
		page: `${CORE}/text-scale/+page.svx`,
		classes: ['leading-24', 'leading-18'],
		reason: 'The leading utilities the specimens are of, named in their text.'
	},
	{
		page: `${CORE}/breakpoints/+page.svx`,
		classes: [
			'font-bold',
			'tablet:font-normal',
			'tablet:font-bold',
			'laptop:font-normal',
			'laptop:font-bold',
			'desktop:font-normal',
			'desktop:font-bold',
			'desktop-4k:font-normal',
			'desktop-4k:font-bold'
		],
		reason: "Bolds the current tier's row by the tier variants, the page's subject."
	},
	{
		page: `${CORE}/responsive-rem/+page.svx`,
		classes: ['w-40', 'w-80', 'w-(--ergo-line-width)', 'max-w-full'],
		reason: "Cards a length in rem wide, the page's subject, capped at a narrow screen."
	},
	{
		page: `${CORE}/orientation-ext/+page.svx`,
		classes: [
			'portrait-primary:font-bold',
			'portrait-secondary:font-bold',
			'landscape-primary:font-bold',
			'landscape-secondary:font-bold',
			'portrait-primary:pb-32',
			'portrait-secondary:pt-32',
			'landscape-primary:pr-32',
			'landscape-secondary:pl-32'
		],
		reason: "The orientation variants, the page's subject, on a row and a card."
	}
];

/** Every +page.svx under src/routes, relative to it. */
function markdownPages(dir) {
	const out = [];
	for (const entry of readdirSync(dir)) {
		const full = join(dir, entry);
		if (statSync(full).isDirectory()) out.push(...markdownPages(full));
		else if (entry === '+page.svx') out.push(relative(ROUTES, full));
	}
	return out;
}

/** The static classes and the style attributes of a page's markup. */
function attributesOf(source) {
	const markup = source.replace(/<script[\s\S]*?<\/script>/g, '').replace(/```[\s\S]*?```/g, '');
	const classes = [...markup.matchAll(/\bclass="([^"]*)"/g)].flatMap((m) =>
		m[1]
			.replace(/\{[^}]*\}/g, ' ')
			.split(/\s+/)
			.filter(Boolean)
	);
	const styles = [...markup.matchAll(/\bstyle="([^"]*)"/g)].map((m) => m[1]);
	return { classes, styles };
}

test.describe('Docs in markdown', () => {
	const pages = markdownPages(ROUTES);

	test('every class is ErgoUI’s own, and no style attribute is set, but a specimen’s', () => {
		expect(pages.length, 'the walk found the markdown pages').toBeGreaterThanOrEqual(6);
		const wrong = [];
		for (const page of pages) {
			const { classes, styles } = attributesOf(readFileSync(join(ROUTES, page), 'utf8'));
			const exempt = EXEMPT.filter((e) => e.page === page);
			for (const name of classes)
				if (!name.startsWith('ergo-') && !exempt.some((e) => e.classes?.includes(name)))
					wrong.push(`${page}: class ${name}`);
			for (const style of styles)
				if (!exempt.some((e) => e.styles?.includes(style))) wrong.push(`${page}: style="${style}"`);
		}
		expect(wrong, 'style the element default instead, or name a specimen above').toEqual([]);
	});

	test('every exemption is still used', () => {
		const stale = [];
		for (const { page, classes = [], styles = [] } of EXEMPT) {
			const used = pages.includes(page)
				? attributesOf(readFileSync(join(ROUTES, page), 'utf8'))
				: { classes: [], styles: [] };
			for (const name of classes) if (!used.classes.includes(name)) stale.push(`${page}: ${name}`);
			for (const style of styles) if (!used.styles.includes(style)) stale.push(`${page}: ${style}`);
		}
		expect(stale).toEqual([]);
	});
});
