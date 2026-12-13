<svelte:head>
	<title>Checkbox &amp; Radio | ErgoUI</title>
</svelte:head>

<header class="docs-page-header">
	<h1 class="docs-page-title">Checkbox &amp; Radio Forms</h1>
	<p class="docs-lede">
		Checkboxes and radio buttons preserve native appearance, sized to 2.25rem with pointer cursor
		and <code>accent-color: currentColor</code>. A wrapping <code>&lt;label&gt;</code> carries the touch
		target, since the control itself cannot. Focus rings appear on keyboard navigation.
	</p>
</header>

<section>
	<h2>Checkboxes</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		Native checkbox appearance is preserved (no <code>appearance: none</code>). The 2.25rem sizing
		makes them larger than browser defaults while keeping the OS-native look. No border or
		border-radius is declared — user agents ignore both on native-appearance checkboxes, so those
		declarations would render nothing. Each control is wrapped in a <code>&lt;label&gt;</code>,
		which the library sizes to <code>--ergo-touch-min</code> so the whole row is the hit area.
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
		Radio buttons get their circular shape from the native control. They share the same 2.25rem
		sizing, <code>accent-color</code>, and label-carried touch target as checkboxes.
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
		ErgoUI intentionally does not use appearance:none on checkboxes and radios. This preserves the
		OS-native checked indicators (checkmark and filled circle) which users already understand. The
		accent-color: currentColor ensures the checked state adapts to the text color.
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
		Tab through the checkboxes and radios below to see the box-shadow focus ring. The ring uses
		--ergo-ring tokens for consistent appearance across all form elements.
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
