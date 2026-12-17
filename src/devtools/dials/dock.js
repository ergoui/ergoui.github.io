/**
 * The dials' entry in the Vite DevTools dock, registered by vite.js: an on/off
 * tool that opens and closes the panel in place of dialkit's own button.
 *
 * Eager, so it takes the panel over as soon as the dock trusts the browser. A
 * browser the dock does not trust keeps dialkit's button. Opening another dock
 * entry turns the tool off.
 */

import mount from './index.js';

/** @param {import('@vitejs/devtools-kit/client').DockClientScriptContext} context */
export default function dock({ current, docks }) {
	const id = current.entryMeta.id;
	const setOpen = mount().dock((open) => docks.setActionActive(id, open));
	current.events.on('entry:activated', () => setOpen(true));
	current.events.on('entry:deactivated', () => setOpen(false));
}
