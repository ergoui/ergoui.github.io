<svelte:head>
	<title>Form States | ErgoUI</title>
</svelte:head>

<header class="docs-page-header">
	<h1 class="docs-page-title">Form States &amp; Labels</h1>
	<p class="docs-lede">
		Disabled states, placeholder styling, label defaults (block display, bold weight), and
		fieldset/legend grouping for form organization.
	</p>
</header>

<section>
	<h2>Disabled States</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		Disabled form elements receive opacity: 0.5 and cursor: not-allowed. This applies uniformly to
		inputs, textareas, selects, buttons, checkboxes, and radios.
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
		Placeholder text uses currentColor at 0.5 opacity, making it visually distinct from actual input
		values while adapting to any text color context.
	</p>
	<div class="rounded-lg border border-current/10 p-6">
		<label for="placeholder-text">With placeholder</label>
		<input
			id="placeholder-text"
			type="text"
			placeholder="This is placeholder text at 0.5 opacity"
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
		Labels get display: block, font-weight: 600, margin-bottom: 0.5rem and margin-top: 1.5rem. The
		top margin is dropped for the first label and for a label right after a heading or a legend.
	</p>
	<div class="rounded-lg border border-current/10 p-6">
		<label for="label-first">First label (no top margin)</label>
		<input id="label-first" type="text" placeholder="Input after first label" />

		<label for="label-second">Second label (1.5rem top margin)</label>
		<input id="label-second" type="text" placeholder="Input after second label" />

		<label for="label-third">Third label (1.5rem top margin)</label>
		<input id="label-third" type="text" placeholder="Input after third label" />
	</div>
</section>

<section>
	<h2>Fieldset &amp; Legend</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		Fieldsets provide visual grouping with a 1px border in the subtle divider colour (<code>
			--ergo-border-subtle-color
		</code>), border-radius, and 1rem padding (less the border, in the block direction). Legends get
		font-weight: 700 and horizontal padding for separation from the border line.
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
		Fieldsets can be nested for deeper grouping. Each level receives its own border and padding,
		creating clear visual hierarchy.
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
