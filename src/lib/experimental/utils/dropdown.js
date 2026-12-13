/**
 * initDropdown(): turns an `ergo-dropdown` popover into the APG menu button.
 *
 *   <button class="ergo-dropdown-trigger" popovertarget="actions">Actions</button>
 *   <div id="actions" popover class="ergo-dropdown">
 *     <ul>
 *       <li><button type="button">Duplicate</button></li>
 *       <li><button type="button">Rename</button></li>
 *     </ul>
 *   </div>
 *
 * Without the script it is a disclosure: the platform opens and closes it, and Tab reaches the
 * items after the button. Leave a list of links that way. For a menu of actions this adds the
 * menu roles, one tab stop with arrow keys, Home and End, type-to-jump, and closing on a choice
 * or on Tab. The roles come from the script, not the markup: role="menu" promises a keyboard
 * model only the script provides.
 *
 * No initAllDropdowns(): which dropdowns are menus is decided per instance, and enhancing every
 * one would turn site navigation into application menus.
 *
 * See docs/decisions/2026-10-11-ergo-dropdown.md and 2026-08-09-aria-roles-from-behaviour.md.
 */

const ITEM_SELECTOR = ':scope > li > a[href], :scope > li > button:not(:disabled)';

/** Attributes this module writes, so teardown can restore exactly these. */
const MANAGED = ['role', 'tabindex', 'aria-haspopup', 'aria-expanded', 'aria-labelledby', 'id'];

function remember(element) {
	const saved = new Map();
	for (const name of MANAGED) saved.set(name, element.getAttribute(name));
	return () => {
		for (const [name, value] of saved) {
			if (value === null) element.removeAttribute(name);
			else element.setAttribute(name, value);
		}
	};
}

let autoId = 0;

/**
 * Enhance an `.ergo-dropdown` popover into an ARIA menu. Does nothing without a trigger, a
 * `ul` and an item that can take focus.
 *
 * @param {HTMLElement} popover - the `[popover].ergo-dropdown` element
 * @returns {() => void} release function; restores the markup to its
 *   unenhanced state and is a no-op if called again.
 */
export function initDropdown(popover) {
	const menu = popover.querySelector(':scope > ul');
	const trigger = popover.id
		? [...popover.ownerDocument.querySelectorAll('[popovertarget]')].find(
				(el) => el.getAttribute('popovertarget') === popover.id
			)
		: undefined;
	const items = menu ? [...menu.querySelectorAll(ITEM_SELECTOR)] : [];
	if (!menu || !trigger || items.length === 0) return () => {};

	const restorers = [remember(trigger), remember(menu)];

	if (!trigger.id) trigger.id = `ergo-dropdown-${(autoId += 1)}-trigger`;
	trigger.setAttribute('aria-haspopup', 'menu');
	trigger.setAttribute('aria-expanded', 'false');
	menu.setAttribute('role', 'menu');
	menu.setAttribute('aria-labelledby', trigger.id);

	// No listitem role: one between `menu` and `menuitem` breaks the relationship. An <hr> in an
	// <li> stays a separator.
	for (const li of menu.querySelectorAll(':scope > li')) {
		restorers.push(remember(li));
		li.setAttribute('role', 'none');
	}

	for (const item of items) {
		restorers.push(remember(item));
		item.setAttribute('role', 'menuitem');
		// Roving: the menu is reached by opening it, never by Tab.
		item.setAttribute('tabindex', '-1');
	}

	const doc = popover.ownerDocument;
	/** Kept from the popover's own toggle events. */
	let isOpen = false;
	/** Which item takes focus when the menu next opens. */
	let opening = 0;
	/** Whether focus was in the menu as it began to close. */
	let focusInside = false;

	const focusItem = (index) => items[(index + items.length) % items.length].focus();
	const current = () => items.indexOf(doc.activeElement);

	function open(index) {
		opening = index;
		if (isOpen) focusItem(index);
		// With its source, so the popover is anchored to the trigger.
		else popover.showPopover({ source: trigger });
	}

	function onBeforeToggle(event) {
		if (event.newState === 'closed') focusInside = popover.contains(doc.activeElement);
	}

	function onToggle(event) {
		isOpen = event.newState === 'open';
		trigger.setAttribute('aria-expanded', String(isOpen));
		if (isOpen) {
			focusItem(opening);
			opening = 0;
			return;
		}
		// Back to the trigger only if the menu had focus and nothing has taken it since. Not left
		// to the platform, which returns focus for some ways of closing and not others.
		const active = doc.activeElement;
		if (focusInside && (!active || active === doc.body || popover.contains(active))) {
			trigger.focus();
		}
		focusInside = false;
	}

	function onTriggerKeydown(event) {
		if (event.key === 'ArrowDown') open(0);
		else if (event.key === 'ArrowUp') open(items.length - 1);
		else return;
		event.preventDefault();
	}

	/** First item after the current one whose text starts with `char`. */
	function typeahead(char) {
		const from = current();
		for (let step = 1; step <= items.length; step += 1) {
			const index = (from + step + items.length) % items.length;
			if (items[index].textContent.trim().toLowerCase().startsWith(char)) return index;
		}
		return -1;
	}

	function onMenuKeydown(event) {
		const index = current();
		if (index === -1) return;
		switch (event.key) {
			case 'ArrowDown':
				focusItem(index + 1);
				break;
			case 'ArrowUp':
				focusItem(index - 1);
				break;
			case 'Home':
				focusItem(0);
				break;
			case 'End':
				focusItem(items.length - 1);
				break;
			case ' ':
				// A button activates on Space by itself; a link does not.
				if (items[index].tagName !== 'A') return;
				items[index].click();
				break;
			default: {
				const printable =
					event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey;
				const match = printable ? typeahead(event.key.toLowerCase()) : -1;
				if (match === -1) return;
				focusItem(match);
			}
		}
		event.preventDefault();
	}

	function onClick(event) {
		if (items.includes(event.target.closest('[role="menuitem"]'))) popover.hidePopover();
	}

	// Tab out closes it. relatedTarget, because activeElement is still the body during focusout.
	// With none (focus left the window) the menu stays; the platform closes it on a click outside.
	function onFocusOut(event) {
		const to = event.relatedTarget;
		if (isOpen && to && !popover.contains(to) && to !== trigger) popover.hidePopover();
	}

	trigger.addEventListener('keydown', onTriggerKeydown);
	popover.addEventListener('beforetoggle', onBeforeToggle);
	popover.addEventListener('toggle', onToggle);
	menu.addEventListener('keydown', onMenuKeydown);
	menu.addEventListener('click', onClick);
	popover.addEventListener('focusout', onFocusOut);

	let released = false;
	return () => {
		if (released) return;
		released = true;
		trigger.removeEventListener('keydown', onTriggerKeydown);
		popover.removeEventListener('beforetoggle', onBeforeToggle);
		popover.removeEventListener('toggle', onToggle);
		menu.removeEventListener('keydown', onMenuKeydown);
		menu.removeEventListener('click', onClick);
		popover.removeEventListener('focusout', onFocusOut);
		for (const restore of restorers) restore();
	};
}
