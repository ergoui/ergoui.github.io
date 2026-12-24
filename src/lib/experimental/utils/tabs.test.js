// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest';
import { initAllTabs, initTabs } from './tabs.js';

/** The unenhanced markup: a list of links to sections, usable on its own. */
function build({ orientation, activation, current } = {}) {
	const root = document.createElement('div');
	root.className = 'ergo-tabs';
	if (orientation) root.dataset.ergoTabsOrientation = orientation;
	if (activation) root.dataset.ergoTabsActivation = activation;

	root.innerHTML = `
		<ul class="ergo-tabs-list">
			<li><a href="#p-one"${current === 0 ? ' aria-current="page"' : ''}>One</a></li>
			<li><a href="#p-two"${current === 1 ? ' aria-current="page"' : ''}>Two</a></li>
			<li><a href="#p-three"${current === 2 ? ' aria-current="page"' : ''}>Three</a></li>
		</ul>
		<section class="ergo-tabs-panel" id="p-one">First</section>
		<section class="ergo-tabs-panel" id="p-two">Second</section>
		<section class="ergo-tabs-panel" id="p-three">Third</section>
	`;
	document.body.appendChild(root);
	return root;
}

const tabs = (root) => [...root.querySelectorAll('.ergo-tabs-list a')];
const panels = (root) => [...root.querySelectorAll('.ergo-tabs-panel')];

function press(el, key) {
	el.dispatchEvent(new window.KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
}

afterEach(() => {
	document.body.innerHTML = '';
});

describe('initTabs — enhancement', () => {
	// A static role="tab" promises a keyboard model nothing provides.
	it('leaves unenhanced markup free of tab roles', () => {
		const root = build();
		expect(root.querySelector('[role="tablist"]')).toBeNull();
		expect(root.querySelector('[role="tab"]')).toBeNull();
		expect(root.querySelector('[role="tabpanel"]')).toBeNull();
		expect(panels(root).every((p) => !p.hidden)).toBe(true);
	});

	it('applies the APG roles and relationships', () => {
		const root = build();
		initTabs(root);

		expect(root.querySelector('.ergo-tabs-list').getAttribute('role')).toBe('tablist');
		for (const [i, tab] of tabs(root).entries()) {
			expect(tab.getAttribute('role')).toBe('tab');
			expect(tab.id, 'a tab needs an id for aria-labelledby to point back at').toBeTruthy();
			expect(tab.getAttribute('aria-controls')).toBe(panels(root)[i].id);
			expect(panels(root)[i].getAttribute('role')).toBe('tabpanel');
			expect(panels(root)[i].getAttribute('aria-labelledby')).toBe(tab.id);
		}
	});

	// A listitem between `tablist` and `tab` breaks both relationships (two critical axe violations).
	it('flattens the list items out of the accessibility tree', () => {
		const root = build();
		initTabs(root);

		const items = [...root.querySelectorAll('.ergo-tabs-list li')];
		expect(items).toHaveLength(3);
		for (const item of items) expect(item.getAttribute('role')).toBe('presentation');
	});

	it('shows exactly one panel and marks exactly one tab selected', () => {
		const root = build();
		initTabs(root);

		expect(panels(root).filter((p) => !p.hidden)).toHaveLength(1);
		expect(tabs(root).filter((t) => t.getAttribute('aria-selected') === 'true')).toHaveLength(1);
		expect(panels(root)[0].hidden).toBe(false);
	});

	// Roving tabindex: one tab stop for the tablist, and the arrows for the rest.
	it('gives the tablist a single tab stop', () => {
		const root = build();
		initTabs(root);

		expect(tabs(root).map((t) => t.tabIndex)).toEqual([0, -1, -1]);
	});

	it('makes each panel focusable so its content is reachable', () => {
		const root = build();
		initTabs(root);
		// Otherwise a panel with nothing focusable in it is unreachable by keyboard.
		expect(panels(root)[0].tabIndex).toBe(0);
	});

	it('honours aria-current as the initial selection', () => {
		const root = build({ current: 2 });
		initTabs(root);

		expect(tabs(root)[2].getAttribute('aria-selected')).toBe('true');
		expect(panels(root)[2].hidden).toBe(false);
		expect(panels(root)[0].hidden).toBe(true);
	});
});

describe('initTabs — keyboard', () => {
	it('moves selection with ArrowRight and ArrowLeft', () => {
		const root = build();
		initTabs(root);

		tabs(root)[0].focus();
		press(tabs(root)[0], 'ArrowRight');
		expect(document.activeElement).toBe(tabs(root)[1]);
		expect(tabs(root)[1].getAttribute('aria-selected')).toBe('true');

		press(tabs(root)[1], 'ArrowLeft');
		expect(document.activeElement).toBe(tabs(root)[0]);
	});

	it('wraps at both ends', () => {
		const root = build();
		initTabs(root);

		tabs(root)[0].focus();
		press(tabs(root)[0], 'ArrowLeft');
		expect(document.activeElement, 'ArrowLeft from the first tab wraps to the last').toBe(
			tabs(root)[2]
		);

		press(tabs(root)[2], 'ArrowRight');
		expect(document.activeElement).toBe(tabs(root)[0]);
	});

	it('supports Home and End', () => {
		const root = build();
		initTabs(root);

		tabs(root)[1].focus();
		press(tabs(root)[1], 'End');
		expect(document.activeElement).toBe(tabs(root)[2]);
		press(tabs(root)[2], 'Home');
		expect(document.activeElement).toBe(tabs(root)[0]);
	});

	it('uses the vertical arrows when the tablist is vertical', () => {
		const root = build({ orientation: 'vertical' });
		initTabs(root);

		expect(root.querySelector('.ergo-tabs-list').getAttribute('aria-orientation')).toBe('vertical');

		tabs(root)[0].focus();
		press(tabs(root)[0], 'ArrowDown');
		expect(document.activeElement).toBe(tabs(root)[1]);

		// Cross-axis arrows must not move it, or a vertical tablist fights its container's scroll.
		press(tabs(root)[1], 'ArrowRight');
		expect(document.activeElement).toBe(tabs(root)[1]);
	});

	it('keeps the roving tab stop on whichever tab is selected', () => {
		const root = build();
		initTabs(root);

		tabs(root)[0].focus();
		press(tabs(root)[0], 'ArrowRight');
		expect(tabs(root).map((t) => t.tabIndex)).toEqual([-1, 0, -1]);
	});
});

describe('initTabs — manual activation', () => {
	it('moves focus without selecting, then selects on Enter', () => {
		const root = build({ activation: 'manual' });
		initTabs(root);

		tabs(root)[0].focus();
		press(tabs(root)[0], 'ArrowRight');

		expect(document.activeElement).toBe(tabs(root)[1]);
		expect(tabs(root)[1].getAttribute('aria-selected'), 'focus must not select').toBe('false');
		expect(panels(root)[0].hidden).toBe(false);

		press(tabs(root)[1], 'Enter');
		expect(tabs(root)[1].getAttribute('aria-selected')).toBe('true');
		expect(panels(root)[1].hidden).toBe(false);
	});

	it('also selects on Space', () => {
		const root = build({ activation: 'manual' });
		initTabs(root);

		tabs(root)[0].focus();
		press(tabs(root)[0], 'ArrowRight');
		press(tabs(root)[1], ' ');
		expect(tabs(root)[1].getAttribute('aria-selected')).toBe('true');
	});
});

describe('initTabs — pointer', () => {
	it('selects on click without navigating', () => {
		const root = build();
		initTabs(root);

		const event = new window.MouseEvent('click', { bubbles: true, cancelable: true });
		tabs(root)[2].dispatchEvent(event);

		expect(tabs(root)[2].getAttribute('aria-selected')).toBe('true');
		expect(panels(root)[2].hidden).toBe(false);
		expect(event.defaultPrevented, 'the href is the no-JS fallback, not a navigation').toBe(true);
	});
});

describe('initTabs — teardown', () => {
	// Restores rather than strips: the markup before init is the no-JS fallback.
	it('returns the markup to its unenhanced state', () => {
		const root = build();
		const before = root.innerHTML;
		const release = initTabs(root);
		release();

		expect(root.querySelector('[role="tablist"]')).toBeNull();
		expect(root.querySelector('[role="tab"]')).toBeNull();
		expect(root.querySelector('[role="tabpanel"]')).toBeNull();
		expect(
			panels(root).every((p) => !p.hidden),
			'every panel must be visible again'
		).toBe(true);
		expect(root.innerHTML).toBe(before);
	});

	it('stops responding to the keyboard after release', () => {
		const root = build();
		const release = initTabs(root);
		tabs(root)[0].focus();
		release();

		press(tabs(root)[0], 'ArrowRight');
		expect(document.activeElement).toBe(tabs(root)[0]);
	});

	it('is safe to release twice', () => {
		const root = build();
		const release = initTabs(root);
		release();
		expect(() => release()).not.toThrow();
	});
});

describe('initTabs — nested tabs', () => {
	const NESTED = `
		<div class="ergo-tabs" id="outer">
			<ul class="ergo-tabs-list"><li><a href="#a">A</a></li><li><a href="#b">B</a></li></ul>
			<section class="ergo-tabs-panel" id="a">
				<div class="ergo-tabs" id="inner">
					<ul class="ergo-tabs-list"><li><a href="#x">X</a></li><li><a href="#y">Y</a></li></ul>
					<section class="ergo-tabs-panel" id="x">x</section>
					<section class="ergo-tabs-panel" id="y">y</section>
				</div>
			</section>
			<section class="ergo-tabs-panel" id="b">b</section>
		</div>`;
	const $ = (id) => document.getElementById(id);
	const visible = () => ['a', 'b', 'x', 'y'].filter((id) => !$(id).hidden).join(' ');

	it('leaves the tabs inside a panel alone', () => {
		document.body.innerHTML = NESTED;
		const inner = $('inner').outerHTML;
		initTabs($('outer'));
		expect($('inner').outerHTML).toBe(inner);
		expect(visible()).toBe('a x y');
	});

	it('works at both levels, each on its own, and releases both', () => {
		document.body.innerHTML = NESTED;
		const before = document.body.innerHTML;
		const release = initAllTabs();
		expect(visible()).toBe('a x');

		const [x, y] = $('inner').querySelectorAll('a');
		x.focus();
		press(x, 'ArrowRight');
		expect(document.activeElement).toBe(y);
		expect(visible()).toBe('a y');

		$('outer').querySelector('a[href="#b"]').click();
		expect(visible()).toBe('b y');

		release();
		expect(document.body.innerHTML).toBe(before);
	});
});

describe('initTabs — panel ids', () => {
	it.each(['1st', 'a.b', 'a:b'])('finds the panel with the id "%s"', (id) => {
		document.body.innerHTML = `<div class="ergo-tabs">
			<ul class="ergo-tabs-list"><li><a href="#${id}">A</a></li></ul>
			<section class="ergo-tabs-panel" id="${id}">a</section>
		</div>`;
		initTabs(document.querySelector('.ergo-tabs'));
		expect(document.getElementById(id).getAttribute('role')).toBe('tabpanel');
		expect(document.querySelector('a').getAttribute('aria-controls')).toBe(id);
	});

	it('takes a bare "#" as a tab without a panel', () => {
		document.body.innerHTML = `<div class="ergo-tabs">
			<ul class="ergo-tabs-list"><li><a href="#">A</a></li></ul>
		</div>`;
		initTabs(document.querySelector('.ergo-tabs'));
		expect(document.querySelector('a').hasAttribute('aria-controls')).toBe(false);
	});
});
