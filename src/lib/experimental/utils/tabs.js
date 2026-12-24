/**
 * initTabs(): turns a list of in-page links into the APG tabs pattern.
 *
 *   <div class="ergo-tabs">
 *     <ul class="ergo-tabs-list">
 *       <li><a href="#overview">Overview</a></li>
 *       <li><a href="#install">Install</a></li>
 *     </ul>
 *     <section class="ergo-tabs-panel" id="overview">...</section>
 *     <section class="ergo-tabs-panel" id="install">...</section>
 *   </div>
 *
 * Without the script it is a table of contents above its sections, nothing hidden. Roles come
 * from initTabs(), not the markup: a static role="tab" promises a keyboard model nothing provides.
 *
 *   data-ergo-tabs-orientation="vertical"   arrows follow Up/Down (default horizontal)
 *   data-ergo-tabs-activation="manual"      arrows move focus only (default automatic)
 *
 * Vertical also needs the `.ergo-tabs--vertical` class for its layout. Manual is for panels that
 * are expensive to select: under automatic, arrowing to the last tab selects every one on the way.
 */

const TAB_SELECTOR = 'a[href^="#"]';

/** Attributes this module writes, so teardown can restore exactly these. */
const MANAGED = [
	'role',
	'aria-orientation',
	'aria-selected',
	'aria-controls',
	'aria-labelledby',
	'aria-current',
	'tabindex',
	'hidden',
	'id'
];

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
 * Enhance a `.ergo-tabs` container into an ARIA tablist. Does nothing without a
 * `.ergo-tabs-list` holding `#` links. Tabs nested in a panel are left for their own call.
 *
 * @param {HTMLElement} container - the `.ergo-tabs` root
 * @param {{orientation?: 'horizontal'|'vertical', activation?: 'automatic'|'manual'}} [options]
 *   Overrides the data attributes on the container.
 * @returns {() => void} release function; restores the markup to its
 *   unenhanced state and is a no-op if called again.
 */
export function initTabs(container, options = {}) {
	const scope = container.closest('.ergo-tabs');
	const isOwn = (element) => element.closest('.ergo-tabs') === scope;
	const list = [...container.querySelectorAll('.ergo-tabs-list')].find(isOwn);
	const tabs = list ? [...list.querySelectorAll(TAB_SELECTOR)] : [];
	if (tabs.length === 0) return () => {};

	const orientation = options.orientation ?? container.dataset.ergoTabsOrientation ?? 'horizontal';
	const activation = options.activation ?? container.dataset.ergoTabsActivation ?? 'automatic';
	const vertical = orientation === 'vertical';

	const restorers = [remember(list)];

	// From the href, so panels need not follow the list or share its order. Compared as ids, not
	// used as a selector, where `#1st` throws and `#a.b` means something else.
	const withId = [...container.querySelectorAll('[id]')];
	const panels = tabs.map((tab) => {
		const id = tab.getAttribute('href').slice(1);
		return id ? withId.find((element) => element.id === id) : undefined;
	});

	list.setAttribute('role', 'tablist');
	if (vertical) list.setAttribute('aria-orientation', 'vertical');

	const group = `ergo-tabs-${(autoId += 1)}`;

	tabs.forEach((tab, index) => {
		const panel = panels[index];
		restorers.push(remember(tab));
		if (panel) restorers.push(remember(panel));

		// No listitem role: one between `tablist` and `tab` breaks both relationships (two
		// critical axe violations). The <li> stays because the unenhanced markup is a real list.
		const item = tab.closest('li');
		if (item?.parentElement === list) {
			restorers.push(remember(item));
			item.setAttribute('role', 'presentation');
		}

		if (!tab.id) tab.id = `${group}-tab-${index}`;
		tab.setAttribute('role', 'tab');
		if (panel) tab.setAttribute('aria-controls', panel.id);

		if (panel) {
			panel.setAttribute('role', 'tabpanel');
			panel.setAttribute('aria-labelledby', tab.id);
			// Otherwise a panel with nothing focusable in it is unreachable by keyboard.
			panel.setAttribute('tabindex', '0');
		}
	});

	// Selected at start: aria-current in the markup, then the URL fragment, then the first tab.
	const marked = tabs.findIndex((tab) => tab.hasAttribute('aria-current'));
	const linked = tabs.findIndex((tab) => tab.getAttribute('href') === window.location.hash);
	let selected = marked !== -1 ? marked : linked !== -1 ? linked : 0;

	function select(index) {
		selected = index;
		tabs.forEach((tab, i) => {
			const isSelected = i === index;
			tab.setAttribute('aria-selected', String(isSelected));
			// Roving tabindex: the tablist is one tab stop, not one per tab.
			tab.setAttribute('tabindex', isSelected ? '0' : '-1');
			// aria-selected replaces the markup's aria-current once the roles are live.
			tab.removeAttribute('aria-current');
			if (panels[i]) panels[i].hidden = !isSelected;
		});
	}

	function focusTab(index) {
		tabs[index].focus();
		if (activation === 'automatic') select(index);
		else tabs.forEach((tab, i) => tab.setAttribute('tabindex', i === index ? '0' : '-1'));
	}

	function onKeydown(event) {
		const index = tabs.indexOf(event.target);
		if (index === -1) return;

		const next = vertical ? 'ArrowDown' : 'ArrowRight';
		const previous = vertical ? 'ArrowUp' : 'ArrowLeft';

		switch (event.key) {
			case next:
				focusTab((index + 1) % tabs.length);
				break;
			case previous:
				focusTab((index - 1 + tabs.length) % tabs.length);
				break;
			case 'Home':
				focusTab(0);
				break;
			case 'End':
				focusTab(tabs.length - 1);
				break;
			case 'Enter':
			case ' ':
				if (activation === 'manual') select(index);
				else return;
				break;
			default:
				// Cross-axis arrows pass through, or a vertical tablist fights its container's scroll.
				return;
		}
		event.preventDefault();
	}

	function onClick(event) {
		const tab = event.target.closest(TAB_SELECTOR);
		if (!tab || !tabs.includes(tab)) return;
		// The href is the no-JS fallback; enhanced, a click only selects.
		event.preventDefault();
		select(tabs.indexOf(tab));
		tab.focus();
	}

	list.addEventListener('keydown', onKeydown);
	list.addEventListener('click', onClick);
	select(selected);

	let released = false;
	return () => {
		if (released) return;
		released = true;
		list.removeEventListener('keydown', onKeydown);
		list.removeEventListener('click', onClick);
		for (const restore of restorers) restore();
	};
}

/**
 * Enhance every `.ergo-tabs` in a root at once.
 *
 * @param {ParentNode} [root=document]
 * @returns {() => void} releases all of them.
 */
export function initAllTabs(root = document) {
	const releases = [...root.querySelectorAll('.ergo-tabs')].map((el) => initTabs(el));
	return () => releases.forEach((release) => release());
}
