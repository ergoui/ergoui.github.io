<svelte:head>
	<title>Misc Controls | ErgoUI</title>
</svelte:head>

<header class="docs-page-header">
	<h1 class="docs-page-title">Miscellaneous Form Controls</h1>
	<p class="docs-lede">
		Color pickers, range sliders, file inputs, progress bars, meters, and output elements with their
		specialized ergonomic defaults.
	</p>
</header>

<section>
	<h2>Color Picker</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		The color input gets min-width and min-height of --ergo-touch-min (48px on a phone) for adequate
		touch targets, a visible border, border-radius, and pointer cursor.
	</p>
	<div class="rounded-lg border border-current/10 p-6">
		<label for="demo-color">Pick a color</label>
		<input id="demo-color" type="color" value="#737373" />
	</div>
</section>

<section>
	<h2>Range Slider</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		Range inputs get full width, min-height for touch targets, pointer cursor, and accent-color:
		currentColor. The focus ring uses outline instead of box-shadow because box-shadow renders
		poorly around slider tracks.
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
		File inputs get block display, full width, and min-height for touch targets. The
		::file-selector-button receives button-like styling (border, border-radius, subtle background,
		pointer cursor) with a right margin for separation from the filename.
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
		Progress elements get block display, full width, 1.5rem height, border-radius, overflow hidden,
		and accent-color: currentColor. They have 2rem bottom margin for vertical rhythm.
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
		Meter elements share the same dimensions and styling as progress bars. They display values
		within a known range, with low/high/optimum zones for browser-native coloring.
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
		The output element gets inline-block display and font-weight 600 to visually distinguish
		computed/dynamic values from regular text.
	</p>
	<div class="rounded-lg border border-current/10 p-6">
		<p>The calculated result is: <output>42</output></p>
		<p>Total items selected: <output>7</output></p>
		<p>Current temperature: <output>22.5 C</output></p>
	</div>
</section>
