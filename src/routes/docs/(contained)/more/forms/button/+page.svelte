<svelte:head>
	<title>Buttons | ErgoUI</title>
</svelte:head>

<header class="docs-page-header">
	<h1 class="docs-page-title">Button Forms</h1>
	<p class="docs-lede">
		Buttons and button-like inputs with ergonomic defaults: minimum touch target height
		(--ergo-touch-min, 48px on a phone), visible borders, subtle background, hover states, pointer
		cursor, and focus rings.
	</p>
</header>

<section>
	<h2>Button Element</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		The &lt;button&gt; element with its three type variants. All receive the same base styling:
		min-height, padding, border, border-radius, subtle background via color-mix, and pointer cursor.
	</p>
	<div class="rounded-lg border border-current/10 p-6">
		<div class="flex flex-wrap gap-6">
			<button type="button">Button (type=button)</button>
			<button type="submit">Submit (type=submit)</button>
			<button type="reset">Reset (type=reset)</button>
		</div>
	</div>
</section>

<section>
	<h2>Input Buttons</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		Input elements with button types receive identical styling to &lt;button&gt; elements. They
		share the same selector in the CSS.
	</p>
	<div class="rounded-lg border border-current/10 p-6">
		<div class="flex flex-wrap gap-6">
			<input type="button" value="Input Button" />
			<input type="submit" value="Input Submit" />
			<input type="reset" value="Input Reset" />
		</div>
	</div>
</section>

<section>
	<h2>Hover States</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		Hover over the buttons to see the background change. The default background is
		color-mix(currentColor 5%), which increases to 10% on hover. The transition uses
		--ergo-duration-fast (100ms).
	</p>
	<div class="rounded-lg border border-current/10 p-6">
		<div class="flex flex-wrap gap-6">
			<button type="button">Hover me</button>
			<input type="button" value="Hover me too" />
			<button type="submit">And me</button>
		</div>
	</div>
</section>

<section>
	<h2>Touch Target Sizing</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		All buttons have min-height: var(--ergo-touch-min) which is 3.5rem (49px on a phone) to meet
		WCAG 2.5.5 target size requirements. The touch-action: manipulation prevents double-tap zoom on
		mobile.
	</p>
	<div class="rounded-lg border border-current/10 p-6">
		<div class="flex flex-wrap items-start gap-6">
			<button type="button">Short</button>
			<button type="button">A button with longer text</button>
			<button type="button">
				Multi-line button text<br />spans two lines
			</button>
		</div>
	</div>
</section>

<section>
	<h2>Focus Ring</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		Tab through the buttons to see the box-shadow focus ring, drawn from the --ergo-ring tokens. A
		transparent outline in the same place replaces the browser default; forced-colours mode removes
		every box-shadow and paints that outline instead, so focus stays visible there.
	</p>
	<div class="rounded-lg border border-current/10 p-6">
		<div class="flex flex-wrap gap-6">
			<button type="button">Tab to me</button>
			<input type="button" value="Then to me" />
			<button type="submit">And finally me</button>
		</div>
	</div>
</section>
