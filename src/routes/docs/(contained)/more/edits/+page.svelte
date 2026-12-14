<svelte:head>
	<title>Edits | ErgoUI</title>
</svelte:head>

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
		<code>--ergo-link-color</code> defaults to <code>inherit</code>, so a link is not a different
		colour from body text. The underline is the <em>only</em> thing marking it. That makes every other
		underline in the library a potential false affordance — text that looks clickable and is not — so
		each one is given a distinguishable stroke rather than left at the UA default.
	</p>
	<p data-testid="underline-demo">
		A <a href="#underlines">link</a> is solid. An <ins>insertion</ins> is doubled. An
		<abbr title="abbreviation">abbr</abbr>
		is dotted. A <u>non-textual annotation</u> is wavy — the rendering the HTML specification itself
		recommends for <code>u</code>, and for this exact reason.
	</p>
	<p class="mt-8 text-ergo-on-surface-muted">
		Set <code>--ergo-link-color</code> and links gain a second, redundant channel. The underlines still
		have to differ: colour alone would fail WCAG 1.4.1.
	</p>
</section>

<section>
	<h2>Struck text</h2>
	<p class="text-ergo-on-surface-muted">
		<code>del</code> and <code>s</code> take a thickness floor of
		<code>max(1px, 0.0625em)</code>, the same one the link underline uses. A UA hairline strike can
		thin to the point of being missed at the small end of the type scale, and a deletion nobody sees
		does not merely lose emphasis — it reverses the meaning of the sentence.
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
