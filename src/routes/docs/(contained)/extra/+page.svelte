<script>
	import SectionIndex from '../../SectionIndex.svelte';
</script>

<svelte:head>
	<title>Extra | ErgoUI</title>
</svelte:head>

<header class="docs-page-header">
	<h1 class="docs-page-title">Extra</h1>
	<p class="docs-lede">
		Colour, a theme, layouts and components, built on core and more. Shipped in
		<code>@ergoui/ergoui</code> and shown here, but outside the default test run, so any of it may
		change or go. <code>ERGO_EXPERIMENTAL=1</code> runs its tests.
	</p>
</header>

<section>
	<h2>Theme and colour</h2>
	<p>
		Colour, <code>@ergoui/ergoui/extra/colors</code>, is still held by its contracts. The tokens and
		theme belong to more, whose CSS is held; only their pages are experimental.
	</p>
	<SectionIndex hrefs={['/docs/more/base/tokens', '/docs/more/base/theme']} />
	<SectionIndex parent="/docs/extra/colors" />
	<SectionIndex parent="/docs/extra/themes" />
</section>

<section>
	<h2>Components</h2>
	<SectionIndex parent="/docs/extra/components" includeParent />
</section>

<section>
	<h2>Layouts</h2>
	<SectionIndex parent="/docs/extra/layouts" includeParent />
</section>
