<script>
	import DocsHead from '../../../../DocsHead.svelte';
	import LayoutUsage from '../../../../LayoutUsage.svelte';

	const usage = `<div class="ergo-lt-center">
	Centered to the 54rem ergonomic line width
</div>

<!-- Custom width -->
<div class="ergo-lt-center" style="--ergo-line-width: 20rem">…</div>

<!-- Edge padding: content-box sizing, so px-* does not reduce content width -->
<div class="ergo-lt-center px-4">…</div>`;
</script>

<DocsHead
	title="Center Layout"
	description="An experimental layout, ergo-lt-center, shown edge to edge: horizontal centering with max-width."
/>

<!-- The demo runs edge to edge, so the page's title is for assistive technology only. -->
<h1 class="ergo-sr-only">Center Layout</h1>

<div class="min-h-dvh py-16">
	<!-- Default width (54rem, 19.6–21.0° where it fits — see tokens-theme.css) -->
	<div class="ergo-lt-center rounded-lg bg-eigengrau-900 p-4 text-eigengrau-50">
		Default 54rem ergonomic line width.
	</div>

	<hr class="my-16 border-current/20" />

	<!-- Custom width via CSS variable -->
	<div
		class="ergo-lt-center rounded-lg bg-eigengrau-700 p-4 text-eigengrau-50"
		style="--ergo-line-width: 20rem"
	>
		Custom 20rem width via --ergo-line-width.
	</div>

	<hr class="my-16 border-current/20" />

	<!-- Custom max-width via Tailwind -->
	<div class="ergo-lt-center max-w-3xl rounded-lg bg-eigengrau-500 p-4 text-white">
		Tailwind max-w-3xl override.
	</div>

	<hr class="my-16 border-current/20" />

	<!-- With horizontal padding -->
	<div class="ergo-lt-center rounded-lg bg-eigengrau-600 p-4 text-eigengrau-50">
		With p-4 padding for edge spacing.
	</div>

	<hr class="my-16 border-current/20" />

	<!-- Nested in stack -->
	<div class="ergo-lt-stack bg-current/10 p-4">
		<div class="ergo-lt-center rounded-lg bg-eigengrau-800 p-4 text-eigengrau-50">
			Centered in stack
		</div>
		<div class="ergo-lt-center rounded-lg bg-eigengrau-800 p-4 text-eigengrau-50">
			Centered in stack
		</div>
	</div>

	<LayoutUsage
		code={usage}
		note="Horizontal centering constrained to --ergo-line-width (54rem, 19.6–21.0° where it fits)."
		vars={[
			{
				name: '--ergo-line-width',
				default: '54rem',
				desc: 'Max content width (content-box sizing)'
			}
		]}
	/>
</div>
