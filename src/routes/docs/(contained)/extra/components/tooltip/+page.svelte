<script>
	import DocsHead from '../../../../DocsHead.svelte';
	import { onMount } from 'svelte';
	import { initTooltips } from '@ergoui/ergoui';

	/** Which path this browser takes: its own interestfor, or initTooltips(). */
	let mode = $state('');

	onMount(() => {
		mode =
			'interestForElement' in HTMLButtonElement.prototype
				? 'This browser supports interestfor, so initTooltips() does nothing here.'
				: 'This browser has no interestfor, so initTooltips() is showing these.';
		return initTooltips();
	});

	const usage = `<button interestfor="save-tip" aria-describedby="save-tip">Save</button>
<div id="save-tip" popover="hint" role="tooltip" class="ergo-tooltip">
	Saves a copy to your drafts
</div>`;

	const iconUsage = `<button interestfor="copy-tip" aria-labelledby="copy-tip">
	<svg aria-hidden="true">…</svg>
</button>
<div id="copy-tip" popover="hint" role="tooltip" class="ergo-tooltip">Copy link</div>`;

	const script = `import { initTooltips } from '@ergoui/ergoui';

// Does nothing where the browser has interestfor. Returns a function that undoes it.
const release = initTooltips();`;
</script>

<DocsHead
	title="Tooltip"
	description="A short description of a button or link, shown while it is hovered or focused. A popover=&quot;hint&quot; opened by interestfor on its trigger; where the browser lacks interestfor, initTooltips() does the same."
/>

<header class="docs-page-header">
	<h1 class="docs-page-title">ergo-tooltip</h1>
	<p class="docs-lede">
		A short description of a button or link, shown while it is hovered or focused. A
		<code>popover="hint"</code> opened by <code>interestfor</code> on its trigger; where the browser
		lacks <code>interestfor</code>, <code>initTooltips()</code> does the same.
	</p>
</header>

<hr />

<section>
	<h2>Hover or Focus</h2>
	<p class="text-ergo-on-surface-muted">
		Rest the pointer on a button, or Tab to it. The hint waits half a second, so passing over does
		not flash it.
	</p>
	<div class="flex flex-wrap items-center gap-6">
		<button type="button" interestfor="tip-save" aria-describedby="tip-save">Save</button>
		<div id="tip-save" popover="hint" role="tooltip" class="ergo-tooltip">
			Saves a copy to your drafts
		</div>

		<button
			type="button"
			interestfor="tip-copy"
			aria-labelledby="tip-copy"
			class="inline-flex items-center justify-center"
			style="min-width: var(--ergo-touch-min)"
		>
			<svg
				aria-hidden="true"
				viewBox="0 0 24 24"
				width="20"
				height="20"
				fill="none"
				stroke="currentColor"
				stroke-width="2"
			>
				<rect x="8" y="8" width="12" height="12" rx="2" />
				<path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
			</svg>
		</button>
		<div id="tip-copy" popover="hint" role="tooltip" class="ergo-tooltip">Copy link</div>

		<a href="#tooltip-usage" interestfor="tip-usage" aria-describedby="tip-usage">Usage</a>
		<div id="tip-usage" popover="hint" role="tooltip" class="ergo-tooltip">
			Jumps to the markup at the foot of this page
		</div>
	</div>
	<p class="mt-8 text-ergo-on-surface-muted" data-testid="tooltip-mode">{mode}</p>
</section>

<section>
	<h2>Staying and Going</h2>
	<p class="text-ergo-on-surface-muted">
		WCAG 1.4.13 asks three things of anything shown on hover or focus, and the hint does all three.
		It can be <strong>dismissed</strong> without moving: Esc closes it, and that press closes
		nothing else. It is <strong>hoverable</strong>: the pointer can cross the gap and rest on it
		without it closing. It is <strong>persistent</strong>: it stays until the pointer or focus
		leaves, a quarter of a second after.
	</p>
</section>

<section>
	<h2>A Description, or a Name</h2>
	<p class="text-ergo-on-surface-muted">
		On a button that has a name, the hint is its description: <code>aria-describedby</code>, read
		after the name. On an icon button it says what the button is, so it is the name:
		<code>aria-labelledby</code>, as on the copy button above. Either way a screen reader reads it
		whether or not it is showing, and without any script.
	</p>
	<p class="text-ergo-on-surface-muted">
		Touch has no hover, and many readers never hover. Nothing anyone needs may be only in a hint,
		and it holds text, not links or buttons, which could not be reached before it closed.
	</p>
</section>

<section>
	<h2>Position and Colour</h2>
	<p class="text-ergo-on-surface-muted">
		Above its trigger and centred on it, below when there is no room above, and shifted along to
		stay a gutter clear of the side of the screen. There is no arrow: after a flip it would point
		away from the trigger. The colours are the text and surface tokens swapped, so the hint stands
		off any surface at the full text contrast, in both schemes.
	</p>
	<div class="flex justify-between gap-6" data-testid="tooltip-edges">
		<button type="button" interestfor="tip-start" aria-describedby="tip-start">Start</button>
		<div id="tip-start" popover="hint" role="tooltip" class="ergo-tooltip">
			Near the side, it shifts along instead of running off
		</div>
		<button type="button" interestfor="tip-end" aria-describedby="tip-end">End</button>
		<div id="tip-end" popover="hint" role="tooltip" class="ergo-tooltip">
			And the same at the other side
		</div>
	</div>
</section>

<section id="tooltip-usage">
	<h2>Usage</h2>
	<p class="text-ergo-on-surface-muted">
		The trigger is a <code>&lt;button&gt;</code> or an <code>&lt;a href&gt;</code>, which a keyboard
		can reach. <code>--ergo-tooltip-max-width</code> caps the width (<code>32rem</code>).
	</p>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<pre tabindex="0" role="region" aria-label="Markup example"><code>{usage}</code></pre>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<pre tabindex="0" role="region" aria-label="Icon button example"><code>{iconUsage}</code></pre>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<pre tabindex="0" role="region" aria-label="Script example"><code>{script}</code></pre>
</section>
