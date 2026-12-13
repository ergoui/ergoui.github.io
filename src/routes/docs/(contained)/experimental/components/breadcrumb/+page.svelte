<script>
	import { resolve } from '$app/paths';
</script>

<svelte:head>
	<title>Breadcrumb | ErgoUI</title>
</svelte:head>

<header class="docs-page-header">
	<h1 class="docs-page-title">ergo-breadcrumb</h1>
	<p>
		A trail showing where the current page sits in a hierarchy. Semantic <code>&lt;nav&gt;</code> +
		<code>&lt;ol&gt;</code>, no JavaScript, separators drawn by CSS.
	</p>
</header>

<section>
	<h2>Default</h2>
	<nav class="ergo-breadcrumb" aria-label="Breadcrumb" data-testid="breadcrumb">
		<ol>
			<li><a href={resolve('/docs')}>Docs</a></li>
			<li><a href={resolve('/docs/experimental/components')}>Components</a></li>
			<li>
				<a href={resolve('/docs/experimental/components/breadcrumb')} aria-current="page">
					Breadcrumb
				</a>
			</li>
		</ol>
	</nav>
</section>

<section>
	<h2>The separator is drawn, not written</h2>
	<p class="text-ergo-on-surface-muted">
		The <code>/</code> between items is a CSS <code>::before</code>, so it is never part of the
		document text. That alone is not enough: generated content is exposed to the accessibility tree
		in every current engine, so a bare <code>content: "/"</code> is announced — "Docs slash
		Components slash Breadcrumb". The alternative-text syntax,
		<code>content: "/" / ""</code>, draws the glyph and contributes nothing to the accessible name.
	</p>
	<p class="text-ergo-on-surface-muted">
		An <code>aria-hidden</code> <code>&lt;span&gt;</code> in the markup would work too, and is what most
		libraries ship. It puts a presentational decision in every consumer's HTML, and one they have to remember
		on every instance.
	</p>
</section>

<section>
	<h2>Current page</h2>
	<p class="text-ergo-on-surface-muted">
		The last item carries <code>aria-current="page"</code>, which is what screen readers announce.
		It is also weighted and de-underlined visually — the two channels have to agree, and
		<code>aria-current</code> alone would leave sighted users with a trail whose end looks like every
		other link.
	</p>
	<nav class="ergo-breadcrumb" aria-label="Breadcrumb, single level" data-testid="breadcrumb-short">
		<ol>
			<li><a href={resolve('/docs')} aria-current="page">Docs</a></li>
		</ol>
	</nav>
	<p class="mt-8 text-ergo-on-surface-muted">
		A single-item trail draws no separator at all — the rule targets
		<code>li + li</code>, so there is nothing to suppress.
	</p>
</section>

<section>
	<h2>Wrapping</h2>
	<p class="text-ergo-on-surface-muted">
		A deep trail wraps rather than scrolling sideways or truncating. Truncation hides exactly the
		information the component exists to convey.
	</p>
	<nav class="ergo-breadcrumb" aria-label="Breadcrumb, deep" data-testid="breadcrumb-deep">
		<ol>
			<li><a href={resolve('/docs')}>Documentation</a></li>
			<li><a href={resolve('/docs')}>Element defaults</a></li>
			<li><a href={resolve('/docs')}>Grouping content</a></li>
			<li><a href={resolve('/docs')}>Description lists</a></li>
			<li><a href={resolve('/docs')}>Terms and definitions</a></li>
			<li><a href={resolve('/docs')} aria-current="page">Nested descriptions</a></li>
		</ol>
	</nav>
</section>
