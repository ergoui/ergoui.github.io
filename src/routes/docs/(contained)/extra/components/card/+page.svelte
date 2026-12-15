<script>
	import DocsHead from '../../../../DocsHead.svelte';
</script>

<DocsHead
	title="Card"
	description="A box on the raised surface, with an edge, that spaces what is in it."
/>

<header class="docs-page-header">
	<h1 class="docs-page-title">ergo-card</h1>
	<p class="docs-lede">A box on the raised surface, with an edge, that spaces what is in it.</p>
</header>

<hr />

<section>
	<h2>A Plain Box</h2>
	<article class="ergo-card" data-testid="card-empty"></article>

	<article class="ergo-card" data-testid="card-inner-text">Inner text</article>

	<article class="ergo-card" data-testid="card-untrimmed">
		<p class="ergo-trim-off">An untrimmed paragraph.</p>
	</article>

	<article class="ergo-card" data-testid="card-trimmed-top">
		<p class="mb-6">A trimmed paragraph, padded back to a whole line.</p>
	</article>

	<article class="ergo-card" data-testid="card-compact-trimmed">
		<p class="ergo-trim-ex-compact">A compact-trimmed paragraph, padded back to a half line.</p>
	</article>

	<p>
		Empty, the card is its padding: half a line on every side, one line in all. Content goes
		straight in, spaced in whole lines.
	</p>
</section>

<section>
	<h2>Header, Body, Footer</h2>
	<article class="ergo-card" data-testid="card-regions">
		<header class="ergo-card-header"><h3>Analytical engine</h3></header>
		<div class="ergo-card-body">
			<p>Programmable, in principle, since 1837.</p>
			<p>It was never finished.</p>
		</div>
		<footer class="ergo-card-footer"><p>Charles Babbage</p></footer>
	</article>

	<p>
		Each region is padded as the card is, half a line on every side, so two regions in a row are a
		line apart.
	</p>
</section>

<section>
	<h2>Actions</h2>
	<div class="ergo-lt-grid gap-x-12 gap-y-0" data-testid="card-actions">
		<article class="ergo-card">
			<header class="ergo-card-header"><h3>Difference engine</h3></header>
			<div class="ergo-card-body"><p>Tabulates polynomials.</p></div>
			<footer class="ergo-card-footer">
				<button type="button">Open</button>
				<button type="button">Share</button>
			</footer>
		</article>
		<article class="ergo-card">
			<header class="ergo-card-header"><h3>Analytical engine</h3></header>
			<div class="ergo-card-body">
				<p>Programmable, in principle, since 1837, with a store, a mill and punched cards.</p>
				<p>It was never finished.</p>
			</div>
			<footer class="ergo-card-footer">
				<button type="button">Open</button>
				<button type="button">Share</button>
			</footer>
		</article>
	</div>

	<p>
		The footer is the action zone. In a row, cards stretch to one height and each footer sits at the
		bottom.
	</p>
</section>
