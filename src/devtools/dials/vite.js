/**
 * The dials in the Vite DevTools dock: a Vite plugin that registers an on/off
 * entry whose client script (dock.js) runs in the page. Dev server only.
 *
 *   import { dialsDock } from './src/devtools/dials/vite.js';
 *   plugins: [dialsDock(), ...]
 *
 * See docs/decisions/2026-12-15-tuning-bench.md.
 */

// dialkit's own panel glyph (ICON_PANEL in its build, not exported), so the dock
// shows the button it replaces. `mask:` makes the dock paint it in its text colour:
// a bare data: URI is an <img>, black on the dark dock.
const ICON =
	'mask:data:image/svg+xml,' +
	encodeURIComponent(
		'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><path d="M7.5953 2.75A3 3 0 0 0 7.5953 4.25H2A0.75 0.75 0 0 1 2 2.75ZM13.4047 2.75H14A0.75 0.75 0 0 1 14 4.25H13.4047A3 3 0 0 0 13.4047 2.75ZM3.0953 7.25A3 3 0 0 0 3.0953 8.75H2A0.75 0.75 0 0 1 2 7.25ZM8.9047 7.25H14A0.75 0.75 0 0 1 14 8.75H8.9047A3 3 0 0 0 8.9047 7.25ZM6.5953 11.75A3 3 0 0 0 6.5953 13.25H2A0.75 0.75 0 0 1 2 11.75ZM12.4047 11.75H14A0.75 0.75 0 0 1 14 13.25H12.4047A3 3 0 0 0 12.4047 11.75Z"/><circle cx="6" cy="8" r="1"/><circle cx="10.5" cy="3.5" r="1"/><circle cx="9.5" cy="12.5" r="1"/></svg>'
	);

/** @returns {import('@vitejs/devtools-kit').PluginWithDevTools} */
export function dialsDock() {
	return {
		name: 'ergoui:dials-dock',
		apply: 'serve',
		devtools: {
			setup(context) {
				context.docks.register({
					id: 'ergoui:dials',
					title: 'Dials',
					description: 'The calibration, the grid and the type',
					icon: ICON,
					type: 'action',
					toggle: true,
					// In the Svelte DevTools' group (its id, not a documented one); without
					// them the id resolves to nothing and the entry stands on its own.
					groupId: 'svelte',
					// A URL the dev server serves, the same module the root layout imports,
					// so the two share one panel.
					action: { importFrom: '/src/devtools/dials/dock.js', eager: true }
				});
			}
		}
	};
}
