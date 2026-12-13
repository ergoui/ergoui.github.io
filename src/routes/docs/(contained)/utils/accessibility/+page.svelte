<script>
	import { onMount } from 'svelte';
	import { announce, isFocusable } from '@ergoui/ergoui';

	let announceCount = $state(0);
	let lastAnnounced = $state('');
	let priority = $state('polite');
	let probeRegion = $state();
	let probeResults = $state([]);

	function announceDemo() {
		announceCount += 1;
		lastAnnounced = `Item ${announceCount} saved successfully`;
		announce(lastAnnounced, priority);
	}

	onMount(() => {
		// isFocusable needs getComputedStyle, so probe after mount
		probeResults = Array.from(probeRegion.children).map((el) => ({
			label: el.dataset.label,
			focusable: isFocusable(el)
		}));
	});

	const announceSnippet = `import { announce } from '@ergoui/ergoui';

// Polite: waits for the screen reader to finish speaking
announce('Item saved successfully');

// Assertive: interrupts — reserve for urgent feedback
announce('Session expired', 'assertive');`;

	const isFocusableSnippet = `import { isFocusable } from '@ergoui/ergoui';

isFocusable(element); // boolean
// false for: disabled, aria-disabled, aria-hidden,
// inert subtrees, hidden / display:none / visibility:hidden,
// tabindex="-1", <a> without href
// true for: iframe, object, area[href] — the elements a
// focus trap has to know about to stay closed`;

	const srOnlySnippet = `<!-- ships as CSS, no JS import -->
<span class="ergo-sr-only">Opens in a new tab</span>

<!-- a skip link that appears on keyboard focus -->
<a href="#main" class="ergo-sr-only ergo-not-sr-only-focus">
  Skip to content
</a>`;
</script>

<svelte:head>
	<title>Accessibility Utilities | ErgoUI</title>
</svelte:head>

<header class="docs-page-header">
	<h1 class="docs-page-title">Accessibility Utilities</h1>

	<p class="docs-lede">
		Semantic ergonomics: interfaces must convey meaning through assistive technology, not just
		pixels. These utilities cover screen reader announcements, focusability checks, and the small
		plumbing (unique IDs, visually-hidden text) that ARIA patterns require.
	</p>
</header>

<section>
	<h2>announce</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		Announces a message to screen readers via a temporary <code
			class="rounded-lg bg-ergo-surface-sunken px-2 text-ergo-on-surface"
		>
			aria-live
		</code>
		region. The empty region is inserted first and the text set on the next animation frame — screen readers
		must register a live region <em>before</em> content appears, or the announcement is missed. With a
		screen reader running (e.g. VoiceOver), press the button below and the message is spoken without any
		visible change.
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
		Checks whether an element can actually receive keyboard focus — beyond a simple selector match.
		It accounts for <code class="rounded-lg bg-ergo-surface-sunken px-2 text-ergo-on-surface">
			disabled
		</code>,
		<code class="rounded-lg bg-ergo-surface-sunken px-2 text-ergo-on-surface">aria-disabled</code>,
		<code class="rounded-lg bg-ergo-surface-sunken px-2 text-ergo-on-surface">inert</code> subtrees, hidden
		elements (attribute and computed style), and explicit tabindex overrides.
	</p>
	<div
		bind:this={probeRegion}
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
		This is a CSS class, not a JS export. It replaces the former
		<code class="rounded-lg bg-ergo-surface-sunken px-2 text-ergo-on-surface">srOnly</code> class
		string, which could not work in a consuming app: a Tailwind class string only becomes CSS if the
		consumer's scanner reads the file it appears in, and scanners do not descend into
		<code class="rounded-lg bg-ergo-surface-sunken px-2 text-ergo-on-surface">node_modules</code>.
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
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<div
		class="docs-table-scroll"
		tabindex="0"
		role="region"
		aria-label="Accessibility utilities API reference"
	>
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
	</div>
	<p class="mt-8 text-ergo-on-surface-muted">
		All exports are available from both <code>@ergoui/ergoui</code> and
		<code>@ergoui/ergoui/utils</code>.
		<code>ergo-sr-only</code> is a CSS class from <code>@ergoui/ergoui/styles</code>, not a JS
		export.
	</p>
	<p class="mt-4 text-ergo-on-surface-muted">
		<code>useId</code> and <code>resetIdCounter</code> were removed in Phase 0. Their own JSDoc
		conceded they were not hydration-safe and pointed at the framework instead — Svelte 5 ships
		<code>$props.id()</code>, which is.
	</p>
</section>
