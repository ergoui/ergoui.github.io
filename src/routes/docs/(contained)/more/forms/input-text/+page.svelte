<script>
	import DocsHead from '../../../../DocsHead.svelte';
	import { resolve } from '$app/paths';
</script>

<DocsHead
	title="Text Inputs"
	description="Every text-like input type, an input with no type, and the textarea share one field box (ergo-field): @ergoui/ergoui/more/input-text and more/textarea."
/>

<header class="docs-page-header">
	<h1 class="docs-page-title">Text Inputs</h1>
	<p class="docs-lede">
		Every text-like input type, an input with no type, and the textarea share one field box (<code>
			ergo-field
		</code>): <code>@ergoui/ergoui/more/input-text</code> and
		<code>more/textarea</code>.
	</p>
</header>

<hr />

<section>
	<h2>Standard Text Inputs</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		A field is a block across the full width, with a 1px edge in the border colour. One line tall,
		it is 5rem: a 3rem line and 1rem of padding above and below, the border paid out of the padding,
		so it stays on the grid (computed from the CSS). That clears the touch-target minimum, 3.5rem
		(49px on a phone). Tab through to see the focus ring.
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
	<p class="mb-8 text-ergo-on-surface-muted">Date and time inputs take the same field box.</p>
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
		The same field box, at least two touch targets tall (7rem; 8rem at its default two rows,
		measured), resizing only vertically so it cannot widen the page.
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
		A field has one line (3rem) below it, and its label one line above (see
		<a href={resolve('/docs/more/forms/states')}>Form States</a>).
	</p>
	<div class="rounded-lg border border-current/10 p-6">
		<label for="rhythm-first">First label (no space above)</label>
		<input id="rhythm-first" type="text" placeholder="First input" />

		<label for="rhythm-second">Second label (one line above)</label>
		<input id="rhythm-second" type="text" placeholder="Second input" />

		<label for="rhythm-third">Third label (one line above)</label>
		<input id="rhythm-third" type="text" placeholder="Third input" />

		<label for="rhythm-fourth">Fourth label (one line above)</label>
		<textarea id="rhythm-fourth" placeholder="Textarea also follows rhythm..."></textarea>
	</div>
</section>

<section>
	<h2>No Type Attribute</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		An input without a type is a text input, so it takes the same box.
	</p>
	<div class="rounded-lg border border-current/10 p-6">
		<label for="demo-notype">Input without type</label>
		<input id="demo-notype" placeholder="Default input (no type attribute)" />
	</div>
</section>
