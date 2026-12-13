// @vitest-environment jsdom
import { describe, it, expect, afterEach, beforeAll } from 'vitest';
import { initDropdown } from './dropdown.js';

/*
 * jsdom has no Popover API. This stub keeps the platform's timing, which the focus tests rely
 * on: `beforetoggle` at once, `toggle` a task later, after a click outside has moved focus.
 * It also shows the popover while open, since jsdom focuses only what is rendered.
 * e2e/contracts.test.js runs the real thing in Chromium and WebKit.
 */
beforeAll(() => {
	const shown = document.createElement('style');
	shown.textContent = '[popover][data-stub-open] { display: block; }';
	document.head.appendChild(shown);
	const fire = (el, type, newState) => {
		const event = new window.Event(type);
		event.newState = newState;
		el.dispatchEvent(event);
	};
	window.HTMLElement.prototype.showPopover = function (options) {
		if (this.popoverOpen) return;
		fire(this, 'beforetoggle', 'open');
		this.popoverOpen = true;
		this.toggleAttribute('data-stub-open', true);
		this.popoverSource = options?.source ?? null;
		setTimeout(() => fire(this, 'toggle', 'open'));
	};
	window.HTMLElement.prototype.hidePopover = function () {
		if (!this.popoverOpen) return;
		fire(this, 'beforetoggle', 'closed');
		this.popoverOpen = false;
		this.removeAttribute('data-stub-open');
		setTimeout(() => fire(this, 'toggle', 'closed'));
	};
});

/** Lets a queued `toggle` arrive. */
const settle = () => new Promise((resolve) => setTimeout(resolve));

/** The unenhanced markup: a button and a popover list. It works without the script. */
function build({ disabled = false } = {}) {
	const root = document.createElement('div');
	root.innerHTML = `
		<button type="button" popovertarget="menu">Actions</button>
		<div id="menu" popover class="ergo-dropdown">
			<ul>
				<li><button type="button">Duplicate</button></li>
				<li><button type="button"${disabled ? ' disabled' : ''}>Rename</button></li>
				<li><hr /></li>
				<li><a href="#archive">Archive</a></li>
				<li><button type="button">Delete</button></li>
			</ul>
		</div>
		<button type="button" id="after">After</button>
	`;
	document.body.appendChild(root);
	return {
		root,
		trigger: root.querySelector('[popovertarget]'),
		popover: root.querySelector('[popover]'),
		menu: root.querySelector('ul'),
		items: () => [...root.querySelectorAll('[role="menuitem"]')],
		after: root.querySelector('#after')
	};
}

function press(el, key) {
	el.dispatchEvent(new window.KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
}

afterEach(() => {
	document.body.innerHTML = '';
});

describe('initDropdown — enhancement', () => {
	/*
	 * Unenhanced, it is a disclosure: the platform opens it, and Tab reaches
	 * the items. role="menu" would promise arrow keys nothing implements.
	 */
	it('leaves unenhanced markup free of menu roles', () => {
		const { root } = build();
		expect(root.querySelector('[role]')).toBeNull();
		expect(root.querySelector('[aria-haspopup]')).toBeNull();
	});

	it('applies the APG menu button roles and relationships', () => {
		const { trigger, menu, items } = build();
		initDropdown(document.getElementById('menu'));

		expect(trigger.getAttribute('aria-haspopup')).toBe('menu');
		expect(trigger.getAttribute('aria-expanded')).toBe('false');
		expect(menu.getAttribute('role')).toBe('menu');
		expect(menu.getAttribute('aria-labelledby')).toBe(trigger.id);
		expect(document.getElementById(trigger.id)).toBe(trigger);
		expect(items().map((i) => i.textContent)).toEqual(['Duplicate', 'Rename', 'Archive', 'Delete']);
		expect(items().every((i) => i.getAttribute('tabindex') === '-1')).toBe(true);
	});

	// A listitem between `menu` and `menuitem` breaks the relationship. The <hr> keeps its role.
	it('takes the list items out of the tree and leaves the separator', () => {
		const { menu } = build();
		initDropdown(document.getElementById('menu'));
		const lis = [...menu.querySelectorAll(':scope > li')];
		expect(lis.every((li) => li.getAttribute('role') === 'none')).toBe(true);
		expect(menu.querySelector('hr').hasAttribute('role')).toBe(false);
	});

	it('skips a disabled button, which cannot take focus', () => {
		const { items } = build({ disabled: true });
		initDropdown(document.getElementById('menu'));
		expect(items().map((i) => i.textContent)).toEqual(['Duplicate', 'Archive', 'Delete']);
	});

	it('does nothing without a trigger or without items', () => {
		const lone = document.createElement('div');
		lone.id = 'lone';
		lone.innerHTML = '<ul><li><button>One</button></li></ul>';
		document.body.appendChild(lone);
		const release = initDropdown(lone);
		expect(lone.querySelector('[role]')).toBeNull();
		expect(() => release()).not.toThrow();
	});
});

describe('initDropdown — opening and closing', () => {
	it('ArrowDown on the trigger opens it, anchored to the trigger, on the first item', async () => {
		const { trigger, popover, items } = build();
		initDropdown(popover);
		trigger.focus();
		press(trigger, 'ArrowDown');
		await settle();
		expect(popover.popoverOpen).toBe(true);
		expect(popover.popoverSource).toBe(trigger);
		expect(document.activeElement).toBe(items()[0]);
		expect(trigger.getAttribute('aria-expanded')).toBe('true');
	});

	it('ArrowUp on the trigger opens it on the last item', async () => {
		const { trigger, popover, items } = build();
		initDropdown(popover);
		press(trigger, 'ArrowUp');
		await settle();
		expect(document.activeElement).toBe(items().at(-1));
	});

	// Opened by the platform (a click, Enter or Space on the popovertarget button).
	it('focuses the first item however it was opened', async () => {
		const { popover, items } = build();
		initDropdown(popover);
		popover.showPopover();
		await settle();
		expect(document.activeElement).toBe(items()[0]);
	});

	it('choosing an item closes the menu and returns focus to the trigger', async () => {
		const { trigger, popover, items } = build();
		initDropdown(popover);
		press(trigger, 'ArrowDown');
		await settle();
		items()[0].click();
		await settle();
		expect(popover.popoverOpen).toBe(false);
		expect(trigger.getAttribute('aria-expanded')).toBe('false');
		expect(document.activeElement).toBe(trigger);
	});

	it('Tab out of the menu closes it, and focus stays where Tab put it', async () => {
		const { popover, items, after } = build();
		initDropdown(popover);
		popover.showPopover();
		await settle();
		items()[0].dispatchEvent(
			new window.FocusEvent('focusout', { bubbles: true, relatedTarget: after })
		);
		after.focus();
		await settle();
		expect(popover.popoverOpen).toBe(false);
		expect(document.activeElement).toBe(after);
	});

	it('moving between items does not close it', async () => {
		const { popover, items } = build();
		initDropdown(popover);
		popover.showPopover();
		await settle();
		items()[0].dispatchEvent(
			new window.FocusEvent('focusout', { bubbles: true, relatedTarget: items()[1] })
		);
		expect(popover.popoverOpen).toBe(true);
	});

	/*
	 * Light dismiss by a click on another control: the platform hides the menu with focus still in
	 * it, the click focuses the control, and only then does `toggle` arrive.
	 */
	it('does not take focus back from a control that took it', async () => {
		const { trigger, popover, items, after } = build();
		initDropdown(popover);
		popover.showPopover();
		await settle();
		expect(document.activeElement, 'precondition: focus is in the menu').toBe(items()[0]);
		popover.hidePopover();
		after.focus();
		await settle();
		expect(document.activeElement).toBe(after);
		expect(document.activeElement).not.toBe(trigger);
	});
});

describe('initDropdown — keyboard', () => {
	async function opened() {
		const parts = build();
		initDropdown(parts.popover);
		parts.popover.showPopover();
		await settle();
		return parts;
	}

	it('arrow keys move through the items and wrap at both ends', async () => {
		const { menu, items } = await opened();
		press(menu.querySelector(':focus'), 'ArrowDown');
		expect(document.activeElement).toBe(items()[1]);
		press(document.activeElement, 'ArrowUp');
		press(document.activeElement, 'ArrowUp');
		expect(document.activeElement).toBe(items().at(-1));
		press(document.activeElement, 'ArrowDown');
		expect(document.activeElement).toBe(items()[0]);
	});

	it('Home and End go to the first and last items', async () => {
		const { items } = await opened();
		press(document.activeElement, 'End');
		expect(document.activeElement).toBe(items().at(-1));
		press(document.activeElement, 'Home');
		expect(document.activeElement).toBe(items()[0]);
	});

	it('a letter jumps to the next item starting with it, and cycles', async () => {
		const { items } = await opened();
		press(document.activeElement, 'd');
		// From Duplicate, the next item starting with d is Delete.
		expect(document.activeElement).toBe(items()[3]);
		press(document.activeElement, 'D');
		expect(document.activeElement).toBe(items()[0]);
		press(document.activeElement, 'a');
		expect(document.activeElement).toBe(items()[2]);
	});

	it('a letter no item starts with is left alone', async () => {
		await opened();
		const before = document.activeElement;
		const event = new window.KeyboardEvent('keydown', {
			key: 'z',
			bubbles: true,
			cancelable: true
		});
		before.dispatchEvent(event);
		expect(document.activeElement).toBe(before);
		expect(event.defaultPrevented).toBe(false);
	});

	// A button activates on Space by itself; a link does not, and a menuitem must.
	it('Space activates a link item', async () => {
		const { popover, items } = await opened();
		const link = items()[2];
		let clicked = 0;
		link.addEventListener('click', (e) => {
			e.preventDefault();
			clicked += 1;
		});
		link.focus();
		press(link, ' ');
		expect(clicked).toBe(1);
		expect(popover.popoverOpen).toBe(false);
	});
});

describe('initDropdown — release', () => {
	it('restores the unenhanced markup exactly', () => {
		const { root, popover } = build();
		const before = root.innerHTML;
		const release = initDropdown(popover);
		expect(root.innerHTML).not.toBe(before);
		release();
		expect(root.innerHTML).toBe(before);
	});

	it('stops handling keys, and is a no-op the second time', () => {
		const { trigger, popover } = build();
		const release = initDropdown(popover);
		release();
		press(trigger, 'ArrowDown');
		expect(popover.popoverOpen).toBeFalsy();
		expect(() => release()).not.toThrow();
	});
});
