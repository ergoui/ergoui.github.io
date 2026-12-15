/**
 * The docs site's navigation, read by the index map, the breadcrumb, the
 * pager and the section indexes. Docs site only, not part of the library.
 *
 * Hand-maintained, not scanned from the filesystem: the order is a reading
 * order, which no directory listing can give. `e2e/docs-nav.test.js` asserts
 * the list and the filesystem agree in both directions. A page's URL is its
 * source path under src/lib/styles: /docs/core/text-scale, /docs/more/tabular.
 */

export const sections = [
	{
		title: 'Getting started',
		blurb: 'Install the package, import it, and what changes.',
		links: [
			{
				href: '/docs/getting-started',
				label: 'Getting started',
				desc: 'install, import, take only part, and the JS utilities'
			}
		]
	},
	{
		title: 'How it works',
		blurb: 'Why one rem is an angle, and what it is the angle of.',
		links: [
			{
				href: '/docs/x-height',
				label: 'x-height',
				desc: 'the letter x beside a line of the same visual angle, measured live'
			}
		]
	},
	{
		title: 'Core',
		blurb: 'The apparatus the thesis rests on: six parts, each importable alone.',
		links: [
			{
				href: '/docs/core/breakpoints',
				label: 'Breakpoints',
				desc: 'mobile, tablet, laptop, desktop, desktop-4k tiers'
			},
			{
				href: '/docs/core/responsive-rem',
				label: 'Responsive rem',
				desc: 'rem as a stand-in for visual angle across devices'
			},
			{
				href: '/docs/core/spacing-scale',
				label: 'Spacing scale',
				desc: '1u, the step, and --ergo-space-*'
			},
			{
				href: '/docs/core/text-scale',
				label: 'Text scale',
				desc: 'ergo-text-*, its leading, and every face drawn on it'
			},
			{
				href: '/docs/core/text-box-trim-utils',
				label: 'text-box-trim utilities',
				desc: 'baselines on the lines, and the utilities that set them'
			},
			{
				href: '/docs/core/orientation-ext',
				label: 'Orientation',
				desc: 'portrait and landscape, and which way round'
			}
		]
	},
	{
		title: 'More',
		blurb: 'The defaults built on core: what plain HTML looks like before you write a class.',
		links: [
			{
				href: '/docs/more/base',
				label: 'Base',
				desc: 'touch targets, line width, the shared utilities'
			},
			{
				href: '/docs/more/focus',
				label: 'Focus',
				desc: 'the ring, and the fallback every element gets'
			},
			{
				href: '/docs/more/elements',
				label: 'Elements',
				desc: 'every element default on one page'
			},
			{
				href: '/docs/more/document',
				label: 'Document',
				desc: 'body, address',
				indent: true
			},
			{
				href: '/docs/more/headings',
				label: 'Headings',
				desc: 'h1–h6',
				indent: true
			},
			{
				href: '/docs/more/grouping',
				label: 'Grouping',
				desc: 'p, lists, dl, blockquote, figure, pre, hr',
				indent: true
			},
			{
				href: '/docs/more/text-level',
				label: 'Text-level',
				desc: 'a, strong, em, small, mark, abbr, sub, sup, code, kbd, samp',
				indent: true
			},
			{
				href: '/docs/more/edits',
				label: 'Edits',
				desc: 'ins and del, beside s and u',
				indent: true
			},
			{
				href: '/docs/more/embedded',
				label: 'Embedded',
				desc: 'img, svg, canvas, iframe, audio, video, object',
				indent: true
			},
			{
				href: '/docs/more/tabular',
				label: 'Tabular',
				desc: 'table and its parts',
				indent: true
			},
			{
				href: '/docs/more/interactive',
				label: 'Interactive',
				desc: 'details, dialog',
				indent: true
			},
			{
				href: '/docs/more/forms',
				label: 'Forms',
				desc: 'every form default on one page'
			},
			{
				href: '/docs/more/forms/input-text',
				label: 'Text inputs',
				desc: 'text, email, password, number, etc.',
				indent: true
			},
			{
				href: '/docs/more/forms/select',
				label: 'Select',
				desc: 'single and multiple select',
				indent: true
			},
			{
				href: '/docs/more/forms/input-checkbox-radio',
				label: 'Checkbox and radio',
				desc: 'native checkbox and radio inputs',
				indent: true
			},
			{
				href: '/docs/more/forms/button',
				label: 'Buttons',
				desc: 'button, submit, reset types',
				indent: true
			},
			{
				href: '/docs/more/forms/misc',
				label: 'Misc',
				desc: 'color, range, file, progress, meter',
				indent: true
			},
			{
				href: '/docs/more/forms/states',
				label: 'States',
				desc: 'disabled, readonly, focus states',
				indent: true
			}
		]
	},
	{
		title: 'JS utilities',
		blurb: 'The three things that genuinely cannot be done in CSS.',
		links: [
			{
				href: '/docs/utils/focus',
				label: 'Focus',
				desc: 'trapFocus, getFocusableElements, focusNext/Previous'
			},
			{
				href: '/docs/utils/accessibility',
				label: 'Accessibility',
				desc: 'announce, isFocusable, ergo-sr-only'
			}
		]
	},
	{
		title: 'Extra',
		blurb:
			'Colour, a theme, layouts and components: built and shipped, not yet held to their claims.',
		experimental: true,
		links: [
			{
				href: '/docs/extra',
				label: 'Extra',
				desc: 'everything not yet held to its claims'
			},
			{
				href: '/docs/extra/colors/semantic',
				label: 'Semantic',
				desc: 'surface, text and border tokens in light, dark and system',
				indent: true
			},
			{
				href: '/docs/extra/colors/eigengrau',
				label: 'Eigengrau',
				desc: 'eigengrau-* neutral palette',
				indent: true
			},
			{
				href: '/docs/extra/colors/hues',
				label: 'Hues',
				desc: 'twelve one-hue families on the 15° grid, and the roles drawn from them',
				indent: true
			},
			{
				href: '/docs/extra/colors/viridis',
				label: 'Viridis',
				desc: 'viridis-* ramp for data visualisation, and only that',
				indent: true
			},
			{
				href: '/docs/extra/themes/moleskine',
				label: 'Moleskine',
				desc: 'a light-only theme: ivory paper, black ink, grey ruling',
				indent: true
			},
			{
				href: '/docs/extra/components',
				label: 'Components',
				desc: 'all components on one page',
				indent: true
			},
			{
				href: '/docs/extra/components/badge',
				label: 'ergo-badge',
				desc: 'a word or a count inside a line, sized by it and leaving its height alone',
				code: true,
				indent: true
			},
			{
				href: '/docs/extra/components/breadcrumb',
				label: 'ergo-breadcrumb',
				desc: 'hierarchy trail with CSS-drawn separators',
				code: true,
				indent: true
			},
			{
				href: '/docs/extra/components/card',
				label: 'ergo-card',
				desc: 'a raised surface with an edge, in regions; the whole card can be one link',
				code: true,
				indent: true
			},
			{
				href: '/docs/extra/components/dialog',
				label: 'ergo-dialog',
				desc: 'modal dialog on native <dialog> with structured regions',
				code: true,
				indent: true
			},
			{
				href: '/docs/extra/components/divider',
				label: 'ergo-divider',
				desc: 'a label between two rules; the unlabelled breaks are plain hr',
				code: true,
				indent: true
			},
			{
				href: '/docs/extra/components/drawer',
				label: 'ergo-drawer',
				desc: 'a dialog against an edge of the screen, in either writing direction',
				code: true,
				indent: true
			},
			{
				href: '/docs/extra/components/dropdown',
				label: 'ergo-dropdown',
				desc: 'a popover list against its button; a menu only when the script makes it one',
				code: true,
				indent: true
			},
			{
				href: '/docs/extra/components/nav-list',
				label: 'ergo-nav-list',
				desc: 'vertical navigation with nesting and an active state',
				code: true,
				indent: true
			},
			{
				href: '/docs/extra/components/pagination',
				label: 'ergo-pagination',
				desc: 'page navigation with touch-sized targets',
				code: true,
				indent: true
			},
			{
				href: '/docs/extra/components/tabs',
				label: 'ergo-tabs',
				desc: 'APG tabs, progressively enhanced from links + sections',
				code: true,
				indent: true
			},
			{
				href: '/docs/extra/components/tooltip',
				label: 'ergo-tooltip',
				desc: 'a hint on hover and focus that can be hovered, and dismissed with Esc',
				code: true,
				indent: true
			},
			{
				href: '/docs/extra/layouts',
				label: 'Layouts',
				desc: 'the layout primitives, none with a media query',
				indent: true
			},
			{
				href: '/docs/extra/layouts/center',
				label: 'ergo-lt-center',
				desc: 'horizontal centering with max-width',
				code: true,
				indent: true
			},
			{
				href: '/docs/extra/layouts/cluster',
				label: 'ergo-lt-cluster',
				desc: 'horizontal wrapping group',
				code: true,
				indent: true
			},
			{
				href: '/docs/extra/layouts/cover',
				label: 'ergo-lt-cover',
				desc: 'vertical cover with header/footer',
				code: true,
				indent: true
			},
			{
				href: '/docs/extra/layouts/grid',
				label: 'ergo-lt-grid',
				desc: 'auto-fit grid with minimum column width',
				code: true,
				indent: true
			},
			{
				href: '/docs/extra/layouts/prose',
				label: 'ergo-lt-prose',
				desc: 'reading-optimized centering with vertical rhythm',
				code: true,
				indent: true
			},
			{
				href: '/docs/extra/layouts/sidebar',
				label: 'ergo-lt-sidebar',
				desc: 'sidebar alongside content, collapses on narrow',
				code: true,
				indent: true
			},
			{
				href: '/docs/extra/layouts/split',
				label: 'ergo-lt-split',
				desc: 'fractional two-panel split, collapses on narrow',
				code: true,
				indent: true
			},
			{
				href: '/docs/extra/layouts/stack',
				label: 'ergo-lt-stack',
				desc: 'vertical stack with gap',
				code: true,
				indent: true
			},
			{
				href: '/docs/extra/layouts/switcher',
				label: 'ergo-lt-switcher',
				desc: 'equal columns that switch to stack below threshold',
				code: true,
				indent: true
			},
			{
				href: '/docs/extra/layouts/app-shell--navbar',
				label: 'ergo-app-shell--navbar',
				desc: 'responsive navbar positioning',
				code: true,
				indent: true
			},
			{
				href: '/docs/extra/tuning-bench',
				label: 'Tuning bench',
				desc: 'dials for the calibration, the grid and the type',
				indent: true
			}
		]
	}
];

/**
 * Every page in reading order. The pager walks it, so "next" from the end of a
 * section is the start of the next one.
 */
export const pages = sections.flatMap((section) =>
	section.links.map((link) => ({ ...link, section: section.title }))
);

const byHref = new Map(pages.map((page) => [page.href, page]));

/**
 * The experimental pages: every page of an experimental section, and any page
 * marked so. Status is read here, never from a URL, because a page's URL is its
 * layer and status is a separate axis.
 */
const experimental = new Set(
	sections.flatMap((section) =>
		section.links.filter((link) => section.experimental || link.experimental).map((l) => l.href)
	)
);

/** Whether the page at `pathname` is experimental: skipped by axe without ERGO_EXPERIMENTAL. */
export function isExperimental(pathname) {
	return experimental.has(normalise(pathname));
}

/** A path for lookup, without a trailing slash. */
function normalise(pathname) {
	const path = pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;
	return path || '/';
}

/**
 * A route ID as the path nav.js lists it: without route groups such as
 * `(contained)`, and so without the base path a pathname would carry.
 */
export function pathOf(routeId) {
	return (routeId ?? '/').replace(/\/\([^/]+\)/g, '') || '/';
}

/**
 * The trail from the landing page through the index down to `pathname`, with
 * only the ancestors that are pages: `/docs/colors` has no route, so a crumb
 * for it could not be clicked. The index's trail is ErgoUI, then itself.
 */
export function crumbsFor(pathname) {
	const path = normalise(pathname);
	const segments = path.split('/').filter(Boolean).slice(1);
	const trail = [
		{ href: '/', label: 'ErgoUI' },
		{ href: '/docs', label: 'Docs' }
	];

	let walked = '/docs';
	for (const segment of segments) {
		walked += `/${segment}`;
		const page = byHref.get(walked);
		if (page) trail.push({ href: page.href, label: page.label, code: page.code });
	}

	return trail;
}

/**
 * The previous and next page in reading order, or `null` at either end.
 */
export function siblingsFor(pathname) {
	const path = normalise(pathname);
	const index = pages.findIndex((page) => page.href === path);
	if (index === -1) return { prev: null, next: null };
	return {
		prev: index > 0 ? pages[index - 1] : null,
		next: index < pages.length - 1 ? pages[index + 1] : null
	};
}
