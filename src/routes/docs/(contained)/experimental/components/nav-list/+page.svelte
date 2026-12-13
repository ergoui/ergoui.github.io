<svelte:head>
	<title>Nav List | ErgoUI</title>
</svelte:head>

<header class="docs-page-header">
	<h1 class="docs-page-title">ergo-nav-list</h1>
	<p>
		Vertical navigation with nesting and an active state. For sidebars. Semantic
		<code>&lt;nav&gt;</code> + <code>&lt;ul&gt;</code>, no JavaScript.
	</p>
</header>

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
		Everywhere else in ErgoUI, a solid underline means "link" and nothing else may wear one — with
		<code>--ergo-link-color</code> defaulting to <code>inherit</code>, it is the only signal a link
		has. Inside a navigation landmark that reasoning inverts: the link is a discrete block-level
		target in a list of targets, and the affordance comes from the layout rather than the stroke.
		WCAG 1.4.1 is specifically about links <em>within blocks of text</em>, which these are not.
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
		<em>plus</em> a start-edge marker. The marker is what makes it legible without colour — a tint alone
		would fail WCAG 1.4.1 for anyone who cannot separate it from the surrounding surface, which on a low-contrast
		neutral is a large group.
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
		Nesting indents the <em>label</em>, not the box. The obvious implementation —
		<code>padding-inline-start</code> on the nested <code>&lt;ul&gt;</code> — moves the whole target
		inward and shrinks the hit area once per level, so the deepest items end up the smallest targets
		in the sidebar despite usually being the most numerous. Instead each level sets
		<code>--ergo-nav-depth</code> and the link turns it into its own padding: every target keeps both
		edges and the full width, and only the text steps in.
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
