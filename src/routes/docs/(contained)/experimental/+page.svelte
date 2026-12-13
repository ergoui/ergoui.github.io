<script>
	import SectionIndex from '../../SectionIndex.svelte';
</script>

<svelte:head>
	<title>Experimental | ErgoUI</title>
</svelte:head>

<header class="docs-page-header">
	<h1 class="docs-page-title">Experimental</h1>
	<p class="docs-lede">
		Built, shipped in <code>@ergoui/ergoui</code> and shown here, but in no other entry point and
		outside the default test run, so any of it may change or go. <code>ERGO_EXPERIMENTAL=1</code> runs
		its tests.
	</p>
</header>

<section>
	<h2>Theme and colour</h2>
	<p>
		The tokens, the semantic layer, eigengrau and the hue families stay in the stable library,
		because the element defaults resolve through them; their pages and tests are here.
	</p>
	<SectionIndex hrefs={['/docs/experimental/tokens', '/docs/experimental/theme']} />
	<SectionIndex parent="/docs/experimental/colors" />
	<SectionIndex parent="/docs/experimental/themes" />
</section>

<section>
	<h2>Components</h2>
	<SectionIndex parent="/docs/experimental/components" includeParent />
</section>

<section>
	<h2>Layouts</h2>
	<SectionIndex parent="/docs/experimental/layouts" includeParent />
</section>
