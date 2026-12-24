<script>
	import DocsHead from '../../../DocsHead.svelte';
	import { announce, isFocusable } from '@ergoui/ergoui';
	import ScrollRegion from '../../../ScrollRegion.svelte';

	let announceCount = $state(0);
	let lastAnnounced = $state('');
	let priority = $state('polite');
	let probeResults = $state([]);

	function announceDemo() {
		announceCount += 1;
		lastAnnounced = `Item ${announceCount} saved successfully`;
		announce(lastAnnounced, priority);
	}

	// isFocusable reads computed style, so the probe runs once the region is in the page.
	function probe(region) {
		probeResults = Array.from(region.children).map((el) => ({
			label: el.dataset.label,
			focusable: isFocusable(el)
		}));
	}

	const announceSnippet = `import { announce } from '@ergoui/ergoui';

// Polite: waits for the screen reader to finish speaking
announce('Item saved successfully');

// Assertive: interrupts — reserve for urgent feedback
announce('Session expired', 'assertive');`;

	const isFocusableSnippet = `import { isFocusable } from '@ergoui/ergoui';

isFocusable(element); // boolean
// false for: disabled, inert subtrees,
// hidden / display:none / visibility:hidden,
// tabindex="-1", <a> without href
// true for: aria-disabled, aria-hidden — Tab still stops there
// true for: iframe, object, area[href] — the elements a
// focus trap has to know about to stay closed`;

	const srOnlySnippet = `<!-- ships as CSS, no JS import -->
<span class="ergo-sr-only">Opens in a new tab</span>

<!-- a skip link that appears on keyboard focus -->
<a href="#main" class="ergo-sr-only ergo-not-sr-only-focus">
  Skip to content
</a>`;
</script>

<DocsHead
	title="Accessibility Utilities"
	description="A page has to say what changed to someone who cannot see it. These are announcements to screen readers, the focusability test the focus functions share, and text only assistive technology reads."
/>

<header class="docs-page-header">
	<h1 class="docs-page-title">Accessibility Utilities</h1>

	<p class="docs-lede">
		A page has to say what changed to someone who cannot see it. These are announcements to screen
		readers, the focusability test the focus functions share, and text only assistive technology
		reads.
	</p>
</header>

<hr />

<section>
	<h2>announce</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		Announces a message to screen readers via a temporary <code
			class="rounded-lg bg-ergo-surface-sunken px-2 text-ergo-on-surface"
		>
			aria-live
		</code>
		region, removed 3 seconds later. The region goes in empty and the text a frame later, because a screen
		reader misses text that arrives with its region. It hides itself with an inline style, so it works
		without the CSS. With a screen reader on, press Announce: the message is spoken, and nothing changes
		on screen.
	</p>
	<div class="mb-8 flex flex-wrap items-center gap-8">
		<label>
			Priority
			<select bind:value={priority}>
				<option value="polite">polite</option>
				<option value="assertive">assertive</option>
			</select>
		</label>
		<button onclick={announceDemo}>Announce</button>
	</div>
	{#if lastAnnounced}
		<p class="text-ergo-on-surface" data-testid="announce-log">
			Announced ({priority}): <code>{lastAnnounced}</code>
		</p>
	{/if}
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<pre
		class="mt-8 overflow-x-auto rounded-lg bg-ergo-surface-sunken p-4"
		tabindex="0"
		role="region"
		aria-label="Code example"><code>{announceSnippet}</code></pre>
</section>

<section>
	<h2>isFocusable</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		Whether Tab can reach an element, beyond a selector match. It accounts for <code
			class="rounded-lg bg-ergo-surface-sunken px-2 text-ergo-on-surface"
		>
			disabled
		</code>,
		<code class="rounded-lg bg-ergo-surface-sunken px-2 text-ergo-on-surface">inert</code> subtrees, hidden
		elements (attribute and computed style), and explicit tabindex overrides.
	</p>
	<div
		{@attach probe}
		role="group"
		aria-label="Focusability probe region"
		class="mb-8 flex flex-wrap items-center gap-4 rounded-2xl border-2 border-dashed border-current/20 p-4"
	>
		<button data-label="button">Button</button>
		<button data-label="button[disabled]" disabled>Disabled</button>
		<a data-label="a[href]" href="#top">Link</a>
		<!-- deliberate demo: href-less anchors are not focusable -->
		<!-- svelte-ignore a11y_missing_attribute -->
		<a data-label="a (no href)">Anchor without href</a>
		<button data-label="button[tabindex=-1]" tabindex="-1">tabindex="-1"</button>
		<span data-label="span">Plain span</span>
	</div>
	{#if probeResults.length}
		<ul data-testid="probe-results">
			{#each probeResults as result (result.label)}
				<li>
					<code>{result.label}</code> →
					<strong>{result.focusable ? 'focusable' : 'not focusable'}</strong>
				</li>
			{/each}
		</ul>
	{/if}
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<pre
		class="mt-8 overflow-x-auto rounded-lg bg-ergo-surface-sunken p-4"
		tabindex="0"
		role="region"
		aria-label="Code example"><code>{isFocusableSnippet}</code></pre>
</section>

<section>
	<h2>ergo-sr-only</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		Hides content visually while keeping it in the accessibility tree.
		<code class="rounded-lg bg-ergo-surface-sunken px-2 text-ergo-on-surface">display: none</code>
		and
		<code class="rounded-lg bg-ergo-surface-sunken px-2 text-ergo-on-surface">
			visibility: hidden
		</code> would remove it from that tree too, so the element stays rendered and is clipped to nothing
		instead.
	</p>
	<p class="mb-8 text-ergo-on-surface-muted">
		It is a CSS class from <code>@ergoui/ergoui/more/base</code>, not a JS export: a consumer's
		Tailwind does not scan
		<code class="rounded-lg bg-ergo-surface-sunken px-2 text-ergo-on-surface">node_modules</code>,
		so a class string in JS would never become CSS. <code>ergo-not-sr-only-focus</code> shows it again
		on focus, for a skip link.
	</p>
	<p class="mb-8 text-ergo-on-surface-muted">
		Inside a box that scrolls, such as a wide table's, give that box <code>
			position: relative
		</code>. Otherwise the hidden text is not clipped by it, and can widen the whole page.
	</p>
	<div class="mb-8 rounded-lg border border-current/10 p-4">
		<p>
			There is a hidden word between these brackets — [<span class="ergo-sr-only">
				hidden from sight, spoken by screen readers
			</span>] — invisible here, but read aloud and selectable by assistive technology.
		</p>
		<p class="mt-4">
			Tab to this skip link and it becomes visible:
			<a href="#top" class="ergo-sr-only ergo-not-sr-only-focus">Skip to content</a>
		</p>
	</div>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<pre
		class="mt-8 overflow-x-auto rounded-lg bg-ergo-surface-sunken p-4"
		tabindex="0"
		role="region"
		aria-label="Code example"><code>{srOnlySnippet}</code></pre>
</section>

<section>
	<h2>API Reference</h2>
	<ScrollRegion label="Accessibility utilities API reference">
		<table>
			<thead>
				<tr>
					<th>Export</th>
					<th>Signature</th>
					<th>Returns</th>
				</tr>
			</thead>
			<tbody>
				<tr>
					<td><code>announce</code></td>
					<td><code>(message, priority = 'polite')</code></td>
					<td><code>void</code></td>
				</tr>
				<tr>
					<td><code>isFocusable</code></td>
					<td><code>(element)</code></td>
					<td><code>boolean</code></td>
				</tr>
			</tbody>
		</table>
	</ScrollRegion>
	<p class="mt-8 text-ergo-on-surface-muted">
		Both are exported from <code>@ergoui/ergoui</code> and <code>@ergoui/ergoui/utils</code>. There
		is no id generator: Svelte's <code>$props.id()</code> is hydration-safe.
	</p>
</section>
