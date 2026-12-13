<svelte:head>
	<title>Select | ErgoUI</title>
</svelte:head>

<header class="docs-page-header">
	<h1 class="docs-page-title">Select Forms</h1>
	<p class="docs-lede">
		Select elements with custom dropdown arrow (appearance:none + SVG background), visible borders,
		touch-target sizing, and focus ring on keyboard navigation.
	</p>
</header>

<section>
	<h2>Single Select</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		Single select with appearance:none and a custom SVG chevron positioned at the right. The arrow
		uses hardcoded hex colors from the Crameri grayC scale with light-dark() for theme adaptation.
	</p>
	<div class="rounded-lg border border-current/10 p-6">
		<label for="demo-select">Choose an option</label>
		<select id="demo-select">
			<option value="">Select...</option>
			<option value="perceptual">Perceptual Ergonomics</option>
			<option value="motoric">Motoric Ergonomics</option>
			<option value="cognitive">Cognitive Ergonomics</option>
			<option value="semantic">Semantic Ergonomics</option>
		</select>
	</div>
</section>

<section>
	<h2>Select with Option Groups</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		Selects with optgroup elements for categorized options. The custom arrow and styling apply the
		same way.
	</p>
	<div class="rounded-lg border border-current/10 p-6">
		<label for="demo-optgroup">Grouped options</label>
		<select id="demo-optgroup">
			<option value="">Select a principle...</option>
			<optgroup label="Physical">
				<option value="perceptual">Perceptual</option>
				<option value="motoric">Motoric</option>
			</optgroup>
			<optgroup label="Mental">
				<option value="cognitive">Cognitive</option>
				<option value="semantic">Semantic</option>
			</optgroup>
		</select>
	</div>
</section>

<section>
	<h2>Multiple Select</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		Multiple selects get a taller min-height (3x touch target), no dropdown arrow (background-image:
		none), and standard padding without the extra right padding.
	</p>
	<div class="rounded-lg border border-current/10 p-6">
		<label for="demo-multiple">Select multiple (hold Cmd/Ctrl)</label>
		<select id="demo-multiple" multiple>
			<option value="a">Option A</option>
			<option value="b">Option B</option>
			<option value="c">Option C</option>
			<option value="d">Option D</option>
			<option value="e">Option E</option>
			<option value="f">Option F</option>
		</select>
	</div>
</section>

<section>
	<h2>Focus Ring</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		Tab to each select to see the box-shadow focus ring. The ring uses --ergo-ring tokens for
		consistent width, offset, and color across all form elements.
	</p>
	<div class="rounded-lg border border-current/10 p-6">
		<label for="focus-single">Tab to focus this select</label>
		<select id="focus-single">
			<option value="">Focus me...</option>
			<option value="1">First option</option>
			<option value="2">Second option</option>
		</select>

		<label for="focus-multiple">Tab to focus this multiple select</label>
		<select id="focus-multiple" multiple>
			<option value="1">First option</option>
			<option value="2">Second option</option>
			<option value="3">Third option</option>
		</select>
	</div>
</section>
