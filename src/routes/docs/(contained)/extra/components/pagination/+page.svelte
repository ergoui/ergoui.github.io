<script>
	import DocsHead from '../../../../DocsHead.svelte';
</script>

<DocsHead
	title="Pagination"
	description="Page navigation with touch-sized targets. Semantic &lt;nav> and &lt;ol>, no JavaScript."
/>

<header class="docs-page-header">
	<h1 class="docs-page-title">ergo-pagination</h1>
	<p class="docs-lede">
		Page navigation with touch-sized targets. Semantic <code>&lt;nav&gt;</code> and
		<code>&lt;ol&gt;</code>, no JavaScript.
	</p>
</header>

<hr />

<section>
	<h2>Default</h2>
	<p class="text-ergo-on-surface-muted">
		Every target is at least <code>--ergo-touch-min</code> square, a single-digit page included. Pagination
		is a dense row of small targets, and a mis-tap costs a page load.
	</p>
	<nav class="ergo-pagination" aria-label="Pagination" data-testid="pagination">
		<ol>
			<li><a href="#prev" rel="prev">Previous</a></li>
			<li><a href="#p1">1</a></li>
			<li><a href="#p2">2</a></li>
			<li><a href="#p3" aria-current="page">3</a></li>
			<li><a href="#p4">4</a></li>
			<li><a href="#p5">5</a></li>
			<li><a href="#next" rel="next">Next</a></li>
		</ol>
	</nav>
</section>

<section>
	<h2>Truncated ranges</h2>
	<p class="text-ergo-on-surface-muted">
		The ellipsis is a <code>&lt;span&gt;</code>, not a link: there is no page it could go to. It is
		<code>aria-hidden</code>, so it is not announced, and not focusable, so Tab moves between real
		pages only.
	</p>
	<nav
		class="ergo-pagination"
		aria-label="Pagination, truncated"
		data-testid="pagination-truncated"
	>
		<ol>
			<li><a href="#p1">1</a></li>
			<li><span class="ergo-pagination-gap" aria-hidden="true">…</span></li>
			<li><a href="#p11">11</a></li>
			<li><a href="#p12" aria-current="page">12</a></li>
			<li><a href="#p13">13</a></li>
			<li><span class="ergo-pagination-gap" aria-hidden="true">…</span></li>
			<li><a href="#p48">48</a></li>
		</ol>
	</nav>
</section>

<section>
	<h2>Edges</h2>
	<p class="text-ergo-on-surface-muted">
		On the first page there is no previous page, so that control is
		<strong>absent rather than disabled</strong>: a disabled control is still announced, and asks
		the reader to work out why it does nothing.
	</p>
	<nav class="ergo-pagination" aria-label="Pagination, first page" data-testid="pagination-first">
		<ol>
			<li><a href="#p1" aria-current="page">1</a></li>
			<li><a href="#p2">2</a></li>
			<li><a href="#p3">3</a></li>
			<li><a href="#next" rel="next">Next</a></li>
		</ol>
	</nav>
</section>
