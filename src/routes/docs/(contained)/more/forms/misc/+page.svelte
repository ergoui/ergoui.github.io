<script>
	import DocsHead from '../../../../DocsHead.svelte';
</script>

<DocsHead
	title="Misc Controls"
	description="The colour, range and file inputs, progress, meter and output, each its own unit: @ergoui/ergoui/more/&lt;element>."
/>

<header class="docs-page-header">
	<h1 class="docs-page-title">Miscellaneous Form Controls</h1>
	<p class="docs-lede">
		The colour, range and file inputs, progress, meter and output, each its own unit:
		<code>@ergoui/ergoui/more/&lt;element&gt;</code>.
	</p>
</header>

<hr />

<section>
	<h2>Color Picker</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		At least a touch target in both directions (3.5rem, 49px on a phone), with an edge in the border
		colour around the swatch.
	</p>
	<div class="rounded-lg border border-current/10 p-6">
		<label for="demo-color">Pick a color</label>
		<input id="demo-color" type="color" value="#737373" />
	</div>
</section>

<section>
	<h2>Range Slider</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		Full width, for precision, at least a touch target tall, in the text colour. Its focus ring is
		an outline in the ring's width and colour, because a box-shadow wraps the track awkwardly.
	</p>
	<div class="rounded-lg border border-current/10 p-6">
		<label for="demo-range">Volume</label>
		<input id="demo-range" type="range" min="0" max="100" value="50" />

		<label for="demo-range-steps">Steps (0-10, step=2)</label>
		<input id="demo-range-steps" type="range" min="0" max="10" step="2" value="6" />
	</div>
</section>

<section>
	<h2>File Input</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		A block across the full width, at least a touch target tall. Its button is drawn like the
		library's buttons, 1.5rem before the file name.
	</p>
	<div class="rounded-lg border border-current/10 p-6">
		<label for="demo-file">Upload a file</label>
		<input id="demo-file" type="file" />

		<label for="demo-file-accept">Upload an image</label>
		<input id="demo-file-accept" type="file" accept="image/*" />
	</div>
</section>

<section>
	<h2>Progress Bar</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		Full width and 1.5rem tall, rounded, in the text colour, with one line (3rem) below it.
	</p>
	<div class="rounded-lg border border-current/10 p-6">
		<label for="demo-progress-0">Empty (0%)</label>
		<progress id="demo-progress-0" value="0" max="100">0%</progress>

		<label for="demo-progress-30">Partial (30%)</label>
		<progress id="demo-progress-30" value="30" max="100">30%</progress>

		<label for="demo-progress-70">Most (70%)</label>
		<progress id="demo-progress-70" value="70" max="100">70%</progress>

		<label for="demo-progress-100">Complete (100%)</label>
		<progress id="demo-progress-100" value="100" max="100">100%</progress>
	</div>
</section>

<section>
	<h2>Meter</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		The size of a progress bar. Its colours are the browser's, which mark the low, high and optimum
		ranges.
	</p>
	<div class="rounded-lg border border-current/10 p-6">
		<label for="demo-meter-low">Low value (0.2)</label>
		<meter id="demo-meter-low" min="0" max="1" low="0.3" high="0.7" optimum="0.5" value="0.2">
			20%
		</meter>

		<label for="demo-meter-mid">Mid value (0.5)</label>
		<meter id="demo-meter-mid" min="0" max="1" low="0.3" high="0.7" optimum="0.5" value="0.5">
			50%
		</meter>

		<label for="demo-meter-high">High value (0.9)</label>
		<meter id="demo-meter-high" min="0" max="1" low="0.3" high="0.7" optimum="0.5" value="0.9">
			90%
		</meter>
	</div>
</section>

<section>
	<h2>Output</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		Inline and bold (600), so a computed value stands apart from the text around it.
	</p>
	<div class="rounded-lg border border-current/10 p-6">
		<p>The calculated result is: <output>42</output></p>
		<p>Total items selected: <output>7</output></p>
		<p>Current temperature: <output>22.5 C</output></p>
	</div>
</section>
