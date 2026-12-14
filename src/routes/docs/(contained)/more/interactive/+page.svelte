<script>
	import DocsHead from '../../../DocsHead.svelte';
</script>

<DocsHead
	title="Interactive"
	description="The elements that open and close: details, and the native dialog."
/>

<header class="docs-page-header">
	<h1 class="docs-page-title">Interactive</h1>
	<p class="docs-lede">The elements that open and close: details, and the native dialog.</p>
</header>

<hr />

<section>
	<h2>Details &amp; Summary</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		A summary is a whole touch target, semibold, with a pointer cursor, and a details keeps a line
		below it. One unit, <code>@ergoui/ergoui/more/details</code>, because a summary exists only
		inside a details.
	</p>
	<div class="rounded-lg border border-current/10 p-6">
		<details>
			<summary>What is Critical Print Size?</summary>
			<p>
				Critical Print Size (CPS) is the smallest print size at which reading speed reaches its
				maximum; below it, reading slows as text gets smaller. ErgoUI treats it as a floor, not a
				target: every step of the type scale clears it, and the base step is a reserve above it for
				readers whose CPS is larger.
			</p>
		</details>
		<details>
			<summary>Why x-height anchoring?</summary>
			<p>
				The same font-size draws a different x-height in every face: at 1rem, 0.56rem in B612 and
				0.45rem in Times New Roman (measured). The scale sets the x-height instead, so a step is the
				same size in any face.
			</p>
		</details>
		<details open>
			<summary>This one starts open</summary>
			<p>
				A details with the <code>open</code> attribute starts open.
			</p>
		</details>
	</div>
</section>

<section>
	<h2>Dialog</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		A dialog is the raised surface, as wide as its content up to the line width (90% of a narrower
		screen), with an edge forced colours draws. Opened modally, it dims and blurs the page behind,
		and the page stops scrolling; <code>ergo-no-scroll-lock</code> on the dialog opts it out of the
		lock. Tailwind's <code>backdrop:</code> variant changes the overlay on one dialog.
	</p>
	<div class="rounded-lg border border-current/10 p-6">
		<p>
			Click the button to open a native <code>&lt;dialog&gt;</code> element.
		</p>
		<button onclick={() => document.getElementById('demo-dialog')?.showModal()}>Open Dialog</button>
		<dialog id="demo-dialog" aria-labelledby="demo-dialog-title">
			<h3 id="demo-dialog-title">Dialog Title</h3>
			<p>A native dialog, opened modally. Esc closes it, and so does the button.</p>
			<form method="dialog">
				<button>Close</button>
			</form>
		</dialog>
	</div>
</section>
