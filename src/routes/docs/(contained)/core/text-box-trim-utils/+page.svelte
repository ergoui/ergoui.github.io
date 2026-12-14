<script>
	import DocsHead from '../../../DocsHead.svelte';
</script>

<DocsHead
	title="text-box-trim utilities"
	description="Text trimmed to its x-height and baseline, with its padding on top, so a box of text is whole lines tall and its baselines sit on the lines, in any face."
/>

<header class="docs-page-header">
	<h1 class="docs-page-title">text-box-trim utilities</h1>
	<p class="docs-lede">
		Text trimmed to its x-height and baseline, with its padding on top, so a box of text is whole
		lines tall and its baselines sit on the lines, in any face.
	</p>
</header>

<hr />

<section>
	<h2 class="mb-0">On by default</h2>
	<p>
		With the element defaults, <code>p</code>, <code>h1</code>–<code>h6</code>, <code>li</code>,
		<code>dt</code>, <code>dd</code>, <code>figcaption</code> and <code>address</code> trim. An
		<code>li</code>
		or
		<code>dd</code> holding a block does not, because its text cannot end the box. Without
		<code>text-box</code> support, nothing trims.
	</p>
	<p class="bg-current/10">Trimmed: whole lines, the baseline on a line.</p>
	<p class="bg-current/10 ergo-trim-off">Untrimmed: whole lines, the baseline between two.</p>
</section>

<section>
	<h2 class="mb-0">For a subtree</h2>
	<p>
		Three utilities set the trim for everything inside, the nearest winning. Compact is for text in
		a box padded by half a line, so its baselines still land on the lines.
	</p>
	<dl>
		<dt><code>ergo-trim</code></dt>
		<dd>whole lines, the default</dd>
		<dt><code>ergo-trim-compact</code></dt>
		<dd>half lines</dd>
		<dt><code>ergo-trim-off</code></dt>
		<dd>off</dd>
	</dl>
	<!-- Compact text ends the box half a line past a line; the margin's extra half
	     puts what follows back on the lines. -->
	<div class="mb-18 bg-current/10 p-6 ergo-trim-compact">
		<p class="mb-0">
			In <code>ergo-trim-compact</code>, padded by half a line: each baseline on a line.
		</p>
	</div>
</section>

<section>
	<h2 class="mb-0">Any other box</h2>
	<p>
		<code>ergo-trim-box</code> trims a box the default does not reach, such as a <code>div</code> or a
		flex item holding text. Not on a box holding text elements, whose padding would add to its own.
	</p>
	<div class="flex flex-wrap gap-x-12">
		<span class="ergo-trim-box">A trimmed flex item</span>
		<span>An untrimmed one</span>
	</div>
</section>
