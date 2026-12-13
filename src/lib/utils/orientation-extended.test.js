// @vitest-environment jsdom
// The JS detection is tested only here, against stubbed APIs: Playwright cannot emulate
// orientation, so the e2e suite sets the attribute by hand.
import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import {
	getOrientationType,
	initOrientationExtended,
	destroyOrientationExtended
} from './orientation-extended.js';

describe('getOrientationType', () => {
	let originalOrientation;
	let originalScreenOrientation;

	beforeEach(() => {
		originalOrientation = window.orientation;
		originalScreenOrientation = screen.orientation;
	});

	afterEach(() => {
		if (originalOrientation !== undefined) {
			Object.defineProperty(window, 'orientation', {
				value: originalOrientation,
				writable: true,
				configurable: true
			});
		} else {
			delete window.orientation;
		}
		if (originalScreenOrientation !== undefined) {
			Object.defineProperty(screen, 'orientation', {
				value: originalScreenOrientation,
				writable: true,
				configurable: true
			});
		}
	});

	it('returns a string or null', () => {
		const result = getOrientationType();
		expect(result === null || typeof result === 'string').toBe(true);
	});

	it('returns screen.orientation.type when available', () => {
		Object.defineProperty(screen, 'orientation', {
			value: { type: 'landscape-primary', addEventListener: vi.fn(), removeEventListener: vi.fn() },
			writable: true,
			configurable: true
		});
		// Removed so window.orientation cannot take priority.
		delete window.orientation;

		expect(getOrientationType()).toBe('landscape-primary');
	});

	it('maps window.orientation degrees correctly', () => {
		// No screen.orientation, so the window.orientation fallback answers.
		Object.defineProperty(screen, 'orientation', {
			value: undefined,
			writable: true,
			configurable: true
		});

		const cases = [
			[0, 'portrait-primary'],
			[180, 'portrait-secondary'],
			[90, 'landscape-primary'],
			[-90, 'landscape-secondary'],
			[270, 'landscape-secondary']
		];

		for (const [degrees, expected] of cases) {
			Object.defineProperty(window, 'orientation', {
				value: degrees,
				writable: true,
				configurable: true
			});
			expect(getOrientationType()).toBe(expected);
		}
	});

	it('returns null when no orientation API is available', () => {
		Object.defineProperty(screen, 'orientation', {
			value: undefined,
			writable: true,
			configurable: true
		});
		delete window.orientation;

		expect(getOrientationType()).toBeNull();
	});
});

describe('initOrientationExtended', () => {
	afterEach(() => {
		destroyOrientationExtended();
	});

	it('returns a cleanup function', () => {
		const cleanup = initOrientationExtended();
		expect(typeof cleanup).toBe('function');
	});

	it('gives each caller its own release function', () => {
		const cleanup1 = initOrientationExtended();
		const cleanup2 = initOrientationExtended();
		expect(typeof cleanup1).toBe('function');
		expect(typeof cleanup2).toBe('function');
		// With one shared function, any caller's unmount would tear detection down for all.
		expect(cleanup1).not.toBe(cleanup2);
		cleanup1();
		cleanup2();
	});

	it('one caller releasing does not tear down detection for the others', () => {
		const removeSpy = vi.spyOn(window, 'removeEventListener');

		const releaseA = initOrientationExtended();
		const releaseB = initOrientationExtended();

		releaseA();
		expect(
			removeSpy.mock.calls.filter(([event]) => event === 'orientationchange').length,
			'a component unmounting must not remove listeners another component still relies on'
		).toBe(0);

		releaseB();
		expect(
			removeSpy.mock.calls.filter(([event]) => event === 'orientationchange').length,
			'the last release tears down'
		).toBe(1);

		removeSpy.mockRestore();
	});

	it('a release function is a no-op when called twice', () => {
		const removeSpy = vi.spyOn(window, 'removeEventListener');

		const releaseA = initOrientationExtended();
		const releaseB = initOrientationExtended();

		releaseA();
		releaseA(); // double-release must not consume B's claim

		expect(removeSpy.mock.calls.filter(([event]) => event === 'orientationchange').length).toBe(0);

		releaseB();
		expect(removeSpy.mock.calls.filter(([event]) => event === 'orientationchange').length).toBe(1);

		removeSpy.mockRestore();
	});

	it('sets data-orientation-extended attribute on init', () => {
		// Mocked, so there is a value to read.
		Object.defineProperty(screen, 'orientation', {
			value: {
				type: 'portrait-primary',
				addEventListener: vi.fn(),
				removeEventListener: vi.fn()
			},
			writable: true,
			configurable: true
		});

		initOrientationExtended();
		expect(document.documentElement.getAttribute('data-orientation-extended')).toBe(
			'portrait-primary'
		);
	});

	it('registers window orientationchange listener', () => {
		const addSpy = vi.spyOn(window, 'addEventListener');
		initOrientationExtended();

		const orientationCalls = addSpy.mock.calls.filter(([event]) => event === 'orientationchange');
		expect(orientationCalls.length).toBe(1);

		addSpy.mockRestore();
	});

	it('registers screen.orientation change listener when available', () => {
		const mockAddListener = vi.fn();
		Object.defineProperty(screen, 'orientation', {
			value: {
				type: 'portrait-primary',
				addEventListener: mockAddListener,
				removeEventListener: vi.fn()
			},
			writable: true,
			configurable: true
		});

		initOrientationExtended();
		expect(mockAddListener).toHaveBeenCalledWith('change', expect.any(Function));
	});

	it('does not duplicate listeners on second init call', () => {
		const addSpy = vi.spyOn(window, 'addEventListener');

		initOrientationExtended();
		initOrientationExtended();

		const orientationCalls = addSpy.mock.calls.filter(([event]) => event === 'orientationchange');
		expect(orientationCalls.length).toBe(1);

		addSpy.mockRestore();
	});
});

describe('destroyOrientationExtended', () => {
	afterEach(() => {
		destroyOrientationExtended();
	});

	it('removes the data-orientation-extended attribute when there was none to begin with', () => {
		document.documentElement.removeAttribute('data-orientation-extended');
		initOrientationExtended();
		destroyOrientationExtended();
		expect(document.documentElement.hasAttribute('data-orientation-extended')).toBe(false);
	});

	// The README's pre-JS fallback is a hardcoded attribute: teardown must put it back.
	it('restores a hardcoded attribute rather than deleting the author fallback', () => {
		Object.defineProperty(screen, 'orientation', {
			value: {
				type: 'landscape-primary',
				addEventListener: vi.fn(),
				removeEventListener: vi.fn()
			},
			writable: true,
			configurable: true
		});
		document.documentElement.setAttribute('data-orientation-extended', 'portrait-primary');

		initOrientationExtended();
		expect(document.documentElement.getAttribute('data-orientation-extended')).toBe(
			'landscape-primary'
		);

		destroyOrientationExtended();
		expect(document.documentElement.getAttribute('data-orientation-extended')).toBe(
			'portrait-primary'
		);

		document.documentElement.removeAttribute('data-orientation-extended');
	});

	it('is safe to call when not initialized', () => {
		expect(() => destroyOrientationExtended()).not.toThrow();
	});

	it('removes window orientationchange listener', () => {
		const removeSpy = vi.spyOn(window, 'removeEventListener');
		initOrientationExtended();
		destroyOrientationExtended();

		const orientationCalls = removeSpy.mock.calls.filter(
			([event]) => event === 'orientationchange'
		);
		expect(orientationCalls.length).toBe(1);

		removeSpy.mockRestore();
	});

	it('removes screen.orientation change listener when available', () => {
		const mockRemoveListener = vi.fn();
		Object.defineProperty(screen, 'orientation', {
			value: {
				type: 'portrait-primary',
				addEventListener: vi.fn(),
				removeEventListener: mockRemoveListener
			},
			writable: true,
			configurable: true
		});

		initOrientationExtended();
		destroyOrientationExtended();
		expect(mockRemoveListener).toHaveBeenCalledWith('change', expect.any(Function));
	});

	it('allows re-initialization after destroy', () => {
		Object.defineProperty(screen, 'orientation', {
			value: {
				type: 'landscape-secondary',
				addEventListener: vi.fn(),
				removeEventListener: vi.fn()
			},
			writable: true,
			configurable: true
		});

		initOrientationExtended();
		destroyOrientationExtended();
		expect(document.documentElement.hasAttribute('data-orientation-extended')).toBe(false);

		initOrientationExtended();
		expect(document.documentElement.getAttribute('data-orientation-extended')).toBe(
			'landscape-secondary'
		);
	});
});

describe('orientation change backoff polling', () => {
	beforeEach(() => {
		destroyOrientationExtended();
		vi.useFakeTimers();
	});

	afterEach(() => {
		destroyOrientationExtended();
		vi.useRealTimers();
	});

	it('updates attribute when orientation changes immediately', () => {
		Object.defineProperty(screen, 'orientation', {
			value: {
				type: 'portrait-primary',
				addEventListener: vi.fn(),
				removeEventListener: vi.fn()
			},
			writable: true,
			configurable: true
		});

		initOrientationExtended();
		expect(document.documentElement.getAttribute('data-orientation-extended')).toBe(
			'portrait-primary'
		);

		// The value changes with the event, as outside Safari.
		Object.defineProperty(screen, 'orientation', {
			value: {
				type: 'landscape-primary',
				addEventListener: vi.fn(),
				removeEventListener: vi.fn()
			},
			writable: true,
			configurable: true
		});

		window.dispatchEvent(new Event('orientationchange'));
		vi.advanceTimersByTime(0);

		expect(document.documentElement.getAttribute('data-orientation-extended')).toBe(
			'landscape-primary'
		);
	});

	it('retries with backoff when value has not changed yet (Safari bug simulation)', () => {
		let currentType = 'portrait-primary';
		Object.defineProperty(screen, 'orientation', {
			get: () => ({
				type: currentType,
				addEventListener: vi.fn(),
				removeEventListener: vi.fn()
			}),
			configurable: true
		});

		initOrientationExtended();
		expect(document.documentElement.getAttribute('data-orientation-extended')).toBe(
			'portrait-primary'
		);

		// Safari: the event fires before the value changes.
		window.dispatchEvent(new Event('orientationchange'));
		vi.advanceTimersByTime(0);

		expect(document.documentElement.getAttribute('data-orientation-extended')).toBe(
			'portrait-primary'
		);

		// The value catches up before the next attempt.
		currentType = 'landscape-primary';
		vi.advanceTimersByTime(125);

		expect(document.documentElement.getAttribute('data-orientation-extended')).toBe(
			'landscape-primary'
		);
	});

	it('stops polling after value changes', () => {
		let currentType = 'portrait-primary';
		Object.defineProperty(screen, 'orientation', {
			get: () => ({
				type: currentType,
				addEventListener: vi.fn(),
				removeEventListener: vi.fn()
			}),
			configurable: true
		});

		initOrientationExtended();

		window.dispatchEvent(new Event('orientationchange'));
		vi.advanceTimersByTime(0);

		currentType = 'landscape-primary';
		vi.advanceTimersByTime(125);

		expect(document.documentElement.getAttribute('data-orientation-extended')).toBe(
			'landscape-primary'
		);

		// A change with no event goes unseen: polling stopped at the first change.
		currentType = 'portrait-secondary';
		vi.advanceTimersByTime(1000);

		expect(document.documentElement.getAttribute('data-orientation-extended')).toBe(
			'landscape-primary'
		);
	});

	it('updates after exhausting all retry attempts even if value unchanged', () => {
		Object.defineProperty(screen, 'orientation', {
			value: {
				type: 'portrait-primary',
				addEventListener: vi.fn(),
				removeEventListener: vi.fn()
			},
			writable: true,
			configurable: true
		});

		initOrientationExtended();

		window.dispatchEvent(new Event('orientationchange'));

		vi.advanceTimersByTime(0);
		vi.advanceTimersByTime(125);
		vi.advanceTimersByTime(250);
		vi.advanceTimersByTime(500);
		vi.advanceTimersByTime(1000);

		expect(document.documentElement.getAttribute('data-orientation-extended')).toBe(
			'portrait-primary'
		);
	});

	it('cancels pending backoff when a new orientationchange fires', () => {
		let currentType = 'portrait-primary';
		Object.defineProperty(screen, 'orientation', {
			get: () => ({
				type: currentType,
				addEventListener: vi.fn(),
				removeEventListener: vi.fn()
			}),
			configurable: true
		});

		initOrientationExtended();

		window.dispatchEvent(new Event('orientationchange'));
		vi.advanceTimersByTime(0);

		// A second event before the first poll has finished.
		currentType = 'landscape-secondary';
		window.dispatchEvent(new Event('orientationchange'));
		vi.advanceTimersByTime(0);

		expect(document.documentElement.getAttribute('data-orientation-extended')).toBe(
			'landscape-secondary'
		);
	});

	it('clears pending backoff on destroy', () => {
		Object.defineProperty(screen, 'orientation', {
			value: {
				type: 'portrait-primary',
				addEventListener: vi.fn(),
				removeEventListener: vi.fn()
			},
			writable: true,
			configurable: true
		});

		initOrientationExtended();

		window.dispatchEvent(new Event('orientationchange'));
		vi.advanceTimersByTime(0);

		// Destroyed mid-poll: no later attempt may set the attribute.
		destroyOrientationExtended();
		vi.advanceTimersByTime(2000);

		expect(document.documentElement.hasAttribute('data-orientation-extended')).toBe(false);
	});
});
