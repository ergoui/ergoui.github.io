<script>
	import { resolve } from '$app/paths';
	import SectionIndex from '../../../SectionIndex.svelte';
</script>

<svelte:head>
	<title>Components | ErgoUI</title>
</svelte:head>

<header class="docs-page-header">
	<h1 class="docs-page-title">Components</h1>
	<p class="docs-lede">
		Semantic markup plus a class name, and no JavaScript. The stable components are the two the docs
		navigate by; the rest are <a href={resolve('/docs/experimental')}>experimental</a>.
	</p>
</header>

<section>
	<h2>Patterns</h2>
	<SectionIndex parent="/docs/experimental/components" />
</section>

<section>
	<h2>What they have in common</h2>
	<p>
		Interaction colour is <code>color-mix(in srgb, currentColor N%, transparent)</code>, so a
		component takes its palette from whatever it is placed on. Colour that means something comes
		from the <a href={resolve('/docs/experimental/colors/semantic')}>semantic tokens</a>, never a
		palette stop, so it follows the region it sits in.
	</p>
	<p>
		Inside a navigation landmark the underline rule inverts. Everywhere else a solid underline means
		"link" and nothing else may wear one; <code>ergo-pagination</code> drops it at rest, because its pages
		are discrete targets in a list of targets and the layout already carries the affordance. It returns
		on hover, and the focus ring covers the keyboard.
	</p>
	<p>
		The breadcrumb and pager at the top and foot of this page are the components themselves, not
		screenshots of them.
	</p>
</section>
