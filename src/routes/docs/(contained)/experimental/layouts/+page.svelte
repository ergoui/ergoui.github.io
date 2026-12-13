<script>
	import { resolve } from '$app/paths';
	import SectionIndex from '../../../SectionIndex.svelte';
</script>

<svelte:head>
	<title>Layouts | ErgoUI</title>
</svelte:head>

<header class="docs-page-header">
	<h1 class="docs-page-title">Layout primitives</h1>
	<p class="docs-lede">
		Ten layouts without a media query: each reacts to the space it is given rather than to the size
		of the window. All are <a href={resolve('/docs/experimental')}>experimental</a>; the docs'
		covers use the centre.
	</p>
</header>

<section>
	<h2>Patterns</h2>
	<SectionIndex parent="/docs/experimental/layouts" />
</section>
