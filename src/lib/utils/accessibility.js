/**
 * Screen-reader announcements, and the focusability test the focus utilities share.
 *
 * No id generator here: Svelte 5's `$props.id()` is hydration-safe. No sr-only class string
 * either: a consumer's Tailwind does not scan node_modules, so use `.ergo-sr-only` from the CSS.
 */

/**
 * Announces a message to screen readers through a live region, removed a few seconds later.
 * Hidden by an inline style rather than `.ergo-sr-only`, so it works without the library's CSS.
 * @param {string} message - The message to announce
 * @param {'polite' | 'assertive'} [priority='polite'] - Announcement priority
 */
export function announce(message, priority = 'polite') {
	if (typeof document === 'undefined') return;

	const announcer = document.createElement('div');
	announcer.setAttribute('aria-live', priority);
	announcer.setAttribute('aria-atomic', 'true');
	announcer.setAttribute(
		'style',
		'position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0;'
	);

	// Inserted empty and filled a frame later: text that arrives with the region is not read.
	document.body.appendChild(announcer);

	requestAnimationFrame(() => {
		announcer.textContent = message;
	});

	// Late enough for a screen reader to finish a long message.
	setTimeout(() => {
		announcer.remove();
	}, 3000);
}

/**
 * Whether the element takes keyboard focus and is meant to: not disabled, aria-disabled,
 * aria-hidden, inert or hidden. Includes iframe, object and area[href].
 * @param {Element} element - The element to check
 * @returns {boolean} Whether the element is focusable
 */
export function isFocusable(element) {
	if (!(element instanceof HTMLElement)) return false;
	if (element.hasAttribute('disabled')) return false;
	if (element.getAttribute('aria-disabled') === 'true') return false;
	if (element.getAttribute('aria-hidden') === 'true') return false;
	if (element.closest('[inert]')) return false;
	if (element.hidden || element.closest('[hidden]')) return false;

	const nodeName = element.nodeName.toLowerCase();

	// <area> is `display: none` in every UA stylesheet yet focusable through its image map, so it
	// skips the style check. Whether its <img usemap> is rendered is not checked.
	if (nodeName !== 'area' && typeof getComputedStyle !== 'undefined') {
		const style = getComputedStyle(element);
		if (style.display === 'none' || style.visibility === 'hidden') return false;
	}

	if (element.hasAttribute('tabindex')) {
		return element.tabIndex >= 0;
	}

	if (['input', 'select', 'textarea', 'button'].includes(nodeName)) return true;
	if (nodeName === 'a') return element.hasAttribute('href');
	// They take focus and keep Tab in their own document: a trap that misses them leaks.
	if (nodeName === 'iframe' || nodeName === 'object') return true;
	if (nodeName === 'area') return element.hasAttribute('href');
	if (element.getAttribute('contenteditable') === 'true') return true;
	if ((nodeName === 'audio' || nodeName === 'video') && element.hasAttribute('controls'))
		return true;
	if (nodeName === 'summary' && element.parentElement?.nodeName.toLowerCase() === 'details')
		return true;

	return false;
}
