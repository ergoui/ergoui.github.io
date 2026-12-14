<script>
	import DocsHead from '../../../DocsHead.svelte';
	import { trapFocus, getFocusableElements, focusNext, focusPrevious } from '@ergoui/ergoui';
	import ScrollRegion from '../../../ScrollRegion.svelte';

	let trapRegion = $state();
	let releaseTrap = $state(null);
	let toolbarRegion = $state();
	let scanRegion = $state();
	let scanResult = $state([]);

	function activateTrap() {
		releaseTrap = trapFocus(trapRegion);
	}

	function deactivateTrap() {
		releaseTrap?.();
		releaseTrap = null;
	}

	function handleTrapKeydown(event) {
		if (event.key === 'Escape' && releaseTrap) {
			deactivateTrap();
		}
	}

	function scanFocusables() {
		scanResult = getFocusableElements(scanRegion).map(
			(el) => el.nodeName.toLowerCase() + (el.getAttribute('type') ? `[${el.type}]` : '')
		);
	}

	const trapSnippet = `import { trapFocus } from '@ergoui/ergoui';

// Trap Tab / Shift+Tab inside a modal or dialog.
// Focuses the first focusable element, remembers the
// previously focused element.
const release = trapFocus(dialogElement);

// Options
trapFocus(dialogElement, {
	autoFocus: true, // focus first element on trap (default)
	initialFocus: closeButton // focus this element instead
});

// Release the trap and restore previous focus
release();`;

	const querySnippet = `import {
	getFocusableElements,
	getFirstFocusable,
	getLastFocusable
} from '@ergoui/ergoui';

const all = getFocusableElements(container); // HTMLElement[]
const first = getFirstFocusable(container); // HTMLElement | null
const last = getLastFocusable(container); // HTMLElement | null`;

	const moveSnippet = `import { focusNext, focusPrevious } from '@ergoui/ergoui';

// Roving focus, e.g. for toolbars or menus
focusNext(toolbar); // wraps to first after last
focusPrevious(toolbar, false); // no wrap: stops at first`;
</script>

<svelte:window onkeydown={handleTrapKeydown} />

<DocsHead
	title="Focus Utilities"
	description="Keyboard users move by focus. These functions trap it inside a modal, list what can take it, and move it, skipping what is disabled, inert, hidden, aria-disabled or out of the tab order."
/>

<header class="docs-page-header">
	<h1 class="docs-page-title">Focus Utilities</h1>

	<p class="docs-lede">
		Keyboard users move by focus. These functions trap it inside a modal, list what can take it, and
		move it, skipping what is disabled, inert, hidden, <code>aria-disabled</code> or out of the tab order.
	</p>
</header>

<hr />

<section>
	<h2>trapFocus</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		Keeps <kbd>Tab</kbd> and <kbd>Shift+Tab</kbd> inside a container, as a modal dialog needs. It
		listens on the document, so focus that leaves by a click or a script is pulled back. It returns
		a release function, which puts focus back where it was. Activate the trap, then press
		<kbd>Tab</kbd>: focus cycles inside the outlined region. <kbd>Esc</kbd> or Release ends it.
	</p>
	<button onclick={activateTrap} disabled={releaseTrap !== null}> Activate trap </button>
	<div
		bind:this={trapRegion}
		role="group"
		aria-label="Focus trap demo region"
		class="mt-8 rounded-2xl border-2 border-dashed p-4 {releaseTrap !== null
			? 'border-current'
			: 'border-current/20'}"
	>
		<p class="mb-4 text-ergo-on-surface-muted">
			Trap is <strong>{releaseTrap ? 'active' : 'inactive'}</strong>
		</p>
		<div class="flex flex-wrap gap-4">
			<button>One</button>
			<button>Two</button>
			<button>Three</button>
			<button onclick={deactivateTrap} disabled={releaseTrap === null}>Release</button>
		</div>
	</div>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<pre
		class="mt-8 overflow-x-auto rounded-lg bg-ergo-surface-sunken p-4"
		tabindex="0"
		role="region"
		aria-label="Code example"><code>{trapSnippet}</code></pre>
</section>

<section>
	<h2>getFocusableElements</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		Returns every element a keyboard user can reach inside a container, in tab order: positive
		<code>tabindex</code> first, ascending, then document order. Each passes
		<code class="rounded-lg bg-ergo-surface-sunken px-2 text-ergo-on-surface">isFocusable()</code>,
		so disabled controls, inert subtrees and hidden elements are left out. The region below holds
		six elements; scan it to see which count.
	</p>
	<div
		bind:this={scanRegion}
		role="group"
		aria-label="Focusable scan demo region"
		class="mb-8 flex flex-wrap items-center gap-4 rounded-2xl border-2 border-dashed border-current/20 p-4"
	>
		<button>Button</button>
		<button disabled>Disabled</button>
		<a href="#top">Link</a>
		<span>Plain span</span>
		<input type="text" aria-label="Sample text input" placeholder="Input" />
		<input type="checkbox" aria-label="Sample checkbox" />
	</div>
	<button onclick={scanFocusables}>Scan region</button>
	{#if scanResult.length}
		<p class="mt-4 text-ergo-on-surface" data-testid="scan-result">
			{scanResult.length} focusable: <code>{scanResult.join(', ')}</code>
		</p>
	{/if}
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<pre
		class="mt-8 overflow-x-auto rounded-lg bg-ergo-surface-sunken p-4"
		tabindex="0"
		role="region"
		aria-label="Code example"><code>{querySnippet}</code></pre>
</section>

<section>
	<h2>focusNext / focusPrevious</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		Moves focus to the next or previous focusable element inside a container, in tab order, wrapping
		by default: for a toolbar or a menu. Click inside the toolbar, then use Next and Previous.
	</p>
	<div
		bind:this={toolbarRegion}
		role="toolbar"
		aria-label="Roving focus demo toolbar"
		class="mb-8 flex flex-wrap gap-4 rounded-2xl border-2 border-dashed border-current/20 p-4"
	>
		<button>Bold</button>
		<button>Italic</button>
		<button>Underline</button>
		<button>Link</button>
	</div>
	<div class="flex flex-wrap gap-4">
		<button onclick={() => focusPrevious(toolbarRegion)}>← Previous</button>
		<button onclick={() => focusNext(toolbarRegion)}>Next →</button>
	</div>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<pre
		class="mt-8 overflow-x-auto rounded-lg bg-ergo-surface-sunken p-4"
		tabindex="0"
		role="region"
		aria-label="Code example"><code>{moveSnippet}</code></pre>
</section>

<section>
	<h2>API Reference</h2>
	<ScrollRegion label="Focus utilities API reference">
		<table>
			<thead>
				<tr>
					<th>Function</th>
					<th>Signature</th>
					<th>Returns</th>
				</tr>
			</thead>
			<tbody>
				<tr>
					<td><code>trapFocus</code></td>
					<td><code>(container, options?)</code></td>
					<td>release function</td>
				</tr>
				<tr>
					<td><code>getFocusableElements</code></td>
					<td><code>(container)</code></td>
					<td><code>HTMLElement[]</code></td>
				</tr>
				<tr>
					<td><code>getFirstFocusable</code></td>
					<td><code>(container)</code></td>
					<td><code>HTMLElement | null</code></td>
				</tr>
				<tr>
					<td><code>getLastFocusable</code></td>
					<td><code>(container)</code></td>
					<td><code>HTMLElement | null</code></td>
				</tr>
				<tr>
					<td><code>focusNext</code></td>
					<td><code>(container, wrap = true)</code></td>
					<td><code>void</code></td>
				</tr>
				<tr>
					<td><code>focusPrevious</code></td>
					<td><code>(container, wrap = true)</code></td>
					<td><code>void</code></td>
				</tr>
			</tbody>
		</table>
	</ScrollRegion>
	<p class="mt-8 text-ergo-on-surface-muted">
		All functions are exported from both <code>@ergoui/ergoui</code> and
		<code>@ergoui/ergoui/utils</code>.
	</p>
</section>
