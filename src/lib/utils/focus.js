/**
 * Focus traps and focus movement within a container.
 *
 * Every list here is in sequential focus order (positive tabindex first, ascending, then DOM
 * order), not DOM order: a trap that takes "first" and "last" from DOM order wraps to the wrong
 * element when a positive tabindex is present.
 */

import { isFocusable } from './accessibility.js';

/**
 * Candidates only; isFocusable() decides.
 * @type {string}
 */
const FOCUSABLE_SELECTOR = [
	'a[href]',
	'area[href]',
	'button:not([disabled])',
	'input:not([disabled])',
	'select:not([disabled])',
	'textarea:not([disabled])',
	'iframe',
	'object',
	'[tabindex]:not([tabindex="-1"])',
	'[contenteditable]',
	'audio[controls]',
	'video[controls]',
	'details > summary'
].join(', ');

/**
 * Sequential focus order: positive tabindex ascending, then the rest. Array.prototype.sort is
 * stable, so ties keep DOM order.
 * @param {HTMLElement} a
 * @param {HTMLElement} b
 * @returns {number}
 */
function byTabIndexOrder(a, b) {
	const ta = a.tabIndex > 0 ? a.tabIndex : 0;
	const tb = b.tabIndex > 0 ? b.tabIndex : 0;
	if (ta === tb) return 0;
	if (ta === 0) return 1;
	if (tb === 0) return -1;
	return ta - tb;
}

/**
 * Whether two elements are one stop for Tab: the same element, or radios of one group.
 * @param {Element} a
 * @param {Element} b
 * @returns {boolean}
 */
function isSameStop(a, b) {
	if (a === b) return true;
	return (
		a instanceof HTMLInputElement &&
		b instanceof HTMLInputElement &&
		a.type === 'radio' &&
		b.type === 'radio' &&
		a.name !== '' &&
		a.name === b.name &&
		a.form === b.form
	);
}

/**
 * Gets all focusable elements within a container, in sequential focus order. A radio group is one
 * element, as it is for Tab: its checked radio, or its first.
 * @param {HTMLElement} container - The container element
 * @returns {HTMLElement[]} Array of focusable elements
 */
export function getFocusableElements(container) {
	if (!container) return [];
	const focusables = Array.from(container.querySelectorAll(FOCUSABLE_SELECTOR)).filter(isFocusable);
	return focusables
		.filter((element) => {
			const group = focusables.filter((other) => isSameStop(element, other));
			return element === (group.find((radio) => radio.checked) ?? group[0]);
		})
		.sort(byTabIndexOrder);
}

/**
 * Gets the first focusable element within a container
 * @param {HTMLElement} container - The container element
 * @returns {HTMLElement | null} First focusable element or null
 */
export function getFirstFocusable(container) {
	const elements = getFocusableElements(container);
	return elements[0] || null;
}

/**
 * Gets the last focusable element within a container
 * @param {HTMLElement} container - The container element
 * @returns {HTMLElement | null} Last focusable element or null
 */
export function getLastFocusable(container) {
	const elements = getFocusableElements(container);
	return elements[elements.length - 1] || null;
}

/**
 * Whether Tab from `active` would leave the container.
 * @param {Element} active - The focused element, inside the container
 * @param {HTMLElement[]} stops - The container's focusable elements, in order; at least one
 * @param {boolean} backward - Shift+Tab
 * @returns {boolean}
 */
function isAtEdge(active, stops, backward) {
	const index = stops.findIndex((stop) => isSameStop(stop, active));
	if (index !== -1) return index === (backward ? 0 : stops.length - 1);
	// Not a stop itself (a heading with tabindex="-1", the container): is any stop left that way?
	const side = backward ? Node.DOCUMENT_POSITION_PRECEDING : Node.DOCUMENT_POSITION_FOLLOWING;
	return !stops.some((stop) => active.compareDocumentPosition(stop) & side);
}

/**
 * The active traps, newest last. Only the newest acts: two that both pull focus back recurse.
 * @type {object[]}
 */
const traps = [];

/**
 * Keeps Tab and Shift+Tab inside a container. Its listeners are on document, so the trap holds
 * after focus leaves by a click, an iframe or a stray `.focus()`, and pulls it back. A trap set
 * over another suspends it until released. A container with nothing focusable takes focus itself.
 * The returned function releases the trap and puts focus back where it was before.
 * @param {HTMLElement} container - The container to trap focus within
 * @param {Object} [options] - Options
 * @param {boolean} [options.autoFocus=true] - Whether to focus the first element automatically
 * @param {HTMLElement} [options.initialFocus] - Element to focus initially
 * @returns {() => void} Function to remove the focus trap
 */
export function trapFocus(container, options = {}) {
	const { autoFocus = true, initialFocus } = options;

	const previouslyFocused = document.activeElement;
	const trap = {};
	const isNewest = () => traps[traps.length - 1] === trap;

	// Where focus last was inside, so an escape returns there and not to the top.
	let lastInside = null;
	let addedTabIndex = false;
	// While a Tab press is moving focus: 'forward' or 'backward'.
	let tabbing = null;

	function focusContainer() {
		if (!container.hasAttribute('tabindex')) {
			container.setAttribute('tabindex', '-1');
			addedTabIndex = true;
		}
		container.focus();
	}

	/**
	 * @param {KeyboardEvent} event
	 */
	function handleKeydown(event) {
		if (event.key !== 'Tab' || !isNewest()) return;

		const stops = getFocusableElements(container);
		if (stops.length === 0) {
			event.preventDefault();
			focusContainer();
			return;
		}

		// Outside (it escaped, or autoFocus was off), Tab re-enters rather than moving on.
		const active = document.activeElement;
		if (!container.contains(active) || isAtEdge(active, stops, event.shiftKey)) {
			event.preventDefault();
			stops[event.shiftKey ? stops.length - 1 : 0].focus();
			return;
		}

		tabbing = event.shiftKey ? 'backward' : 'forward';
		setTimeout(() => (tabbing = null));
	}

	/**
	 * @param {FocusEvent} event
	 */
	function handleFocusIn(event) {
		if (!isNewest()) return;

		const target = event.target;
		if (target instanceof HTMLElement && container.contains(target)) {
			lastInside = target;
			return;
		}

		// Tab left early, because Safari's skips buttons and radios by default: wrap. By any other
		// route, back to where focus was.
		let returnTo = lastInside && container.contains(lastInside) ? lastInside : null;
		if (tabbing || !returnTo) {
			returnTo =
				tabbing === 'backward' ? getLastFocusable(container) : getFirstFocusable(container);
		}
		if (returnTo) returnTo.focus();
		else focusContainer();
	}

	// Not on the container, which hears nothing once focus is outside: when the trap matters.
	document.addEventListener('keydown', handleKeydown);
	document.addEventListener('focusin', handleFocusIn);
	traps.push(trap);

	if (autoFocus) {
		const elementToFocus = initialFocus || getFirstFocusable(container);
		if (elementToFocus) elementToFocus.focus();
		else focusContainer();
		lastInside = elementToFocus;
	} else if (previouslyFocused instanceof HTMLElement && container.contains(previouslyFocused)) {
		lastInside = previouslyFocused;
	}

	return function releaseTrap() {
		const index = traps.indexOf(trap);
		if (index === -1) return;

		// Detach first, or handleFocusIn drags focus back into the container being released.
		const wasNewest = isNewest();
		traps.splice(index, 1);
		document.removeEventListener('keydown', handleKeydown);
		document.removeEventListener('focusin', handleFocusIn);
		if (addedTabIndex) container.removeAttribute('tabindex');

		// Under a newer trap, focus is that trap's.
		if (wasNewest && previouslyFocused instanceof HTMLElement) previouslyFocused.focus();
	};
}

/**
 * Moves focus to the next focusable element
 * @param {HTMLElement} container - Container to search within
 * @param {boolean} [wrap=true] - Whether to wrap around to the first element
 */
export function focusNext(container, wrap = true) {
	const focusables = getFocusableElements(container);
	const currentIndex = focusables.findIndex((stop) => isSameStop(stop, document.activeElement));

	let nextIndex = currentIndex + 1;
	if (nextIndex >= focusables.length) {
		nextIndex = wrap ? 0 : focusables.length - 1;
	}

	focusables[nextIndex]?.focus();
}

/**
 * Moves focus to the previous focusable element
 * @param {HTMLElement} container - Container to search within
 * @param {boolean} [wrap=true] - Whether to wrap around to the last element
 */
export function focusPrevious(container, wrap = true) {
	const focusables = getFocusableElements(container);
	const currentIndex = focusables.findIndex((stop) => isSameStop(stop, document.activeElement));

	let prevIndex = currentIndex - 1;
	if (prevIndex < 0) {
		prevIndex = wrap ? focusables.length - 1 : 0;
	}

	focusables[prevIndex]?.focus();
}
