<script>
	import DocsHead from '../../../../DocsHead.svelte';
	/** @param {string} id */
	function open(id) {
		const el = /** @type {HTMLDialogElement | null} */ (document.getElementById(id));
		el?.showModal();
	}
</script>

<DocsHead
	title="Dialog"
	description="A modal on the native &lt;dialog>, laid out as a card. Esc or a click outside closes it, and the page behind stays still, dimmed and blurred. Name it with aria-labelledby or aria-label."
/>

<header class="docs-page-header">
	<h1 class="docs-page-title">ergo-dialog</h1>
	<p class="docs-lede">
		A modal on the native <code>&lt;dialog&gt;</code>, laid out as a card. Esc or a click outside
		closes it, and the page behind stays still, dimmed and blurred. Name it with
		<code>aria-labelledby</code> or <code>aria-label</code>.
	</p>
</header>

<hr />

<section aria-label="Examples">
	<p class="ergo-lt-cluster gap-y-12 ergo-trim-off">
		<button onclick={() => open('dialog-structured')}>Open structured dialog</button>
		<button onclick={() => open('dialog-body')}>Open body-only dialog</button>
		<button onclick={() => open('dialog-wide')}>Open wide dialog</button>
		<button onclick={() => open('dialog-esc-only')}>Open Esc-only dialog</button>
		<button onclick={() => open('dialog-scrolling')}>Open scrolling dialog</button>
		<button onclick={() => open('dialog-unblurred')}>Open unblurred dialog</button>
	</p>
	<dialog
		id="dialog-structured"
		class="ergo-dialog"
		closedby="any"
		aria-labelledby="dialog-structured-title"
	>
		<header class="ergo-dialog-header">
			<h3 class="ergo-dialog-title" id="dialog-structured-title">Delete project</h3>
			<form method="dialog">
				<button class="ergo-dialog-close" aria-label="Close">&times;</button>
			</form>
		</header>
		<div class="ergo-dialog-body">
			<p>This removes the project and all of its data, and cannot be undone.</p>
		</div>
		<footer class="ergo-dialog-footer">
			<form method="dialog"><button>Cancel</button></form>
			<form method="dialog"><button>Delete</button></form>
		</footer>
	</dialog>
	<dialog id="dialog-body" class="ergo-dialog" closedby="any" aria-label="Changes saved">
		<div class="ergo-dialog-body">
			<p>Your changes have been saved.</p>
			<form method="dialog"><button>OK</button></form>
		</div>
	</dialog>
	<dialog
		id="dialog-wide"
		class="ergo-dialog"
		closedby="any"
		style="--ergo-dialog-width: var(--ergo-line-width)"
		aria-labelledby="dialog-wide-title"
	>
		<header class="ergo-dialog-header">
			<h3 class="ergo-dialog-title" id="dialog-wide-title">Release notes</h3>
			<form method="dialog">
				<button class="ergo-dialog-close" aria-label="Close">&times;</button>
			</form>
		</header>
		<div class="ergo-dialog-body">
			<p><code>--ergo-dialog-width: var(--ergo-line-width)</code></p>
		</div>
	</dialog>
	<dialog id="dialog-esc-only" class="ergo-dialog" aria-labelledby="dialog-esc-only-title">
		<header class="ergo-dialog-header">
			<h3 class="ergo-dialog-title" id="dialog-esc-only-title">Unsaved changes</h3>
			<form method="dialog">
				<button class="ergo-dialog-close" aria-label="Close">&times;</button>
			</form>
		</header>
		<div class="ergo-dialog-body">
			<p>No <code>closedby="any"</code>: a click outside leaves it open.</p>
		</div>
	</dialog>
	<dialog
		id="dialog-scrolling"
		class="ergo-dialog ergo-no-scroll-lock"
		closedby="any"
		aria-labelledby="dialog-scrolling-title"
	>
		<header class="ergo-dialog-header">
			<h3 class="ergo-dialog-title" id="dialog-scrolling-title">Notes</h3>
			<form method="dialog">
				<button class="ergo-dialog-close" aria-label="Close">&times;</button>
			</form>
		</header>
		<div class="ergo-dialog-body">
			<p><code>ergo-no-scroll-lock</code>: the page behind still scrolls.</p>
		</div>
	</dialog>
	<dialog
		id="dialog-unblurred"
		class="ergo-dialog backdrop:backdrop-blur-none"
		closedby="any"
		aria-labelledby="dialog-unblurred-title"
	>
		<header class="ergo-dialog-header">
			<h3 class="ergo-dialog-title" id="dialog-unblurred-title">Search</h3>
			<form method="dialog">
				<button class="ergo-dialog-close" aria-label="Close">&times;</button>
			</form>
		</header>
		<div class="ergo-dialog-body">
			<p><code>backdrop:backdrop-blur-none</code>: the page behind is dimmed, not blurred.</p>
		</div>
	</dialog>
</section>
