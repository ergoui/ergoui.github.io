<script>
	import DocsHead from '../../../DocsHead.svelte';
</script>

<DocsHead
	title="Edits"
	description="ins and del, the edits a document records, beside the underlines and strikes that look like them."
/>

<header class="docs-page-header">
	<h1 class="docs-page-title">Edits</h1>
	<p class="docs-lede">
		<code>ins</code> and <code>del</code>, the edits a document records, beside the underlines and
		strikes that look like them.
	</p>
</header>

<hr />

<section>
	<h2 id="underlines">Four underlines, four meanings</h2>
	<p class="text-ergo-on-surface-muted">
		A link takes the colour of its text, so its underline is all that marks it, and any other solid
		underline would look clickable. So each of the others has its own stroke.
	</p>
	<p data-testid="underline-demo">
		A <a href="#underlines">link</a> is solid. An <ins>insertion</ins> is doubled. An
		<abbr title="abbreviation">abbr</abbr>
		is dotted. A <u>non-textual annotation</u> is wavy, as the HTML specification recommends for
		<code>u</code>.
	</p>
	<p class="mt-8 text-ergo-on-surface-muted">
		Setting <code>--ergo-link-color</code> gives links a second channel. The strokes still differ, because
		colour alone fails WCAG 1.4.1.
	</p>
</section>

<section>
	<h2>Struck text</h2>
	<p class="text-ergo-on-surface-muted">
		<code>del</code> and <code>s</code> take the link underline's thickness floor,
		<code>max(1px, 0.0625em)</code>. A hairline strike can be missed at the small end of the scale,
		and a deletion nobody sees reverses the sentence.
	</p>
	<p data-testid="strike-demo">
		The meeting is <del>cancelled</del> <ins>moved to Thursday</ins>. Prices shown are
		<s>recommended retail</s> as sold.
	</p>
	<!-- Below body on purpose: a specimen of the strike at the smallest step. -->
	<p class="ergo-text-xs" data-testid="strike-demo-xs">
		The same pair at <code>ergo-text-xs</code>: <del>cancelled</del> <ins>moved to Thursday</ins>.
	</p>
</section>
