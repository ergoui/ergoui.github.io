// @vitest-environment jsdom
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { announce, isFocusable } from './accessibility.js';

describe('announce', () => {
	beforeEach(() => {
		vi.useFakeTimers();
	});

	afterEach(() => {
		vi.useRealTimers();
		document.querySelectorAll('[aria-live]').forEach((el) => el.remove());
	});

	it('creates an empty live region immediately, then populates after rAF', () => {
		announce('Hello');
		const announcer = document.querySelector('[aria-live]');
		expect(announcer).not.toBeNull();
		// Empty at first, so a screen reader registers the region before its text.
		expect(announcer.textContent).toBe('');

		// jsdom runs rAF as a ~16ms timer.
		vi.advanceTimersByTime(16);
		expect(announcer.textContent).toBe('Hello');
	});

	it('defaults to polite priority', () => {
		announce('Hello');
		const announcer = document.querySelector('[aria-live]');
		expect(announcer.getAttribute('aria-live')).toBe('polite');
	});

	it('supports assertive priority', () => {
		announce('Urgent', 'assertive');
		const announcer = document.querySelector('[aria-live]');
		expect(announcer.getAttribute('aria-live')).toBe('assertive');
	});

	it('sets aria-atomic to true', () => {
		announce('Hello');
		const announcer = document.querySelector('[aria-live]');
		expect(announcer.getAttribute('aria-atomic')).toBe('true');
	});

	it('applies visually-hidden styles', () => {
		announce('Hello');
		const announcer = document.querySelector('[aria-live]');
		const style = announcer.getAttribute('style');
		expect(style).toContain('position: absolute');
		expect(style).toContain('width: 1px');
		expect(style).toContain('height: 1px');
		expect(style).toContain('overflow: hidden');
	});

	it('removes announcer after 3000ms', () => {
		announce('Hello');
		expect(document.querySelector('[aria-live]')).not.toBeNull();

		vi.advanceTimersByTime(2999);
		expect(document.querySelector('[aria-live]')).not.toBeNull();

		vi.advanceTimersByTime(1);
		expect(document.querySelector('[aria-live]')).toBeNull();
	});
});

describe('isFocusable', () => {
	it('returns false for non-HTMLElement', () => {
		expect(isFocusable(null)).toBe(false);
		expect(isFocusable(document.createTextNode('text'))).toBe(false);
	});

	it('returns true for button', () => {
		const el = document.createElement('button');
		document.body.appendChild(el);
		expect(isFocusable(el)).toBe(true);
		el.remove();
	});

	it('returns true for input', () => {
		const el = document.createElement('input');
		document.body.appendChild(el);
		expect(isFocusable(el)).toBe(true);
		el.remove();
	});

	it('returns true for select', () => {
		const el = document.createElement('select');
		document.body.appendChild(el);
		expect(isFocusable(el)).toBe(true);
		el.remove();
	});

	it('returns true for textarea', () => {
		const el = document.createElement('textarea');
		document.body.appendChild(el);
		expect(isFocusable(el)).toBe(true);
		el.remove();
	});

	it('returns true for a[href]', () => {
		const el = document.createElement('a');
		el.href = 'https://example.com';
		document.body.appendChild(el);
		expect(isFocusable(el)).toBe(true);
		el.remove();
	});

	it('returns false for a without href', () => {
		const el = document.createElement('a');
		document.body.appendChild(el);
		expect(isFocusable(el)).toBe(false);
		el.remove();
	});

	it('returns true for contenteditable elements', () => {
		const el = document.createElement('div');
		el.setAttribute('contenteditable', 'true');
		el.tabIndex = 0;
		document.body.appendChild(el);
		expect(isFocusable(el)).toBe(true);
		el.remove();
	});

	it('returns true for audio[controls]', () => {
		const el = document.createElement('audio');
		el.setAttribute('controls', '');
		el.tabIndex = 0;
		document.body.appendChild(el);
		expect(isFocusable(el)).toBe(true);
		el.remove();
	});

	it('returns true for video[controls]', () => {
		const el = document.createElement('video');
		el.setAttribute('controls', '');
		el.tabIndex = 0;
		document.body.appendChild(el);
		expect(isFocusable(el)).toBe(true);
		el.remove();
	});

	it('returns true for summary inside details', () => {
		const details = document.createElement('details');
		const summary = document.createElement('summary');
		details.appendChild(summary);
		document.body.appendChild(details);
		expect(isFocusable(summary)).toBe(true);
		details.remove();
	});

	it('returns true for element with tabindex=0', () => {
		const el = document.createElement('div');
		el.tabIndex = 0;
		document.body.appendChild(el);
		expect(isFocusable(el)).toBe(true);
		el.remove();
	});

	it('returns false for disabled elements', () => {
		const el = document.createElement('button');
		el.disabled = true;
		document.body.appendChild(el);
		expect(isFocusable(el)).toBe(false);
		el.remove();
	});

	it('returns true for aria-disabled elements, which Tab still reaches', () => {
		const el = document.createElement('button');
		el.setAttribute('aria-disabled', 'true');
		document.body.appendChild(el);
		expect(isFocusable(el)).toBe(true);
		el.remove();
	});

	it('returns true for aria-hidden elements, which Tab still reaches', () => {
		const el = document.createElement('button');
		el.setAttribute('aria-hidden', 'true');
		document.body.appendChild(el);
		expect(isFocusable(el)).toBe(true);
		el.remove();
	});

	it('returns false for elements inside inert subtree', () => {
		const container = document.createElement('div');
		container.setAttribute('inert', '');
		const el = document.createElement('button');
		container.appendChild(el);
		document.body.appendChild(container);
		expect(isFocusable(el)).toBe(false);
		container.remove();
	});

	it('returns false for tabindex=-1', () => {
		const el = document.createElement('div');
		el.tabIndex = -1;
		document.body.appendChild(el);
		expect(isFocusable(el)).toBe(false);
		el.remove();
	});

	it('returns false for hidden elements (display: none)', () => {
		const el = document.createElement('button');
		el.style.display = 'none';
		document.body.appendChild(el);
		expect(isFocusable(el)).toBe(false);
		el.remove();
	});

	it('returns false for hidden elements (visibility: hidden)', () => {
		const el = document.createElement('button');
		el.style.visibility = 'hidden';
		document.body.appendChild(el);
		expect(isFocusable(el)).toBe(false);
		el.remove();
	});

	// A focus trap that misses these three is escaped through them, and listing them in
	// FOCUSABLE_SELECTOR is not enough: isFocusable() filters what it matches.
	it('returns true for iframe', () => {
		const el = document.createElement('iframe');
		document.body.appendChild(el);
		expect(isFocusable(el)).toBe(true);
		el.remove();
	});

	it('returns true for object', () => {
		const el = document.createElement('object');
		document.body.appendChild(el);
		expect(isFocusable(el)).toBe(true);
		el.remove();
	});

	it('returns true for area with href, false without', () => {
		const withHref = document.createElement('area');
		withHref.setAttribute('href', '#x');
		const without = document.createElement('area');
		document.body.append(withHref, without);
		expect(isFocusable(withHref)).toBe(true);
		expect(isFocusable(without)).toBe(false);
		withHref.remove();
		without.remove();
	});
});
