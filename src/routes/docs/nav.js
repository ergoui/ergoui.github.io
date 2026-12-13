/**
 * The docs site's navigation, read by the index map, the breadcrumb, the
 * pager and the section indexes. Docs site only, not part of the library.
 *
 * Hand-maintained, not scanned from the filesystem: the order is a reading
 * order, which no directory listing can give. `e2e/docs-nav.test.js` asserts
 * the list and the filesystem agree in both directions.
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
		title: 'Core',
		blurb: 'The apparatus everything else is measured against.',
		links: [
			{
				href: '/docs/breakpoints',
				label: 'Breakpoints',
				desc: 'mobile, tablet, laptop, desktop, desktop-4k tiers'
			},
			{
				href: '/docs/text-box-trim',
				label: 'text-box-trim utilities',
				desc: 'baselines on the lines, and the utilities that set them'
			}
		]
	},
	{
		title: 'Typography & Containers',
		blurb: 'Type sized from x-height; measure held to one angular width.',
		links: [
			{ href: '/docs/typography', label: 'Typography', desc: 'ergo-font-*, ergo-text-*' },
			{
				href: '/docs/containers',
				label: 'Containers',
				desc: 'ergo-container with per-tier max-width'
			}
		]
	},
	{
		title: 'Element Defaults',
		blurb: 'What plain HTML looks like before you write a single class.',
		links: [
			{ href: '/docs/defaults', label: 'Defaults', desc: 'all element defaults on one page' },
			{ href: '/docs/defaults/headings', label: 'Headings', desc: 'h1–h6', indent: true },
			{
				href: '/docs/defaults/text',
				label: 'Text',
				desc: 'paragraphs, lists, blockquotes',
				indent: true
			},
			{ href: '/docs/defaults/code', label: 'Code', desc: 'code, pre, kbd, samp', indent: true },
			{
				href: '/docs/defaults/inline',
				label: 'Inline',
				desc: 'strong, em, mark, abbr, sub, sup',
				indent: true
			},
			{
				href: '/docs/defaults/tables',
				label: 'Tables',
				desc: 'table, thead, tbody, tfoot, th, td, tr',
				indent: true
			},
			{
				href: '/docs/defaults/edits',
				label: 'Edits',
				desc: 'ins, del, s, u, and the italics',
				indent: true
			},
			{
				href: '/docs/defaults/embedded',
				label: 'Embedded',
				desc: 'img, svg, canvas, iframe, audio, object',
				indent: true
			},
			{
				href: '/docs/defaults/forms',
				label: 'Forms',
				desc: 'all form defaults on one page'
			},
			{
				href: '/docs/defaults/forms/text-inputs',
				label: 'Text-inputs',
				desc: 'text, email, password, number, etc.',
				indent: true
			},
			{
				href: '/docs/defaults/forms/select',
				label: 'Select',
				desc: 'single and multiple select',
				indent: true
			},
			{
				href: '/docs/defaults/forms/checkbox-radio',
				label: 'Checkbox-radio',
				desc: 'native checkbox and radio inputs',
				indent: true
			},
			{
				href: '/docs/defaults/forms/buttons',
				label: 'Buttons',
				desc: 'button, submit, reset types',
				indent: true
			},
			{
				href: '/docs/defaults/forms/misc',
				label: 'Misc',
				desc: 'color, range, file, progress, meter',
				indent: true
			},
			{
				href: '/docs/defaults/forms/states',
				label: 'States',
				desc: 'disabled, readonly, focus states',
				indent: true
			}
		]
	},
	{
		title: 'JS Utilities',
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
			},
			{
				href: '/docs/orientation-extended',
				label: 'orientation-extended',
				desc: 'Screen Orientation API with Safari/iOS fallback'
			}
		]
	},
	{
		title: 'How it works',
		blurb: 'The reasoning the measurements rest on.',
		links: [
			{
				href: '/docs/responsive-rem',
				label: 'Responsive rem',
				desc: 'rem as a stand-in for visual angle across devices'
			},
			{
				href: '/docs/x-height',
				label: 'x-height',
				desc: 'the letter x beside a line of the same visual angle, measured live'
			}
		]
	},
	{
		title: 'Experimental',
		blurb: 'Built and shown, outside the stable library and the default test run.',
		links: [
			{
				href: '/docs/experimental',
				label: 'Experimental',
				desc: 'what is here, and what experimental means'
			},
			{
				href: '/docs/experimental/tokens',
				label: 'Tokens',
				desc: 'design tokens (non-color)',
				indent: true
			},
			{
				href: '/docs/experimental/theme',
				label: 'Theme',
				desc: 'theme variables and focus ring',
				indent: true
			},
			{
				href: '/docs/experimental/colors/semantic',
				label: 'Semantic',
				desc: 'surface, text and border tokens in light, dark and system',
				indent: true
			},
			{
				href: '/docs/experimental/colors/eigengrau',
				label: 'Eigengrau',
				desc: 'eigengrau-* neutral palette',
				indent: true
			},
			{
				href: '/docs/experimental/colors/hues',
				label: 'Hues',
				desc: 'twelve one-hue families on the 15° grid, and the roles drawn from them',
				indent: true
			},
			{
				href: '/docs/experimental/colors/viridis',
				label: 'Viridis',
				desc: 'viridis-* ramp for data visualisation, and only that',
				indent: true
			},
			{
				href: '/docs/experimental/themes/moleskine',
				label: 'Moleskine',
				desc: 'a light-only theme: ivory paper, black ink, grey ruling',
				indent: true
			},
			{
				href: '/docs/experimental/components',
				label: 'Components',
				desc: 'all components on one page',
				indent: true
			},
			{
				href: '/docs/experimental/components/badge',
				label: 'ergo-badge',
				desc: 'a word or a count inside a line, sized by it and leaving its height alone',
				code: true,
				indent: true
			},
			{
				href: '/docs/experimental/components/breadcrumb',
				label: 'ergo-breadcrumb',
				desc: 'hierarchy trail with CSS-drawn separators',
				code: true,
				indent: true
			},
			{
				href: '/docs/experimental/components/card',
				label: 'ergo-card',
				desc: 'a raised surface with an edge, in regions; the whole card can be one link',
				code: true,
				indent: true
			},
			{
				href: '/docs/experimental/components/dialog',
				label: 'ergo-dialog',
				desc: 'modal dialog on native <dialog> with structured regions',
				code: true,
				indent: true
			},
			{
				href: '/docs/experimental/components/divider',
				label: 'ergo-divider',
				desc: 'a label between two rules; the unlabelled breaks are plain hr',
				code: true,
				indent: true
			},
			{
				href: '/docs/experimental/components/drawer',
				label: 'ergo-drawer',
				desc: 'a dialog against an edge of the screen, in either writing direction',
				code: true,
				indent: true
			},
			{
				href: '/docs/experimental/components/dropdown',
				label: 'ergo-dropdown',
				desc: 'a popover list against its button; a menu only when the script makes it one',
				code: true,
				indent: true
			},
			{
				href: '/docs/experimental/components/nav-list',
				label: 'ergo-nav-list',
				desc: 'vertical navigation with nesting and an active state',
				code: true,
				indent: true
			},
			{
				href: '/docs/experimental/components/pagination',
				label: 'ergo-pagination',
				desc: 'page navigation with touch-sized targets',
				code: true,
				indent: true
			},
			{
				href: '/docs/experimental/components/tabs',
				label: 'ergo-tabs',
				desc: 'APG tabs, progressively enhanced from links + sections',
				code: true,
				indent: true
			},
			{
				href: '/docs/experimental/components/tooltip',
				label: 'ergo-tooltip',
				desc: 'a hint on hover and focus that can be hovered, and dismissed with Esc',
				code: true,
				indent: true
			},
			{
				href: '/docs/experimental/layouts',
				label: 'Layouts',
				desc: 'the layout primitives, none with a media query',
				indent: true
			},
			{
				href: '/docs/experimental/layouts/center',
				label: 'ergo-lt-center',
				desc: 'horizontal centering with max-width',
				code: true,
				indent: true
			},
			{
				href: '/docs/experimental/layouts/cluster',
				label: 'ergo-lt-cluster',
				desc: 'horizontal wrapping group',
				code: true,
				indent: true
			},
			{
				href: '/docs/experimental/layouts/cover',
				label: 'ergo-lt-cover',
				desc: 'vertical cover with header/footer',
				code: true,
				indent: true
			},
			{
				href: '/docs/experimental/layouts/grid',
				label: 'ergo-lt-grid',
				desc: 'auto-fit grid with minimum column width',
				code: true,
				indent: true
			},
			{
				href: '/docs/experimental/layouts/prose',
				label: 'ergo-lt-prose',
				desc: 'reading-optimized centering with vertical rhythm',
				code: true,
				indent: true
			},
			{
				href: '/docs/experimental/layouts/sidebar',
				label: 'ergo-lt-sidebar',
				desc: 'sidebar alongside content, collapses on narrow',
				code: true,
				indent: true
			},
			{
				href: '/docs/experimental/layouts/split',
				label: 'ergo-lt-split',
				desc: 'fractional two-panel split, collapses on narrow',
				code: true,
				indent: true
			},
			{
				href: '/docs/experimental/layouts/stack',
				label: 'ergo-lt-stack',
				desc: 'vertical stack with gap',
				code: true,
				indent: true
			},
			{
				href: '/docs/experimental/layouts/switcher',
				label: 'ergo-lt-switcher',
				desc: 'equal columns that switch to stack below threshold',
				code: true,
				indent: true
			},
			{
				href: '/docs/experimental/layouts/app-shell--navbar',
				label: 'ergo-app-shell--navbar',
				desc: 'responsive navbar positioning',
				code: true,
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
