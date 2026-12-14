<script>
	import DocsHead from '../../../DocsHead.svelte';
	import { resolve } from '$app/paths';
	import SectionIndex from '../../../SectionIndex.svelte';
</script>

<DocsHead
	title="Components"
	description="Semantic markup plus a class name, with a script only where the behaviour needs one: tabs, a menu of actions and the tooltip fallback. All are experimental."
/>

<header class="docs-page-header">
	<h1 class="docs-page-title">Components</h1>
	<p class="docs-lede">
		Semantic markup plus a class name, with a script only where the behaviour needs one: tabs, a
		menu of actions and the tooltip fallback. All are <a href={resolve('/docs/extra')}>
			experimental
		</a>.
	</p>
</header>

<hr />

<section>
	<h2>Patterns</h2>
	<SectionIndex parent="/docs/extra/components" />
</section>

<section>
	<h2>What they have in common</h2>
	<p>
		Interaction colour is <code>color-mix(in srgb, currentColor N%, transparent)</code>, so a
		component takes its palette from whatever it is placed on. Colour that means something comes
		from the <a href={resolve('/docs/extra/colors/semantic')}>semantic tokens</a>, never a palette
		stop, so it follows the region it sits in.
	</p>
	<p>
		Everywhere else a solid underline means "link" and nothing else may wear one. Inside a
		navigation landmark the rule inverts: the nav list, the pagination and a dropdown's links drop
		it at rest, because they are discrete targets in a list and the layout carries the affordance.
		It returns on hover, and the focus ring covers the keyboard.
	</p>
	<p>
		The breadcrumb and pager at the top and foot of this page are the components themselves, not
		screenshots of them.
	</p>
</section>
