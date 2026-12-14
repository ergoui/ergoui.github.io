<script>
	import DocsHead from '../../../../DocsHead.svelte';
	import { resolve } from '$app/paths';
</script>

<DocsHead
	title="Buttons"
	description="button, and inputs of type button, submit and reset, look alike: a line and a half tall, with a tint of the text colour behind the label. @ergoui/ergoui/more/button."
/>

<header class="docs-page-header">
	<h1 class="docs-page-title">Buttons</h1>
	<p class="docs-lede">
		<code>button</code>, and inputs of type button, submit and reset, look alike: a line and a half
		tall, with a tint of the text colour behind the label. <code>@ergoui/ergoui/more/button</code>.
	</p>
</header>

<hr />

<section>
	<h2>Button Element</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		Every type looks the same. One line tall, a button is 4.5rem: a 3rem line and 0.75rem of padding
		above and below, the border paid out of the padding, so a label that wraps adds whole lines
		(computed from the CSS).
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
		Input buttons take the same rule as <code>&lt;button&gt;</code>.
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
		The background is the text colour at 5%, and 10% on hover, over 100ms (<code>
			--ergo-duration-fast
		</code>, 0ms under reduced motion).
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
		Every button is at least the touch-target minimum, 3.5rem (49px on a phone, over WCAG 2.5.5's
		44px), and one line tall it is 4.5rem anyway. <code>touch-action: manipulation</code> removes the
		double-tap zoom delay.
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
		Tab through to see the focus ring. In forced colours its transparent outline is painted instead
		(see <a href={resolve('/docs/more/focus')}>Focus</a>).
	</p>
	<div class="rounded-lg border border-current/10 p-6">
		<div class="flex flex-wrap gap-6">
			<button type="button">Tab to me</button>
			<input type="button" value="Then to me" />
			<button type="submit">And finally me</button>
		</div>
	</div>
</section>
