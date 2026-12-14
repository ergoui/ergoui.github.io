/**
 * What snapshots.test.js takes: every stable route in both schemes at every
 * tier, exhaustive by default, plus the states below that need setup.
 * Experimental pages have no snapshots, not even under ERGO_EXPERIMENTAL=1.
 *
 * A route's files are its URL's folders, then the tier and the scheme:
 * `mobile-light.png`, `mobile-dark.png`. A state, taken in light, names its own
 * file in its page's folder, ending in `-light.png`.
 */

import { ROUTES, VIEWPORT_SETS, setOrientation } from './fixtures.js';
import { isExperimental } from '../src/routes/docs/nav.js';

export const SNAPSHOT_VIEWPORTS = VIEWPORT_SETS.standard;
export const SNAPSHOT_SCHEMES = ['light', 'dark'];

/** Pages the route walk cannot find: SvelteKit renders the 404 for any missing URL. */
export const EXTRA_URLS = ['/404'];

/** Routes left out, each with its reason. */
export const SKIP = {};

/** The stylesheet every shot but `chrome` wears: the page's content alone. */
export const CONTENT_CSS = 'e2e/snapshot-content.css';

/** The file a route's shot is written to. */
export const routeFile = (scheme, viewport) => `${viewport}-${scheme}.png`;

const ORIENTATION = '/docs/core/orientation-ext';

/**
 * A state: a page set up before its shot. An overlay is in the top layer,
 * placed against the screen: shoot the viewport frame (no fullPage), under
 * reduced motion, so the frame is the overlay at rest.
 * @type {{ url: string, file: string, viewport: string, fullPage?: boolean,
 *   chrome?: boolean, reducedMotion?: boolean, setup?: (page: any) => Promise<void> }[]}
 */
export const STATES = [
	// The ruler, breadcrumb and pager, which every other shot leaves out.
	...SNAPSHOT_VIEWPORTS.map((viewport) => ({
		url: '/docs/core/text-box-trim-utils',
		file: `chrome-${viewport}-light.png`,
		viewport,
		fullPage: true,
		chrome: true
	})),

	...['portrait-primary', 'portrait-secondary', 'landscape-primary', 'landscape-secondary'].map(
		(orientation) => ({
			url: ORIENTATION,
			file: `${orientation}-light.png`,
			viewport: 'laptop',
			fullPage: true,
			setup: (page) => setOrientation(page, orientation)
		})
	)
];

/** The routes snapshotted. */
export const SNAPSHOT_URLS = [...ROUTES, ...EXTRA_URLS].filter(
	(url) => !isExperimental(url) && !(url in SKIP)
);
