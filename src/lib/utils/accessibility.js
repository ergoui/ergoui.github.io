/**
 * Screen-reader announcements, and the focusability test the focus utilities share.
 *
 * No id generator here: Svelte 5's `$props.id()` is hydration-safe. No sr-only class string
 * either: a consumer's Tailwind does not scan node_modules, so use `.ergo-sr-only` from the CSS.
 */

/**
 * The modal dialog on top, or null. `showModal()` moves focus into the dialog it opens, so focus
 * tells which of several is on top.
 * @returns {Element | null}
 */
function topModal() {
	try {
		return (
			document.activeElement?.closest('dialog:modal') ??
			[...document.querySelectorAll('dialog:modal')].pop() ??
			null
		);
	} catch {
		// A DOM without `:modal` has no modal dialogs either.
		return null;
	}
}

/**
 * Announces a message to screen readers through a live region, removed a few seconds later.
 * Hidden by an inline style rather than `.ergo-sr-only`, so it works without the library's CSS.
 * While a modal dialog is open the region is inside it, because the rest of the page is inert.
 * @param {string} message - The message to announce
 * @param {'polite' | 'assertive'} [priority='polite'] - Announcement priority
 */
export function announce(message, priority = 'polite') {
	if (typeof document === 'undefined') return;

	const modal = topModal();
	const regions = [document.body, modal].filter(Boolean).map((parent) => {
		const region = document.createElement('div');
		region.setAttribute('aria-live', priority);
		region.setAttribute('aria-atomic', 'true');
		region.setAttribute(
			'style',
			'position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0;'
		);
		// Inserted empty and filled a frame later: text that arrives with the region is not read.
		parent.appendChild(region);
		return region;
	});

	requestAnimationFrame(() => {
		// Chosen now, not above: `announce('Saved'); dialog.close()` has left the dialog by this frame.
		const region = modal?.open ? regions[1] : regions[0];
		region.textContent = message;
	});

	// Late enough for a screen reader to finish a long message.
	setTimeout(() => {
		for (const region of regions) region.remove();
	}, 3000);
}

/**
 * Whether the element is drawn: `display: none` on an ancestor and a closed <details> leave the
 * element's own style unchanged, so only checkVisibility() sees them.
 * @param {Element} element
 * @returns {boolean}
 */
function isRendered(element) {
	if (element.checkVisibility) {
		// Two names for one option: the second is the older.
		return element.checkVisibility({ visibilityProperty: true, checkVisibilityCSS: true });
	}
	const style = getComputedStyle(element);
	return style.display !== 'none' && style.visibility !== 'hidden';
}

/**
 * Whether the element takes keyboard focus and is meant to: not disabled, aria-disabled,
 * aria-hidden, inert or hidden, by itself or by an ancestor. Includes iframe, object and area[href].
 * @param {Element} element - The element to check
 * @returns {boolean} Whether the element is focusable
 */
export function isFocusable(element) {
	if (!(element instanceof HTMLElement)) return false;
	// :disabled as well, for a control in a disabled fieldset.
	if (element.hasAttribute('disabled') || element.matches(':disabled')) return false;
	if (element.getAttribute('aria-disabled') === 'true') return false;
	if (element.getAttribute('aria-hidden') === 'true') return false;
	if (element.closest('[inert]')) return false;
	if (element.hidden || element.closest('[hidden]')) return false;

	const nodeName = element.nodeName.toLowerCase();

	// <area> is `display: none` in every UA stylesheet yet focusable through its image map, so it
	// skips the style check. Whether its <img usemap> is rendered is not checked.
	if (nodeName !== 'area' && !isRendered(element)) return false;

	if (element.hasAttribute('tabindex')) {
		return element.tabIndex >= 0;
	}

	if (['input', 'select', 'textarea', 'button'].includes(nodeName)) return true;
	if (nodeName === 'a') return element.hasAttribute('href');
	// They take focus and keep Tab in their own document: a trap that misses them leaks.
	if (nodeName === 'iframe' || nodeName === 'object') return true;
	if (nodeName === 'area') return element.hasAttribute('href');
	if (['', 'true', 'plaintext-only'].includes(element.getAttribute('contenteditable'))) return true;
	if ((nodeName === 'audio' || nodeName === 'video') && element.hasAttribute('controls'))
		return true;
	if (nodeName === 'summary' && element.parentElement?.nodeName.toLowerCase() === 'details')
		return true;

	return false;
}
