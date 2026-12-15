<script>
	import DocsHead from '../../DocsHead.svelte';
	import SectionIndex from '../../SectionIndex.svelte';
</script>

<DocsHead
	title="Extra"
	description="Layouts, components and a theme, built on core and more. Shipped in @ergoui/ergoui and shown here, but not held to their claims, so any of them may change or go; ERGO_EXPERIMENTAL=1 runs their tests. Colour, @ergoui/ergoui/extra/colors, is extra too, and still held by its contracts."
/>

<header class="docs-page-header">
	<h1 class="docs-page-title">Extra</h1>
	<p class="docs-lede">
		Layouts, components and a theme, built on core and more. Shipped in <code>@ergoui/ergoui</code>
		and shown here, but not held to their claims, so any of them may change or go;
		<code>ERGO_EXPERIMENTAL=1</code> runs their tests. Colour,
		<code>@ergoui/ergoui/extra/colors</code>, is extra too, and still held by its contracts.
	</p>
</header>

<hr />

<section>
	<h2>Theme and colour</h2>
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

<section>
	<h2>Tuning</h2>
	<SectionIndex hrefs={['/docs/extra/tuning-bench']} />
</section>
