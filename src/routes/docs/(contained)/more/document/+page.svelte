<script>
	import DocsHead from '../../../DocsHead.svelte';
</script>

<DocsHead
	title="Document"
	description="The body, whose text every element inherits, and the address, for contact information."
/>

<header class="docs-page-header">
	<h1 class="docs-page-title">Document</h1>
	<p class="docs-lede">
		The body, whose text every element inherits, and the address, for contact information.
	</p>
</header>

<hr />

<section>
	<h2>Body</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		Body text is the base step, one line to a line, and the root has the same leading, so
		<code>1rlh</code> is one line anywhere. Words wrap inside the line: a word wider than the column
		breaks, and with a <code>lang</code> on the page it hyphenates. Code never hyphenates.
	</p>
	<div class="max-w-60 rounded-lg border border-current/10 p-6">
		<p>
			A narrow column still holds <code>getFocusableElements</code> and the address https://ergoui.github.io/docs/core/text-box-trim-utils,
			and hyphenates incomprehensibilities.
		</p>
	</div>
</section>

<section>
	<h2>Address</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		Contact information, upright rather than the browser's italic, which is harder to read at
		length, and a line below it, like a paragraph.
	</p>
	<div class="rounded-lg border border-current/10 p-6">
		<address>
			123 Ergonomic Way<br />
			San Francisco, CA 94102<br />
			United States
		</address>

		<address>
			Contact: support@example.com<br />
			Phone: (555) 123-4567
		</address>
	</div>
</section>
