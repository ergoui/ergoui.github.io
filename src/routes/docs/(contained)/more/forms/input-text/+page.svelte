<svelte:head>
	<title>Text Inputs | ErgoUI</title>
</svelte:head>

<header class="docs-page-header">
	<h1 class="docs-page-title">Text Input Forms</h1>
	<p class="docs-lede">
		Text inputs and textareas with ergonomic defaults: visible boundaries, touch-target sizing,
		vertical rhythm (label has 1.5rem top margin, 0.5rem bottom margin), and focus rings on keyboard
		navigation.
	</p>
</header>

<section>
	<h2>Standard Text Inputs</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		Each input type gets block display, full width, min-height of --ergo-touch-min (48px on a
		phone), visible border, and border-radius. Tab through to see the focus ring (box-shadow).
	</p>
	<div class="rounded-lg border border-current/10 p-6">
		<label for="demo-text">Text</label>
		<input id="demo-text" type="text" placeholder="Enter text..." />

		<label for="demo-email">Email</label>
		<input id="demo-email" type="email" placeholder="user@example.com" />

		<label for="demo-password">Password</label>
		<input id="demo-password" type="password" placeholder="Min 8 characters" />

		<label for="demo-number">Number</label>
		<input id="demo-number" type="number" placeholder="0" />

		<label for="demo-tel">Telephone</label>
		<input id="demo-tel" type="tel" placeholder="+1 (555) 000-0000" />

		<label for="demo-url">URL</label>
		<input id="demo-url" type="url" placeholder="https://example.com" />

		<label for="demo-search">Search</label>
		<input id="demo-search" type="search" placeholder="Search..." />
	</div>
</section>

<section>
	<h2>Date &amp; Time Inputs</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		Date-related inputs share the same text input styling. They receive block display, full width,
		and the same border treatment.
	</p>
	<div class="rounded-lg border border-current/10 p-6">
		<label for="demo-date">Date</label>
		<input id="demo-date" type="date" />

		<label for="demo-time">Time</label>
		<input id="demo-time" type="time" />

		<label for="demo-datetime">Date-Time Local</label>
		<input id="demo-datetime" type="datetime-local" />

		<label for="demo-month">Month</label>
		<input id="demo-month" type="month" />

		<label for="demo-week">Week</label>
		<input id="demo-week" type="week" />
	</div>
</section>

<section>
	<h2>Textarea</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		Textareas share the same boundary styling as text inputs. They get vertical-only resize and a
		min-height of 2x the touch target minimum.
	</p>
	<div class="rounded-lg border border-current/10 p-6">
		<label for="demo-textarea">Default textarea</label>
		<textarea id="demo-textarea" placeholder="Write something..."></textarea>

		<label for="demo-textarea-rows">Textarea with rows="5"</label>
		<textarea id="demo-textarea-rows" rows="5" placeholder="Five rows tall..."></textarea>
	</div>
</section>

<section>
	<h2>Vertical Rhythm</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		Labels have 1.5rem top margin (except first-child or after headings) and 0.5rem bottom margin.
		Inputs have 1.5rem bottom margin. This creates consistent spacing between label-input pairs.
	</p>
	<div class="rounded-lg border border-current/10 p-6">
		<label for="rhythm-first">First label (no top margin)</label>
		<input id="rhythm-first" type="text" placeholder="First input" />

		<label for="rhythm-second">Second label (1.5rem top margin)</label>
		<input id="rhythm-second" type="text" placeholder="Second input" />

		<label for="rhythm-third">Third label (1.5rem top margin)</label>
		<input id="rhythm-third" type="text" placeholder="Third input" />

		<label for="rhythm-fourth">Fourth label (1.5rem top margin)</label>
		<textarea id="rhythm-fourth" placeholder="Textarea also follows rhythm..."></textarea>
	</div>
</section>

<section>
	<h2>No Type Attribute</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		An input without a type attribute receives the same text input styling via the
		<code>input:where(:not([type]))</code> selector.
	</p>
	<div class="rounded-lg border border-current/10 p-6">
		<label for="demo-notype">Input without type</label>
		<input id="demo-notype" placeholder="Default input (no type attribute)" />
	</div>
</section>
