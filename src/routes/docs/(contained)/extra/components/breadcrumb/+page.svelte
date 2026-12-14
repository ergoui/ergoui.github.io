<script>
	import DocsHead from '../../../../DocsHead.svelte';
	import { resolve } from '$app/paths';
</script>

<DocsHead
	title="Breadcrumb"
	description="A trail showing where the current page sits in a hierarchy. Semantic &lt;nav> and &lt;ol>, no JavaScript, separators drawn by CSS."
/>

<header class="docs-page-header">
	<h1 class="docs-page-title">ergo-breadcrumb</h1>
	<p class="docs-lede">
		A trail showing where the current page sits in a hierarchy. Semantic <code>&lt;nav&gt;</code>
		and
		<code>&lt;ol&gt;</code>, no JavaScript, separators drawn by CSS.
	</p>
</header>

<hr />

<section>
	<h2>Default</h2>
	<nav class="ergo-breadcrumb" aria-label="Breadcrumb" data-testid="breadcrumb">
		<ol>
			<li><a href={resolve('/docs')}>Docs</a></li>
			<li><a href={resolve('/docs/extra/components')}>Components</a></li>
			<li>
				<a href={resolve('/docs/extra/components/breadcrumb')} aria-current="page"> Breadcrumb </a>
			</li>
		</ol>
	</nav>
</section>

<section>
	<h2>The separator is drawn, not written</h2>
	<p class="text-ergo-on-surface-muted">
		The <code>/</code> between items is a CSS <code>::before</code>, so it is never part of the
		document text. Generated content is announced, so a bare <code>content: "/"</code> would read
		"Docs slash Components slash Breadcrumb"; <code>content: "/" / ""</code> draws the glyph with
		empty alternative text. Not an <code>aria-hidden</code> span in the markup, which every page would
		have to remember on every instance.
	</p>
</section>

<section>
	<h2>Current page</h2>
	<p class="text-ergo-on-surface-muted">
		The last item carries <code>aria-current="page"</code>, which screen readers announce, and is
		weighted and not underlined, so the trail's end looks as different as it sounds.
	</p>
	<nav class="ergo-breadcrumb" aria-label="Breadcrumb, single level" data-testid="breadcrumb-short">
		<ol>
			<li><a href={resolve('/docs')} aria-current="page">Docs</a></li>
		</ol>
	</nav>
	<p class="mt-8 text-ergo-on-surface-muted">A single-item trail draws no separator.</p>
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
