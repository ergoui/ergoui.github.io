<script>
	import DocsHead from '../../../../DocsHead.svelte';
	import { resolve } from '$app/paths';
</script>

<DocsHead
	title="Select"
	description="The text field's box with an arrow of its own, since appearance: none removes the native one: @ergoui/ergoui/more/select."
/>

<header class="docs-page-header">
	<h1 class="docs-page-title">Select</h1>
	<p class="docs-lede">
		The text field's box with an arrow of its own, since <code>appearance: none</code> removes the
		native one: <code>@ergoui/ergoui/more/select</code>.
	</p>
</header>

<hr />

<section>
	<h2>Single Select</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		The arrow is <code>--ergo-select-arrow</code>, an image per scheme, set by the colours (<code>
			@ergoui/ergoui/extra/colors
		</code>) and by a theme: an image in a data URI cannot follow the text colour. Without the
		colours, a select has no arrow. 4rem of end padding keeps a long option clear of it.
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
		Option groups take the same box. The open list is the browser's own.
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
		A multiple select shows its options, so it has no arrow and is at least three touch targets tall
		(10.5rem).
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
		Tab to each select to see the focus ring, the same on every control (see <a
			href={resolve('/docs/more/focus')}
		>
			Focus
		</a>).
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
