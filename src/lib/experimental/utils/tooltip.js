/**
 * initTooltips(): what `interestfor` does, in a browser without it (WebKit).
 *
 *   <button interestfor="save-tip" aria-describedby="save-tip">Save</button>
 *   <div id="save-tip" popover="hint" role="tooltip" class="ergo-tooltip">
 *     Saves a copy to your drafts
 *   </div>
 *
 * Where `interestfor` exists (Chromium) it returns at once. Elsewhere it shows the hint on hover
 * and focus on Chromium's delays, keeps it while the pointer is on it, and closes it on Esc, as
 * WCAG 1.4.13 asks. It adds no roles or relationships: the markup states them. A touch pointer is
 * ignored, having no hover; a screen reader reads the description either way.
 *
 * See docs/decisions/2026-10-11-ergo-tooltip.md.
 */

/** Chromium's `interest-delay-start: normal` and `interest-delay-end: normal`. */
const SHOW_DELAY = 500;
const HIDE_DELAY = 250;

const NATIVE =
	typeof HTMLButtonElement !== 'undefined' && 'interestForElement' in HTMLButtonElement.prototype;

/**
 * Show each `.ergo-tooltip` named by an `interestfor` trigger in `root`, in a
 * browser without `interestfor`.
 *
 * @param {ParentNode} [root=document]
 * @param {{ force?: boolean }} [options] force: use the listeners even where
 *   `interestfor` is supported (for comparing the two).
 * @returns {() => void} release function; removes the listeners and hides any
 *   hint it showed. A no-op if called again, and where nothing was done.
 */
export function initTooltips(root = document, { force = false } = {}) {
	if (NATIVE && !force) return () => {};

	const doc = root.ownerDocument ?? root;
	const pairs = [...root.querySelectorAll('[interestfor]')]
		.map((trigger) => ({ trigger, tip: doc.getElementById(trigger.getAttribute('interestfor')) }))
		.filter(({ tip }) => tip?.matches('.ergo-tooltip[popover]'));
	if (pairs.length === 0) return () => {};

	/** The hint showing now, and its trigger. Like popover="hint", one at a time. */
	let shown = null;
	let showTimer = 0;
	let hideTimer = 0;

	function show(pair) {
		clearTimeout(hideTimer);
		if (shown === pair) return;
		clearTimeout(showTimer);
		showTimer = setTimeout(() => {
			if (shown) shown.tip.hidePopover();
			pair.tip.showPopover({ source: pair.trigger });
			shown = pair;
		}, SHOW_DELAY);
	}

	function hideNow() {
		clearTimeout(showTimer);
		clearTimeout(hideTimer);
		if (!shown) return;
		shown.tip.hidePopover();
		shown = null;
	}

	function hide() {
		clearTimeout(showTimer);
		clearTimeout(hideTimer);
		hideTimer = setTimeout(hideNow, HIDE_DELAY);
	}

	const off = [];
	const on = (target, type, listener, capture = false) => {
		target.addEventListener(type, listener, capture);
		off.push(() => target.removeEventListener(type, listener, capture));
	};

	for (const pair of pairs) {
		const { trigger, tip } = pair;
		on(trigger, 'pointerenter', (event) => event.pointerType !== 'touch' && show(pair));
		on(trigger, 'pointerleave', hide);
		on(trigger, 'focusin', () => show(pair));
		on(trigger, 'focusout', hide);
		// Hoverable: the pointer can cross the gap and rest on the hint.
		on(tip, 'pointerenter', () => shown === pair && clearTimeout(hideTimer));
		on(tip, 'pointerleave', hide);
	}

	// At capture, and prevented: one Esc closes the hint and not also a dialog the trigger is in,
	// as with the native hint.
	on(
		doc,
		'keydown',
		(event) => {
			if (event.key !== 'Escape' || !shown) return;
			hideNow();
			event.preventDefault();
		},
		true
	);

	let released = false;
	return () => {
		if (released) return;
		released = true;
		hideNow();
		for (const remove of off) remove();
	};
}
