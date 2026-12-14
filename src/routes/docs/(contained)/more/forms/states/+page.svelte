<script>
	import DocsHead from '../../../../DocsHead.svelte';
</script>

<DocsHead
	title="Form States"
	description="How a disabled control, a placeholder, a label and a fieldset look, the same on every control."
/>

<header class="docs-page-header">
	<h1 class="docs-page-title">Form States &amp; Labels</h1>
	<p class="docs-lede">
		How a disabled control, a placeholder, a label and a fieldset look, the same on every control.
	</p>
</header>

<hr />

<section>
	<h2>Disabled States</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		A disabled control is at half opacity, with a not-allowed cursor (<code>ergo-disabled</code>).
	</p>
	<div class="rounded-lg border border-current/10 p-6">
		<label for="disabled-text">Disabled text input</label>
		<input id="disabled-text" type="text" disabled value="Cannot edit this" />

		<label for="disabled-email">Disabled email input</label>
		<input id="disabled-email" type="email" disabled value="noreply@example.com" />

		<label for="disabled-textarea">Disabled textarea</label>
		<textarea id="disabled-textarea" disabled>Cannot edit this textarea</textarea>

		<label for="disabled-select">Disabled select</label>
		<select id="disabled-select" disabled>
			<option>Cannot change this</option>
		</select>

		<div class="mt-8 flex flex-wrap gap-8">
			<button type="button" disabled>Disabled Button</button>

			<label>
				<input type="checkbox" disabled />
				Disabled Checkbox
			</label>

			<label>
				<input type="checkbox" disabled checked />
				Disabled Checked
			</label>

			<label>
				<input type="radio" name="disabled-radio" disabled />
				Disabled Radio
			</label>

			<label>
				<input type="radio" name="disabled-radio2" disabled checked />
				Disabled Selected
			</label>
		</div>
	</div>
</section>

<section>
	<h2>Placeholder Styling</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		A placeholder is the text colour at 0.65 opacity, which clears 4.5:1 against the field (WCAG
		1.4.3) in both schemes, held by a contract.
	</p>
	<div class="rounded-lg border border-current/10 p-6">
		<label for="placeholder-text">With placeholder</label>
		<input
			id="placeholder-text"
			type="text"
			placeholder="This is placeholder text at 0.65 opacity"
		/>

		<label for="placeholder-email">Email placeholder</label>
		<input id="placeholder-email" type="email" placeholder="user@example.com" />

		<label for="placeholder-textarea">Textarea placeholder</label>
		<textarea id="placeholder-textarea" placeholder="Placeholder text in a textarea..."></textarea>

		<label for="filled-text">With actual value (for comparison)</label>
		<input id="filled-text" type="text" value="This is an actual value at full opacity" />
	</div>
</section>

<section>
	<h2>Label Defaults</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		A label is a bold (600) block, one line (3rem) above its field and nothing below it. The first
		label in its container, and one right after a heading or a legend, has no space above it.
	</p>
	<div class="rounded-lg border border-current/10 p-6">
		<label for="label-first">First label (no space above)</label>
		<input id="label-first" type="text" placeholder="Input after first label" />

		<label for="label-second">Second label (one line above)</label>
		<input id="label-second" type="text" placeholder="Input after second label" />

		<label for="label-third">Third label (one line above)</label>
		<input id="label-third" type="text" placeholder="Input after third label" />
	</div>
</section>

<section>
	<h2>Fieldset &amp; Legend</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		A fieldset is a 1px edge tinted from the text colour (<code>--ergo-border-subtle-color</code>),
		with 1rem of padding, the border paid out of it, so the group stays on the grid. Its legend is
		bold (700), with 0.5rem either side where it breaks the edge.
	</p>
	<div class="rounded-lg border border-current/10 p-6">
		<fieldset>
			<legend>Contact Information</legend>
			<label for="fs-name">Full Name</label>
			<input id="fs-name" type="text" placeholder="Jane Doe" />

			<label for="fs-email">Email Address</label>
			<input id="fs-email" type="email" placeholder="jane@example.com" />

			<label for="fs-phone">Phone Number</label>
			<input id="fs-phone" type="tel" placeholder="+1 (555) 000-0000" />
		</fieldset>

		<fieldset>
			<legend>Preferences</legend>
			<div class="flex flex-col gap-4">
				<label>
					<input type="checkbox" name="prefs" value="newsletter" />
					Subscribe to newsletter
				</label>
				<label>
					<input type="checkbox" name="prefs" value="updates" checked />
					Receive product updates
				</label>
			</div>
		</fieldset>
	</div>
</section>

<section>
	<h2>Nested Fieldsets</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		A nested fieldset draws its own edge and padding inside its parent's.
	</p>
	<div class="rounded-lg border border-current/10 p-6">
		<fieldset>
			<legend>Account Setup</legend>

			<fieldset>
				<legend>Login Credentials</legend>
				<label for="nested-user">Username</label>
				<input id="nested-user" type="text" placeholder="Choose a username" />

				<label for="nested-pass">Password</label>
				<input id="nested-pass" type="password" placeholder="Min 8 characters" />
			</fieldset>

			<fieldset>
				<legend>Profile Details</legend>
				<label for="nested-name">Display Name</label>
				<input id="nested-name" type="text" placeholder="How others see you" />

				<label for="nested-bio">Bio</label>
				<textarea id="nested-bio" placeholder="Tell us about yourself..."></textarea>
			</fieldset>
		</fieldset>
	</div>
</section>
