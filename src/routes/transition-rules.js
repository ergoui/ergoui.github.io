// The moves between pages that play a transition, for glowing-ice: opening the
// notebook's cover on leaving the landing, and closing it on coming back.
// Every other move swaps the pages at once.
import { defineRules } from 'glowing-ice';

/**
 * Keeps both pages on screen for a cover move, and names the move on each
 * page's own element, where layout.css animates it. Not on the root: a move
 * that ends while the next one runs would clear the next one's name.
 * @param {HTMLElement} node
 * @param {{ move: 'open' | 'close', duration: number }} params
 */
function coverMove(node, { move, duration }) {
	node.dataset.cover = move;
	return { duration };
}

/**
 * Puts the page that arrived at rest. The one that left takes its name with it.
 * @param {Event} event
 */
function rest({ target }) {
	delete (/** @type {HTMLElement} */ (target).dataset.cover);
}

export default defineRules([
	{
		fromRouteId: '/',
		transition: { function: coverMove, params: { move: 'open', duration: 900 } },
		onintroend: rest
	},
	{
		toRouteId: '/',
		transition: { function: coverMove, params: { move: 'close', duration: 600 } },
		onintroend: rest
	}
]);
