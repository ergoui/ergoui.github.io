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
	'[contenteditable="true"]',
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
 * Gets all focusable elements within a container, in sequential focus order
 * @param {HTMLElement} container - The container element
 * @returns {HTMLElement[]} Array of focusable elements
 */
export function getFocusableElements(container) {
	if (!container) return [];
	return Array.from(container.querySelectorAll(FOCUSABLE_SELECTOR))
		.filter(isFocusable)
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
 * Keeps Tab and Shift+Tab inside a container. Its listeners are on document, so the trap holds
 * after focus leaves by a click, an iframe or a stray `.focus()`, and pulls it back. The returned
 * function releases it and puts focus back where it was before.
 * @param {HTMLElement} container - The container to trap focus within
 * @param {Object} [options] - Options
 * @param {boolean} [options.autoFocus=true] - Whether to focus the first element automatically
 * @param {HTMLElement} [options.initialFocus] - Element to focus initially
 * @returns {() => void} Function to remove the focus trap
 */
export function trapFocus(container, options = {}) {
	const { autoFocus = true, initialFocus } = options;

	const focusableElements = getFocusableElements(container);
	const firstElement = focusableElements[0];

	const previouslyFocused = document.activeElement;

	// Where focus last was inside, so an escape returns there and not to the top.
	let lastInside = null;

	/**
	 * @param {KeyboardEvent} event
	 */
	function handleKeydown(event) {
		if (event.key !== 'Tab') return;

		const currentFocusables = getFocusableElements(container);
		if (currentFocusables.length === 0) return;

		const first = currentFocusables[0];
		const last = currentFocusables[currentFocusables.length - 1];

		// Focus is outside (it escaped, or autoFocus was off): Tab re-enters rather than moving on.
		if (!container.contains(document.activeElement)) {
			event.preventDefault();
			(event.shiftKey ? last : first).focus();
			return;
		}

		if (event.shiftKey) {
			if (document.activeElement === first) {
				event.preventDefault();
				last.focus();
			}
		} else {
			if (document.activeElement === last) {
				event.preventDefault();
				first.focus();
			}
		}
	}

	/**
	 * @param {FocusEvent} event
	 */
	function handleFocusIn(event) {
		const target = event.target;
		if (target instanceof HTMLElement && container.contains(target)) {
			lastInside = target;
			return;
		}

		// Focus escaped by a route Tab never saw: pull it back.
		const fallback = getFocusableElements(container)[0];
		const returnTo = lastInside && container.contains(lastInside) ? lastInside : fallback;
		returnTo?.focus();
	}

	// Not on the container, which hears nothing once focus is outside: when the trap matters.
	document.addEventListener('keydown', handleKeydown);
	document.addEventListener('focusin', handleFocusIn);

	if (autoFocus) {
		const elementToFocus = initialFocus || firstElement;
		elementToFocus?.focus();
		lastInside = elementToFocus ?? null;
	} else if (previouslyFocused instanceof HTMLElement && container.contains(previouslyFocused)) {
		lastInside = previouslyFocused;
	}

	return function releaseTrap() {
		// Detach first, or handleFocusIn drags focus back into the container being released.
		document.removeEventListener('keydown', handleKeydown);
		document.removeEventListener('focusin', handleFocusIn);

		if (previouslyFocused instanceof HTMLElement) {
			previouslyFocused.focus();
		}
	};
}

/**
 * Moves focus to the next focusable element
 * @param {HTMLElement} container - Container to search within
 * @param {boolean} [wrap=true] - Whether to wrap around to the first element
 */
export function focusNext(container, wrap = true) {
	const focusables = getFocusableElements(container);
	const currentIndex = focusables.indexOf(document.activeElement);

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
	const currentIndex = focusables.indexOf(document.activeElement);

	let prevIndex = currentIndex - 1;
	if (prevIndex < 0) {
		prevIndex = wrap ? focusables.length - 1 : 0;
	}

	focusables[prevIndex]?.focus();
}
