<script>
	import DocsHead from '../../../../DocsHead.svelte';
	import { resolve } from '$app/paths';
</script>

<DocsHead
	title="Checkbox &amp; Radio"
	description="Native checkboxes and radios, 2.25rem square, in the text colour. The label that wraps one carries the touch target, since the control cannot: @ergoui/ergoui/more/input-checkbox-radio."
/>

<header class="docs-page-header">
	<h1 class="docs-page-title">Checkbox &amp; Radio</h1>
	<p class="docs-lede">
		Native checkboxes and radios, 2.25rem square, in the text colour. The label that wraps one
		carries the touch target, since the control cannot: <code>
			@ergoui/ergoui/more/input-checkbox-radio
		</code>.
	</p>
</header>

<hr />

<section>
	<h2>Checkboxes</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		A wrapping <code>&lt;label&gt;</code> is a row at least a touch target tall (3.5rem), with 1rem
		between the box and its text, so the text is part of the target. A label beside its control,
		joined by <code>for</code>, keeps the label default. No border is declared: browsers ignore one
		on a native checkbox.
	</p>
	<div class="rounded-lg border border-current/10 p-6">
		<fieldset>
			<legend>Select ergonomic principles</legend>
			<div class="flex flex-col gap-4">
				<label>
					<input type="checkbox" name="principles" value="perceptual" />
					Perceptual Ergonomics
				</label>
				<label>
					<input type="checkbox" name="principles" value="motoric" checked />
					Motoric Ergonomics (checked)
				</label>
				<label>
					<input type="checkbox" name="principles" value="cognitive" checked />
					Cognitive Ergonomics (checked)
				</label>
				<label>
					<input type="checkbox" name="principles" value="semantic" />
					Semantic Ergonomics
				</label>
			</div>
		</fieldset>
	</div>
</section>

<section>
	<h2>Radio Buttons</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		Radios take the same size, colour and wrapping label.
	</p>
	<div class="rounded-lg border border-current/10 p-6">
		<fieldset>
			<legend>Choose primary focus</legend>
			<div class="flex flex-col gap-4">
				<label>
					<input type="radio" name="focus" value="perceptual" />
					Perceptual
				</label>
				<label>
					<input type="radio" name="focus" value="motoric" checked />
					Motoric (selected)
				</label>
				<label>
					<input type="radio" name="focus" value="cognitive" />
					Cognitive
				</label>
				<label>
					<input type="radio" name="focus" value="semantic" />
					Semantic
				</label>
			</div>
		</fieldset>
	</div>
</section>

<section>
	<h2>Native Appearance</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		The platform draws the checkmark and the dot readers already know, in the text colour (<code>
			accent-color: currentColor
		</code>), so they follow any theme. To draw your own, set
		<code>appearance: none</code>.
	</p>
	<div class="rounded-lg border border-current/10 p-6">
		<div class="flex flex-wrap gap-x-16 gap-y-8">
			<div class="flex flex-col gap-4">
				<p class="text-ergo-on-surface-muted">Unchecked</p>
				<label>
					<input type="checkbox" />
					Checkbox
				</label>
				<label>
					<input type="radio" name="native-demo" />
					Radio
				</label>
			</div>
			<div class="flex flex-col gap-4">
				<p class="text-ergo-on-surface-muted">Checked</p>
				<label>
					<input type="checkbox" checked />
					Checkbox
				</label>
				<label>
					<input type="radio" name="native-demo2" checked />
					Radio
				</label>
			</div>
		</div>
	</div>
</section>

<section>
	<h2>Focus Ring</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		Tab through to see the focus ring, the same on every control (see <a
			href={resolve('/docs/more/focus')}
		>
			Focus
		</a>).
	</p>
	<div class="rounded-lg border border-current/10 p-6">
		<div class="flex flex-col gap-4">
			<label>
				<input type="checkbox" />
				Tab here for checkbox focus ring
			</label>
			<label>
				<input type="radio" name="focus-demo" />
				Tab here for radio focus ring
			</label>
			<label>
				<input type="radio" name="focus-demo" />
				And here for another radio
			</label>
		</div>
	</div>
</section>
