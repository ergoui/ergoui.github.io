<script>
	import DocsHead from '../../../DocsHead.svelte';
	import { resolve } from '$app/paths';
	import SectionIndex from '../../../SectionIndex.svelte';
</script>

<DocsHead
	title="Layouts"
	description="Ten layouts. Nine react to the space they are given, with no media query; the app shell changes at the laptop tier. All are experimental; the docs' covers use the centre."
/>

<header class="docs-page-header">
	<h1 class="docs-page-title">Layout primitives</h1>
	<p class="docs-lede">
		Ten layouts. Nine react to the space they are given, with no media query; the app shell changes
		at the laptop tier. All are <a href={resolve('/docs/extra')}>experimental</a>; the docs' covers
		use the centre.
	</p>
</header>

<hr />

<section>
	<h2>Patterns</h2>
	<SectionIndex parent="/docs/extra/layouts" />
</section>
