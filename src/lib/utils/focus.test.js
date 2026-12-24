// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest';
import {
	getFocusableElements,
	getFirstFocusable,
	getLastFocusable,
	trapFocus,
	focusNext,
	focusPrevious
} from './focus.js';

function createContainer(...elements) {
	const container = document.createElement('div');
	for (const el of elements) {
		container.appendChild(el);
	}
	document.body.appendChild(container);
	return container;
}

function makeButton(label = 'btn') {
	const btn = document.createElement('button');
	btn.textContent = label;
	return btn;
}

function makeInput() {
	return document.createElement('input');
}

function makeLink(href = '#') {
	const a = document.createElement('a');
	a.href = href;
	a.textContent = 'link';
	return a;
}

describe('getFocusableElements', () => {
	afterEach(() => {
		document.body.innerHTML = '';
	});

	it('returns empty array for null container', () => {
		expect(getFocusableElements(null)).toEqual([]);
	});

	it('returns empty array for empty container', () => {
		const container = createContainer();
		expect(getFocusableElements(container)).toEqual([]);
		container.remove();
	});

	it('finds buttons, inputs, and links', () => {
		const container = createContainer(makeButton(), makeInput(), makeLink());
		expect(getFocusableElements(container)).toHaveLength(3);
	});

	it('finds contenteditable elements', () => {
		const div = document.createElement('div');
		div.setAttribute('contenteditable', 'true');
		const container = createContainer(div);
		expect(getFocusableElements(container)).toHaveLength(1);
	});

	it('finds elements with tabindex', () => {
		const div = document.createElement('div');
		div.tabIndex = 0;
		const container = createContainer(div);
		expect(getFocusableElements(container)).toHaveLength(1);
	});

	it('excludes disabled elements', () => {
		const btn = makeButton();
		btn.disabled = true;
		const container = createContainer(btn, makeButton());
		expect(getFocusableElements(container)).toHaveLength(1);
	});

	it('excludes elements inside inert subtrees', () => {
		const inertDiv = document.createElement('div');
		inertDiv.setAttribute('inert', '');
		inertDiv.appendChild(makeButton('inert-btn'));
		const container = createContainer(inertDiv, makeButton('visible-btn'));
		expect(getFocusableElements(container)).toHaveLength(1);
	});

	it('includes aria-disabled elements, which Tab still reaches', () => {
		const btn = makeButton();
		btn.setAttribute('aria-disabled', 'true');
		const container = createContainer(btn, makeButton());
		expect(getFocusableElements(container)).toHaveLength(2);
	});

	it('includes aria-hidden elements, which Tab still reaches', () => {
		const btn = makeButton();
		btn.setAttribute('aria-hidden', 'true');
		const container = createContainer(btn, makeButton());
		expect(getFocusableElements(container)).toHaveLength(2);
	});

	it('excludes elements with hidden attribute', () => {
		const btn = makeButton();
		btn.hidden = true;
		const container = createContainer(btn, makeButton());
		expect(getFocusableElements(container)).toHaveLength(1);
	});

	it('excludes elements inside hidden ancestor', () => {
		const hiddenDiv = document.createElement('div');
		hiddenDiv.hidden = true;
		hiddenDiv.appendChild(makeButton('hidden-btn'));
		const container = createContainer(hiddenDiv, makeButton('visible-btn'));
		expect(getFocusableElements(container)).toHaveLength(1);
	});

	it('excludes tabindex=-1 elements', () => {
		const div = document.createElement('div');
		div.tabIndex = -1;
		const container = createContainer(div, makeButton());
		expect(getFocusableElements(container)).toHaveLength(1);
	});

	it('returns elements in DOM order', () => {
		const btn1 = makeButton('first');
		const btn2 = makeButton('second');
		const btn3 = makeButton('third');
		const container = createContainer(btn1, btn2, btn3);
		const result = getFocusableElements(container);
		expect(result[0]).toBe(btn1);
		expect(result[1]).toBe(btn2);
		expect(result[2]).toBe(btn3);
	});

	it('orders positive tabindex ahead of DOM order', () => {
		const second = makeButton('tabindex 2');
		second.tabIndex = 2;
		const natural = makeButton('natural');
		const first = makeButton('tabindex 1');
		first.tabIndex = 1;

		const container = createContainer(second, natural, first);
		const result = getFocusableElements(container);

		// Sequential focus order, not DOM order: 1, then 2, then everything at 0.
		expect(result).toEqual([first, second, natural]);
	});

	it('keeps DOM order among equal tabindex values', () => {
		const a = makeButton('a');
		const b = makeButton('b');
		const c = makeButton('c');
		a.tabIndex = 3;
		c.tabIndex = 3;
		const container = createContainer(a, b, c);

		expect(getFocusableElements(container)).toEqual([a, c, b]);
	});

	it('includes iframe — a route out of an otherwise sound trap', () => {
		const btn = makeButton();
		const frame = document.createElement('iframe');
		const container = createContainer(btn, frame);

		expect(getFocusableElements(container)).toContain(frame);
	});
});

describe('getFirstFocusable', () => {
	afterEach(() => {
		document.body.innerHTML = '';
	});

	it('returns null for empty container', () => {
		const container = createContainer();
		expect(getFirstFocusable(container)).toBeNull();
	});

	it('returns the first focusable element', () => {
		const btn1 = makeButton('first');
		const btn2 = makeButton('second');
		const container = createContainer(btn1, btn2);
		expect(getFirstFocusable(container)).toBe(btn1);
	});
});

describe('getLastFocusable', () => {
	afterEach(() => {
		document.body.innerHTML = '';
	});

	it('returns null for empty container', () => {
		const container = createContainer();
		expect(getLastFocusable(container)).toBeNull();
	});

	it('returns the last focusable element', () => {
		const btn1 = makeButton('first');
		const btn2 = makeButton('last');
		const container = createContainer(btn1, btn2);
		expect(getLastFocusable(container)).toBe(btn2);
	});
});

describe('trapFocus', () => {
	afterEach(() => {
		document.body.innerHTML = '';
	});

	it('returns a cleanup function', () => {
		const container = createContainer(makeButton());
		const cleanup = trapFocus(container);
		expect(typeof cleanup).toBe('function');
		cleanup();
	});

	it('auto-focuses the first element by default', () => {
		const btn = makeButton();
		const container = createContainer(btn);
		const cleanup = trapFocus(container);
		expect(document.activeElement).toBe(btn);
		cleanup();
	});

	it('focuses initialFocus option when provided', () => {
		const btn1 = makeButton('first');
		const btn2 = makeButton('second');
		const container = createContainer(btn1, btn2);
		const cleanup = trapFocus(container, { initialFocus: btn2 });
		expect(document.activeElement).toBe(btn2);
		cleanup();
	});

	it('does not auto-focus when autoFocus is false', () => {
		const btn = makeButton();
		const container = createContainer(btn);
		const cleanup = trapFocus(container, { autoFocus: false });
		expect(document.activeElement).not.toBe(btn);
		cleanup();
	});

	it('wraps Tab from last element to first', () => {
		const btn1 = makeButton('first');
		const btn2 = makeButton('last');
		const container = createContainer(btn1, btn2);
		const cleanup = trapFocus(container);

		btn2.focus();
		expect(document.activeElement).toBe(btn2);

		const event = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true });
		Object.defineProperty(event, 'shiftKey', { value: false });
		container.dispatchEvent(event);
		expect(document.activeElement).toBe(btn1);
		cleanup();
	});

	it('wraps Shift+Tab from first element to last', () => {
		const btn1 = makeButton('first');
		const btn2 = makeButton('last');
		const container = createContainer(btn1, btn2);
		const cleanup = trapFocus(container);

		btn1.focus();
		expect(document.activeElement).toBe(btn1);

		const event = new KeyboardEvent('keydown', {
			key: 'Tab',
			shiftKey: true,
			bubbles: true
		});
		container.dispatchEvent(event);
		expect(document.activeElement).toBe(btn2);
		cleanup();
	});

	it('restores focus to previously focused element on cleanup', () => {
		const outerBtn = document.createElement('button');
		outerBtn.textContent = 'outer';
		document.body.appendChild(outerBtn);
		outerBtn.focus();

		const container = createContainer(makeButton());
		const cleanup = trapFocus(container);
		expect(document.activeElement).not.toBe(outerBtn);

		cleanup();
		expect(document.activeElement).toBe(outerBtn);
	});

	// Focus has already left in these, so a keydown listener on the container would hear nothing.
	it('still traps Tab after focus has left the container', () => {
		const outerBtn = document.createElement('button');
		document.body.appendChild(outerBtn);

		const btn1 = makeButton('first');
		const btn2 = makeButton('last');
		const container = createContainer(btn1, btn2);
		const cleanup = trapFocus(container, { autoFocus: false });

		// activeElement is faked so the focusin redirect never runs: this tests the keydown half.
		Object.defineProperty(document, 'activeElement', {
			value: outerBtn,
			configurable: true
		});

		const event = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true });
		document.dispatchEvent(event);

		delete document.activeElement;
		expect(document.activeElement).toBe(btn1);
		cleanup();
	});

	it('Shift+Tab from outside re-enters at the last element', () => {
		const outerBtn = document.createElement('button');
		document.body.appendChild(outerBtn);

		const btn1 = makeButton('first');
		const btn2 = makeButton('last');
		const container = createContainer(btn1, btn2);
		const cleanup = trapFocus(container, { autoFocus: false });

		Object.defineProperty(document, 'activeElement', {
			value: outerBtn,
			configurable: true
		});

		document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', shiftKey: true }));

		delete document.activeElement;
		expect(document.activeElement).toBe(btn2);
		cleanup();
	});

	it('pulls focus back when it lands outside the container', () => {
		const outerBtn = document.createElement('button');
		document.body.appendChild(outerBtn);

		const btn1 = makeButton('first');
		const btn2 = makeButton('second');
		const container = createContainer(btn1, btn2);
		const cleanup = trapFocus(container);

		btn2.focus();
		expect(document.activeElement).toBe(btn2);

		// A click on the page behind the dialog, an iframe, a stray .focus().
		outerBtn.focus();

		// Returns to where it was inside, not to the top of the container.
		expect(document.activeElement).toBe(btn2);
		cleanup();
	});

	it('does not fight focus moves within the container', () => {
		const btn1 = makeButton('first');
		const btn2 = makeButton('second');
		const container = createContainer(btn1, btn2);
		const cleanup = trapFocus(container);

		btn2.focus();
		expect(document.activeElement).toBe(btn2);
		btn1.focus();
		expect(document.activeElement).toBe(btn1);
		cleanup();
	});

	it('stops trapping once released', () => {
		const outerBtn = document.createElement('button');
		document.body.appendChild(outerBtn);

		const container = createContainer(makeButton());
		const cleanup = trapFocus(container);
		cleanup();

		// Would be dragged straight back in if either listener survived release.
		outerBtn.focus();
		expect(document.activeElement).toBe(outerBtn);
	});
});

describe('focusNext', () => {
	afterEach(() => {
		document.body.innerHTML = '';
	});

	it('advances focus to next element', () => {
		const btn1 = makeButton('first');
		const btn2 = makeButton('second');
		const container = createContainer(btn1, btn2);
		btn1.focus();
		focusNext(container);
		expect(document.activeElement).toBe(btn2);
	});

	it('wraps around to first element at end', () => {
		const btn1 = makeButton('first');
		const btn2 = makeButton('last');
		const container = createContainer(btn1, btn2);
		btn2.focus();
		focusNext(container);
		expect(document.activeElement).toBe(btn1);
	});

	it('stays at end when wrap=false', () => {
		const btn1 = makeButton('first');
		const btn2 = makeButton('last');
		const container = createContainer(btn1, btn2);
		btn2.focus();
		focusNext(container, false);
		expect(document.activeElement).toBe(btn2);
	});
});

describe('focusPrevious', () => {
	afterEach(() => {
		document.body.innerHTML = '';
	});

	it('retreats focus to previous element', () => {
		const btn1 = makeButton('first');
		const btn2 = makeButton('second');
		const container = createContainer(btn1, btn2);
		btn2.focus();
		focusPrevious(container);
		expect(document.activeElement).toBe(btn1);
	});

	it('wraps around to last element at start', () => {
		const btn1 = makeButton('first');
		const btn2 = makeButton('last');
		const container = createContainer(btn1, btn2);
		btn1.focus();
		focusPrevious(container);
		expect(document.activeElement).toBe(btn2);
	});

	it('stays at start when wrap=false', () => {
		const btn1 = makeButton('first');
		const btn2 = makeButton('last');
		const container = createContainer(btn1, btn2);
		btn1.focus();
		focusPrevious(container, false);
		expect(document.activeElement).toBe(btn1);
	});
});
