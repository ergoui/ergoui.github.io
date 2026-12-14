<script>
	import DocsHead from '../../../DocsHead.svelte';
</script>

<DocsHead
	title="Focus"
	description="A ring on whatever the keyboard reaches, even where nothing else styles focus. Press Tab to move through the examples."
/>

<header class="docs-page-header">
	<h1 class="docs-page-title">Focus</h1>
	<p class="docs-lede">
		A ring on whatever the keyboard reaches, even where nothing else styles focus. Press
		<kbd>Tab</kbd> to move through the examples.
	</p>
</header>

<hr />

<section data-testid="focus-ring-demo">
	<h2>The ring</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		The ring is a <code>box-shadow</code>, not an <code>outline</code>, for control over its offset
		and colour, and it shows on <code>:focus-visible</code>, so clicking a button or a link draws
		none. Its gap is the system colour <code>Canvas</code>, resolved at the focused element, so it
		follows the element's colour scheme, not the root's.
	</p>

	<div class="mb-12 flex flex-wrap items-center gap-8">
		<button
			class="rounded-lg bg-eigengrau-800 px-8 py-4 text-white"
			data-testid="focus-ring-button"
		>
			Button
		</button>
		<input
			type="text"
			aria-label="A text input"
			placeholder="Text input"
			class="rounded-lg border border-current/20 px-6 py-4"
			data-testid="focus-ring-input"
		/>
		<a href="#fallback" class="underline" data-testid="focus-ring-link">A link element</a>
	</div>

	<dl>
		<dt><code>--ergo-ring-width</code></dt>
		<dd>2px</dd>
		<dt><code>--ergo-ring-offset</code></dt>
		<dd>2px</dd>
		<dt><code>--ergo-ring-color</code></dt>
		<dd><code>currentColor</code></dd>
		<dt><code>--ergo-ring-offset-color</code></dt>
		<dd><code>Canvas</code>, the system colour</dd>
	</dl>
</section>

<section id="fallback">
	<h2>The fallback</h2>
	<p>
		<code>@ergoui/ergoui/more/focus</code> gives every element a ring through
		<code>:where(:focus-visible)</code>, at zero specificity, so a component's or a control's own
		ring always wins. Its outline is transparent, not none: forced colours removes every box-shadow
		and paints outlines in a system colour, so there the outline is the ring. The form controls
		apply <code>ergo-ring</code> themselves. Leave the import out to keep the browser's own ring.
	</p>
</section>
