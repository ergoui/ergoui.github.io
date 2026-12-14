<script>
	import DocsHead from '../../../../DocsHead.svelte';
</script>

<DocsHead
	title="Nav List"
	description="Vertical navigation with nesting and an active state, for sidebars. Semantic &lt;nav> and &lt;ul>, no JavaScript."
/>

<header class="docs-page-header">
	<h1 class="docs-page-title">ergo-nav-list</h1>
	<p class="docs-lede">
		Vertical navigation with nesting and an active state, for sidebars. Semantic
		<code>&lt;nav&gt;</code> and <code>&lt;ul&gt;</code>, no JavaScript.
	</p>
</header>

<hr />

<section>
	<h2>Default</h2>
	<nav class="ergo-nav-list" aria-label="Documentation" data-testid="nav-list">
		<ul>
			<li><a href="#start">Getting started</a></li>
			<li><a href="#tokens">Design tokens</a></li>
			<li>
				<a href="#components" aria-current="page">Components</a>
				<ul>
					<li><a href="#breadcrumb">Breadcrumb</a></li>
					<li><a href="#pagination">Pagination</a></li>
					<li><a href="#nav-list">Nav list</a></li>
				</ul>
			</li>
			<li><a href="#layouts">Layout primitives</a></li>
		</ul>
	</nav>
</section>

<section>
	<h2>Why these links are not underlined</h2>
	<p class="text-ergo-on-surface-muted">
		Everywhere else in ErgoUI a solid underline means "link", and with
		<code>--ergo-link-color</code> defaulting to <code>inherit</code> it is the only signal a link
		has. Inside a navigation landmark the rule inverts: each link is a discrete target in a list of
		targets, and the layout carries the affordance. WCAG 1.4.1 is about links
		<em>within blocks of text</em>, which these are not.
	</p>
	<p class="text-ergo-on-surface-muted">
		The underline returns on hover, and the focus ring on keyboard focus, so both interaction
		channels still confirm the target before it is used. Tab through the list above to see it.
	</p>
</section>

<section>
	<h2>The current item is marked twice</h2>
	<p class="text-ergo-on-surface-muted">
		<code>aria-current="page"</code> for assistive technology, and visually a weight change
		<em>plus</em> a start-edge marker. The marker makes it legible without colour: a tint alone would
		fail WCAG 1.4.1 for anyone who cannot tell it from the surface around it.
	</p>
	<nav class="ergo-nav-list" aria-label="Settings" data-testid="nav-list-current">
		<ul>
			<li><a href="#profile">Profile</a></li>
			<li><a href="#account" aria-current="page">Account</a></li>
			<li><a href="#billing">Billing</a></li>
		</ul>
	</nav>
</section>

<section>
	<h2>Nesting</h2>
	<p class="text-ergo-on-surface-muted">
		Nesting indents the <em>label</em>, not the box, so every target keeps both edges and the full
		width, and the deepest items, usually the most numerous, are not the smallest targets. Not
		padding on the nested <code>&lt;ul&gt;</code>, which would shrink the target once per level.
	</p>
	<nav class="ergo-nav-list" aria-label="Deeply nested" data-testid="nav-list-nested">
		<ul>
			<li>
				<a href="#one">Level one</a>
				<ul>
					<li>
						<a href="#two">Level two</a>
						<ul>
							<li><a href="#three">Level three</a></li>
						</ul>
					</li>
				</ul>
			</li>
		</ul>
	</nav>
</section>
