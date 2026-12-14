<script>
	import DocsHead from '../../../../DocsHead.svelte';
	const usage = `<p class="ergo-divider">or</p>

<h3 class="ergo-divider">Yesterday</h3>`;

	const breaks = `<hr>

<div class="ergo-lt-cluster">
	<button type="button">Bold</button>
	<button type="button">Italic</button>
	<hr aria-orientation="vertical">
	<button type="button">Link</button>
</div>`;
</script>

<DocsHead
	title="Divider"
	description="A short label with a rule either side of it. The class goes on the element the label already is, a paragraph or a heading. A break with no label is an &lt;hr> and needs no class."
/>

<header class="docs-page-header">
	<h1 class="docs-page-title">ergo-divider</h1>
	<p class="docs-lede">
		A short label with a rule either side of it. The class goes on the element the label already is,
		a paragraph or a heading. A break with no label is an <code>&lt;hr&gt;</code> and needs no class.
	</p>
</header>

<hr />

<section>
	<h2>A Label Between Two Rules</h2>
	<p class="text-ergo-on-surface-muted">
		Between two ways to do one thing, the label is a paragraph:
	</p>
	<div class="mx-auto max-w-3xl" data-testid="divider-or">
		<button type="button" class="w-full">Sign in with a passkey</button>
		<p class="ergo-divider">or</p>
		<button type="button" class="w-full">Sign in with a password</button>
	</div>
	<p class="mt-12 text-ergo-on-surface-muted">
		Above a group a reader may want to jump to, it is a heading. It keeps the size and leading of
		the text around it: it labels a break rather than opening a section in large type.
	</p>
	<div data-testid="divider-heading">
		<p>Moved the meeting to Thursday.</p>
		<h3 class="ergo-divider">Yesterday</h3>
		<p>Draft agenda attached.</p>
		<p>Can everyone make 10:00?</p>
	</div>
</section>

<section>
	<h2>The Two Breaks Without a Label</h2>
	<p class="text-ergo-on-surface-muted">
		The element defaults draw both, and neither needs a class. A thematic break between paragraphs
		is an <code>&lt;hr&gt;</code>:
	</p>
	<div data-testid="divider-hr">
		<p>The first part ends here.</p>
		<hr />
		<p>The second begins with a change of subject.</p>
	</div>
	<p class="text-ergo-on-surface-muted">
		Between groups in a row, it is an <code>&lt;hr&gt;</code> with
		<code>aria-orientation="vertical"</code>. The rule is drawn from that attribute, which is what a
		screen reader announces, so the rule drawn and the rule announced cannot disagree. It stands as
		tall as the row, and the row's gap spaces it.
	</p>
	<div class="ergo-lt-cluster" data-testid="divider-vertical">
		<button type="button">Bold</button>
		<button type="button">Italic</button>
		<hr aria-orientation="vertical" />
		<button type="button">Link</button>
		<button type="button">Image</button>
	</div>
	<p class="mt-8 text-ergo-on-surface-muted">
		In a row that wraps, a rule can land at the start of a line on its own. Where that matters, keep
		the groups on separate rows instead.
	</p>
</section>

<section>
	<h2>One Rule</h2>
	<p class="text-ergo-on-surface-muted">
		The labelled divider draws a 1px rule in <code>--ergo-border-subtle-color</code>, 30% of the
		text colour, so it is lighter than the text on any surface. It is a grouping cue, not a control,
		so it has no contrast minimum of its own, and forced colours repaints it at full strength. An
		<code>&lt;hr&gt;</code> draws the same rule unless a theme sets <code>--ergo-hr-color</code> and
		<code>--ergo-hr-thickness</code>, as the moleskine theme these docs wear does: a 4px rule in the
		text colour.
	</p>
	<p class="text-ergo-on-surface-muted">
		The rules beside a label are generated content with nothing in them, so they add nothing to what
		is read: the divider above is read as "or". It has no <code>role="separator"</code>, because a
		separator's children are presentational, and the label would no longer be read at all.
	</p>
</section>

<section>
	<h2>Usage</h2>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<pre tabindex="0" role="region" aria-label="Labelled divider example"><code>{usage}</code></pre>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<pre tabindex="0" role="region" aria-label="Breaks without a label"><code>{breaks}</code></pre>
</section>
