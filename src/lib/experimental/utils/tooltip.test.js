// @vitest-environment jsdom
import { describe, it, expect, afterEach, beforeAll, beforeEach, vi } from 'vitest';
import { initTooltips } from './tooltip.js';

/*
 * jsdom has neither `interestfor` nor the Popover API, so this is the path a
 * browser without `interestfor` takes. The stand-in records what was shown
 * and from which source; the contracts run both paths in real engines.
 */
beforeAll(() => {
	window.HTMLElement.prototype.showPopover = function (options) {
		this.popoverOpen = true;
		this.popoverSource = options?.source ?? null;
	};
	window.HTMLElement.prototype.hidePopover = function () {
		this.popoverOpen = false;
	};
});

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
	vi.useRealTimers();
	document.body.innerHTML = '';
});

function build() {
	document.body.innerHTML = `
		<button interestfor="save-tip" aria-describedby="save-tip">Save</button>
		<div id="save-tip" popover="hint" role="tooltip" class="ergo-tooltip">Saves a copy</div>
		<a href="#help" interestfor="help-tip" aria-describedby="help-tip">Help</a>
		<div id="help-tip" popover="hint" role="tooltip" class="ergo-tooltip">Opens the guide</div>
		<button interestfor="not-a-tooltip">Other</button>
		<div id="not-a-tooltip" popover>Something else</div>
	`;
	const $ = (selector) => document.querySelector(selector);
	return {
		save: $('[interestfor="save-tip"]'),
		saveTip: $('#save-tip'),
		help: $('[interestfor="help-tip"]'),
		helpTip: $('#help-tip'),
		other: $('[interestfor="not-a-tooltip"]'),
		otherTip: $('#not-a-tooltip')
	};
}

const pointer = (el, type, pointerType = 'mouse') => {
	const event = new window.Event(type);
	event.pointerType = pointerType;
	el.dispatchEvent(event);
};
const focus = (el, type) => el.dispatchEvent(new window.FocusEvent(type, { bubbles: true }));
const escape = () => {
	const event = new window.KeyboardEvent('keydown', {
		key: 'Escape',
		bubbles: true,
		cancelable: true
	});
	document.body.dispatchEvent(event);
	return event;
};

describe('initTooltips — showing', () => {
	it('shows after half a second of hover, anchored to the trigger', () => {
		const { save, saveTip } = build();
		initTooltips();
		pointer(save, 'pointerenter');
		vi.advanceTimersByTime(499);
		expect(saveTip.popoverOpen).toBeFalsy();
		vi.advanceTimersByTime(1);
		expect(saveTip.popoverOpen).toBe(true);
		expect(saveTip.popoverSource).toBe(save);
	});

	it('does not flash when the pointer only passes over', () => {
		const { save, saveTip } = build();
		initTooltips();
		pointer(save, 'pointerenter');
		vi.advanceTimersByTime(200);
		pointer(save, 'pointerleave');
		vi.advanceTimersByTime(1000);
		expect(saveTip.popoverOpen).toBeFalsy();
	});

	it('shows on focus as it does on hover', () => {
		const { help, helpTip } = build();
		initTooltips();
		focus(help, 'focusin');
		vi.advanceTimersByTime(500);
		expect(helpTip.popoverOpen).toBe(true);
	});

	// Touch has no hover; a tap is not interest in a description.
	it('ignores a touch pointer', () => {
		const { save, saveTip } = build();
		initTooltips();
		pointer(save, 'pointerenter', 'touch');
		vi.advanceTimersByTime(1000);
		expect(saveTip.popoverOpen).toBeFalsy();
	});

	it('shows one hint at a time', () => {
		const { save, saveTip, help, helpTip } = build();
		initTooltips();
		pointer(save, 'pointerenter');
		vi.advanceTimersByTime(500);
		pointer(save, 'pointerleave');
		pointer(help, 'pointerenter');
		vi.advanceTimersByTime(500);
		expect(helpTip.popoverOpen).toBe(true);
		expect(saveTip.popoverOpen).toBe(false);
	});

	it('leaves a popover that is not an ergo-tooltip alone', () => {
		const { other, otherTip } = build();
		initTooltips();
		pointer(other, 'pointerenter');
		vi.advanceTimersByTime(1000);
		expect(otherTip.popoverOpen).toBeFalsy();
	});
});

describe('initTooltips — staying and going (WCAG 1.4.13)', () => {
	function shown() {
		const parts = build();
		initTooltips();
		pointer(parts.save, 'pointerenter');
		vi.advanceTimersByTime(500);
		return parts;
	}

	it('hides a quarter of a second after the pointer leaves', () => {
		const { save, saveTip } = shown();
		pointer(save, 'pointerleave');
		vi.advanceTimersByTime(249);
		expect(saveTip.popoverOpen).toBe(true);
		vi.advanceTimersByTime(1);
		expect(saveTip.popoverOpen).toBe(false);
	});

	it('stays while the pointer moves onto it (hoverable)', () => {
		const { save, saveTip } = shown();
		pointer(save, 'pointerleave');
		vi.advanceTimersByTime(100);
		pointer(saveTip, 'pointerenter');
		vi.advanceTimersByTime(1000);
		expect(saveTip.popoverOpen).toBe(true);
		pointer(saveTip, 'pointerleave');
		vi.advanceTimersByTime(250);
		expect(saveTip.popoverOpen).toBe(false);
	});

	it('Esc hides it at once, and that press does nothing else (dismissible)', () => {
		const { saveTip } = shown();
		const event = escape();
		expect(saveTip.popoverOpen).toBe(false);
		expect(event.defaultPrevented).toBe(true);
	});

	it('Esc with no hint showing is left for whatever else wants it', () => {
		build();
		initTooltips();
		expect(escape().defaultPrevented).toBe(false);
	});

	it('hides when focus leaves', () => {
		const { help, helpTip } = build();
		initTooltips();
		focus(help, 'focusin');
		vi.advanceTimersByTime(500);
		focus(help, 'focusout');
		vi.advanceTimersByTime(250);
		expect(helpTip.popoverOpen).toBe(false);
	});
});

describe('initTooltips — release', () => {
	it('hides what it showed and stops listening, and is a no-op the second time', () => {
		const { save, saveTip } = build();
		const release = initTooltips();
		pointer(save, 'pointerenter');
		vi.advanceTimersByTime(500);
		release();
		expect(saveTip.popoverOpen).toBe(false);
		pointer(save, 'pointerenter');
		vi.advanceTimersByTime(1000);
		expect(saveTip.popoverOpen).toBe(false);
		expect(() => release()).not.toThrow();
	});

	it('adds nothing to the markup', () => {
		build();
		const before = document.body.innerHTML;
		initTooltips();
		expect(document.body.innerHTML).toBe(before);
	});
});
