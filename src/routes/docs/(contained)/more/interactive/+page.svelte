<svelte:head>
	<title>Interactive | ErgoUI</title>
</svelte:head>

<header class="docs-page-header">
	<h1 class="docs-page-title">Interactive</h1>
	<p class="docs-lede">The elements that open and close: details, and the native dialog.</p>
</header>

<hr />

<section>
	<h2>Details &amp; Summary</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		Summary elements have font-weight 600, pointer cursor, and min-height matching the touch target
		minimum. When open, summary gets a 1rem bottom margin.
	</p>
	<div class="rounded-lg border border-current/10 p-6">
		<details>
			<summary>What is Critical Print Size?</summary>
			<p>
				Critical Print Size (CPS) is the smallest print size at which reading speed reaches its
				maximum. Below CPS, reading speed decreases as text gets smaller. Every step of ErgoUI's
				type scale clears it, and the base step is about twice it: a reserve for readers whose CPS
				is larger.
			</p>
		</details>
		<details>
			<summary>Why x-height anchoring?</summary>
			<p>
				Different fonts at the same font-size can appear very different in size because their
				x-heights differ. By anchoring to x-height, we ensure consistent apparent size regardless of
				font choice.
			</p>
		</details>
		<details open>
			<summary>This one starts open</summary>
			<p>
				Details elements can start in the open state. Notice the 1rem margin below the summary when
				open, creating space for the content.
			</p>
		</details>
	</div>
</section>

<section>
	<h2>Dialog</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		Dialogs are the raised surface, with a 1px transparent border (the edge forced colours draws),
		1rem border-radius, 1.5rem padding, a heavy box-shadow, and max-width of min(90dvw,
		var(--ergo-line-width)). The backdrop uses the theme backdrop color.
	</p>
	<div class="rounded-lg border border-current/10 p-6">
		<p>
			Click the button to open a native <code>&lt;dialog&gt;</code> element.
		</p>
		<button
			class="rounded-lg bg-eigengrau-800 px-8 py-4 text-white"
			onclick={() => document.getElementById('demo-dialog')?.showModal()}
		>
			Open Dialog
		</button>
		<dialog id="demo-dialog">
			<h3>Dialog Title</h3>
			<p>
				This is a native dialog with ErgoUI default styling. It centers on the viewport with a
				backdrop overlay.
			</p>
			<p>The constrained max-width focuses attention on the dialog content.</p>
			<form method="dialog">
				<button class="rounded-lg bg-eigengrau-800 px-8 py-4 text-white">Close</button>
			</form>
		</dialog>
	</div>
</section>
