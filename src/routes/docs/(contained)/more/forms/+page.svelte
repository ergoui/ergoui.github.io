<script>
	import DocsHead from '../../../DocsHead.svelte';
</script>

<DocsHead
	title="Forms"
	description="Every form element as its default draws it, inside ergo-base or under ergo-yolo. Each is also a class for one alone, ergo-button or ergo-input-text, and its own unit, @ergoui/ergoui/more/&lt;element>; more/forms is them all."
/>

<header class="docs-page-header">
	<h1 class="docs-page-title">Forms</h1>
	<p class="docs-lede">
		Every form element as its default draws it, inside <code>ergo-base</code> or under
		<code>ergo-yolo</code>. Each is also a class for one alone, <code>ergo-button</code> or
		<code>ergo-input-text</code>, and its own unit,
		<code>@ergoui/ergoui/more/&lt;element&gt;</code>;
		<code>more/forms</code> is them all.
	</p>
</header>

<hr />

<section>
	<h2>Text Inputs</h2>
	<label for="text-input">Text</label>
	<input id="text-input" type="text" placeholder="Enter text..." />

	<label for="email-input">Email</label>
	<input id="email-input" type="email" placeholder="user@example.com" />

	<label for="password-input">Password</label>
	<input id="password-input" type="password" placeholder="••••••••" />

	<label for="number-input">Number</label>
	<input id="number-input" type="number" placeholder="0" />

	<label for="tel-input">Telephone</label>
	<input id="tel-input" type="tel" placeholder="+1 (555) 000-0000" />

	<label for="url-input">URL</label>
	<input id="url-input" type="url" placeholder="https://example.com" />

	<label for="search-input">Search</label>
	<input id="search-input" type="search" placeholder="Search..." />

	<label for="no-type-input">No type attribute</label>
	<input id="no-type-input" placeholder="Default input (no type)" />
</section>

<hr />

<section>
	<h2>Date & Time Inputs</h2>
	<label for="date-input">Date</label>
	<input id="date-input" type="date" />

	<label for="time-input">Time</label>
	<input id="time-input" type="time" />

	<label for="datetime-input">Date-Time Local</label>
	<input id="datetime-input" type="datetime-local" />

	<label for="month-input">Month</label>
	<input id="month-input" type="month" />

	<label for="week-input">Week</label>
	<input id="week-input" type="week" />
</section>

<hr />

<section>
	<h2>Textarea</h2>
	<label for="textarea-default">Default textarea</label>
	<textarea id="textarea-default" placeholder="Write something..."></textarea>

	<label for="textarea-rows">Textarea with rows</label>
	<textarea id="textarea-rows" rows="5" placeholder="Five rows tall..."></textarea>
</section>

<hr />

<section>
	<h2>Select</h2>
	<label for="select-single">Single select</label>
	<select id="select-single">
		<option value="">Choose an option...</option>
		<option value="perceptual">Perceptual Ergonomics</option>
		<option value="motoric">Motoric Ergonomics</option>
		<option value="cognitive">Cognitive Ergonomics</option>
		<option value="semantic">Semantic Ergonomics</option>
	</select>

	<label for="select-multiple">Multiple select</label>
	<select id="select-multiple" multiple>
		<option value="a">Option A</option>
		<option value="b">Option B</option>
		<option value="c">Option C</option>
		<option value="d">Option D</option>
		<option value="e">Option E</option>
	</select>
</section>

<hr />

<section>
	<h2>Checkbox & Radio</h2>

	<h3>Checkboxes</h3>
	<div class="flex flex-col gap-4">
		<label>
			<input type="checkbox" name="principles" value="perceptual" />
			Perceptual Ergonomics
		</label>
		<label>
			<input type="checkbox" name="principles" value="motoric" checked />
			Motoric Ergonomics
		</label>
		<label>
			<input type="checkbox" name="principles" value="cognitive" />
			Cognitive Ergonomics
		</label>
	</div>

	<h3>Radio Buttons</h3>
	<div class="flex flex-col gap-4">
		<label>
			<input type="radio" name="priority" value="perceptual" />
			Perceptual
		</label>
		<label>
			<input type="radio" name="priority" value="motoric" checked />
			Motoric
		</label>
		<label>
			<input type="radio" name="priority" value="cognitive" />
			Cognitive
		</label>
	</div>
</section>

<hr />

<section>
	<h2>Special Inputs</h2>

	<label for="color-input">Color</label>
	<input id="color-input" type="color" value="#737373" />

	<label for="range-input">Range</label>
	<input id="range-input" type="range" min="0" max="100" value="50" />

	<label for="file-input">File</label>
	<input id="file-input" type="file" />
</section>

<hr />

<section>
	<h2>Buttons</h2>
	<div class="flex flex-wrap gap-6">
		<button type="button">Button</button>
		<button type="submit">Submit</button>
		<button type="reset">Reset</button>
		<input type="button" value="Input Button" />
		<input type="submit" value="Input Submit" />
		<input type="reset" value="Input Reset" />
	</div>
</section>

<hr />

<section>
	<h2>Disabled States</h2>
	<label for="disabled-text">Disabled text input</label>
	<input id="disabled-text" type="text" disabled value="Cannot edit" />

	<label for="disabled-textarea">Disabled textarea</label>
	<textarea id="disabled-textarea" disabled>Cannot edit</textarea>

	<label for="disabled-select">Disabled select</label>
	<select id="disabled-select" disabled>
		<option>Cannot change</option>
	</select>

	<div class="flex flex-wrap gap-6">
		<button type="button" disabled>Disabled Button</button>
		<label>
			<input type="checkbox" disabled />
			Disabled Checkbox
		</label>
		<label>
			<input type="radio" disabled />
			Disabled Radio
		</label>
	</div>
</section>

<hr />

<section>
	<h2>Fieldset & Legend</h2>
	<fieldset>
		<legend>Contact Information</legend>
		<label for="fs-name">Name</label>
		<input id="fs-name" type="text" placeholder="Your name" />
		<label for="fs-email">Email</label>
		<input id="fs-email" type="email" placeholder="your@email.com" />
	</fieldset>
</section>

<hr />

<section>
	<h2>Output</h2>
	<p>The result is: <output>42</output></p>
</section>

<hr />

<section>
	<h2>Progress & Meter</h2>
	<label for="progress-demo">Progress (70%)</label>
	<progress id="progress-demo" value="70" max="100">70%</progress>

	<label for="meter-demo">Meter (0.6)</label>
	<meter id="meter-demo" min="0" max="1" low="0.3" high="0.7" optimum="0.5" value="0.6">
		60%
	</meter>
</section>

<hr />

<section>
	<h2>Complete Form Example</h2>
	<form onsubmit={(e) => e.preventDefault()}>
		<fieldset>
			<legend>Registration</legend>

			<label for="reg-name">Full Name</label>
			<input id="reg-name" type="text" placeholder="Jane Doe" required />

			<label for="reg-email">Email Address</label>
			<input id="reg-email" type="email" placeholder="jane@example.com" required />

			<label for="reg-password">Password</label>
			<input id="reg-password" type="password" placeholder="Min 8 characters" required />

			<label for="reg-bio">Bio</label>
			<textarea id="reg-bio" placeholder="Tell us about yourself..."></textarea>

			<label for="reg-role">Role</label>
			<select id="reg-role">
				<option value="">Select role...</option>
				<option value="designer">Designer</option>
				<option value="developer">Developer</option>
				<option value="manager">Manager</option>
			</select>

			<div class="mt-8 flex flex-wrap gap-6">
				<button type="submit">Register</button>
				<button type="reset">Clear</button>
			</div>
		</fieldset>
	</form>
</section>
