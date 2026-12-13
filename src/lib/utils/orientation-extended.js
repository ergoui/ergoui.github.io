/*
 * initOrientationExtended(): sets data-orientation-extended on <html> to the screen's
 * orientation type (portrait-primary, landscape-secondary, …), which the orientation variants
 * read.
 *
 *   <html data-orientation-extended="portrait-primary">   the fallback before the script runs
 *   const release = initOrientationExtended();
 *
 * Refcounted: several components may each call it, and the returned function releases only its
 * caller's claim. Teardown restores the attribute the markup had rather than removing it.
 *
 * Safari fires orientationchange before the value updates, so the attribute is set after a
 * backoff poll. To react to a change, observe the attribute (a MutationObserver) rather than
 * calling getOrientationType() in an orientation event.
 *
 * An iPhone never reports portrait-secondary (an OS restriction, not a bug), and some Android
 * devices do not either. Playwright and Safari's Responsive Design Mode cannot emulate
 * orientation and Chrome DevTools is inconsistent: test on a device or a simulator.
 *
 * See docs/decisions/2026-02-22-orientation-detection.md.
 */

// Claims outstanding: the first caller to release must not detach detection for the rest.
let initCount = 0;

// The attribute before the first init, which teardown restores. `undefined`: not initialised;
// `null`: absent.
let priorAttribute;

let pendingUpdate = null;

function isBrowser() {
	return typeof window !== 'undefined' && typeof document !== 'undefined';
}

/** Safari or iOS, where window.orientation is read first. */
function isSafari() {
	if (!isBrowser()) return false;
	const ua = navigator.userAgent;
	return /Safari/.test(ua) && !/Chrome/.test(ua);
}

/**
 * The screen's orientation type, or null where nothing reports one.
 * @returns {'portrait-primary' | 'portrait-secondary' | 'landscape-primary' | 'landscape-secondary' | null}
 */
export function getOrientationType() {
	if (!isBrowser()) return null;

	// Safari: window.orientation first, because its screen.orientation can be wrong.
	if (isSafari() && typeof window.orientation === 'number') {
		switch (window.orientation) {
			case 0:
				return 'portrait-primary';
			case 180:
				return 'portrait-secondary';
			case 90:
				return 'landscape-primary';
			case -90:
			case 270:
				return 'landscape-secondary';
		}
	}

	if (screen.orientation?.type) {
		return screen.orientation.type;
	}

	if (typeof window.orientation === 'number') {
		switch (window.orientation) {
			case 0:
				return 'portrait-primary';
			case 180:
				return 'portrait-secondary';
			case 90:
				return 'landscape-primary';
			case -90:
			case 270:
				return 'landscape-secondary';
		}
	}

	return null;
}

function updateOrientationExtended() {
	const type = getOrientationType();
	if (type) {
		document.documentElement.setAttribute('data-orientation-extended', type);
	}
}

/**
 * Safari fires orientationchange before the value updates: poll with backoff until it changes,
 * and set the attribute anyway once the delays run out.
 */
function handleOrientationChange() {
	if (pendingUpdate) {
		clearTimeout(pendingUpdate);
		pendingUpdate = null;
	}

	const previousType = document.documentElement.getAttribute('data-orientation-extended');
	const delays = [0, 125, 250, 500, 1000];
	let attempt = 0;

	function tryUpdate() {
		const currentType = getOrientationType();

		if (currentType !== previousType || attempt >= delays.length) {
			updateOrientationExtended();
			pendingUpdate = null;
			return;
		}

		pendingUpdate = setTimeout(tryUpdate, delays[attempt]);
		attempt++;
	}

	tryUpdate();
}

/**
 * Attaches listeners. Only ever called when the refcount goes 0 -> 1.
 */
function attach() {
	priorAttribute = document.documentElement.getAttribute('data-orientation-extended');
	updateOrientationExtended();

	// Deprecated, but the event iOS fires reliably.
	window.addEventListener('orientationchange', handleOrientationChange);

	// Faster in Chrome and Firefox.
	if (screen.orientation) {
		screen.orientation.addEventListener('change', updateOrientationExtended);
	}
}

/**
 * Detaches listeners and restores the pre-init attribute. Only ever called
 * when the refcount reaches 0.
 */
function detach() {
	if (pendingUpdate) {
		clearTimeout(pendingUpdate);
		pendingUpdate = null;
	}

	window.removeEventListener('orientationchange', handleOrientationChange);

	if (screen.orientation) {
		screen.orientation.removeEventListener('change', updateOrientationExtended);
	}

	// Restore, not remove: the markup's value is the pre-JS fallback the README documents.
	if (priorAttribute === null) {
		document.documentElement.removeAttribute('data-orientation-extended');
	} else if (priorAttribute !== undefined) {
		document.documentElement.setAttribute('data-orientation-extended', priorAttribute);
	}
	priorAttribute = undefined;
}

/**
 * Starts orientation detection and sets data-orientation-extended on <html>. The returned
 * function releases only this caller's claim (a no-op the second time); the last release
 * detaches the listeners and restores the attribute.
 * @returns {() => void} Releases this caller's claim on orientation detection
 */
export function initOrientationExtended() {
	if (!isBrowser()) return () => {};

	if (initCount === 0) attach();
	initCount++;

	let released = false;
	return function releaseOrientationExtended() {
		if (released) return;
		released = true;
		initCount--;
		if (initCount === 0) detach();
	};
}

/**
 * Tears detection down whatever claims remain, and restores the pre-init attribute. For tests
 * and app teardown; prefer the function `initOrientationExtended()` returns.
 */
export function destroyOrientationExtended() {
	if (!isBrowser() || initCount === 0) return;

	initCount = 0;
	detach();
}
