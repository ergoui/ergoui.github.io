<script>
	import { resolve } from '$app/paths';

	const title = 'ErgoUI — Ergonomic UI for the Real World';
	const description =
		'A Tailwind CSS library in which rem means degrees of visual angle, not font size — so one declaration renders at the same perceived size on a phone at 36cm and a desktop display at 70cm.';
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	<!-- The cover's colour, --docs-cover in layout.css: a meta tag reads no CSS. -->
	<meta name="theme-color" content="#152236" />
</svelte:head>

<!-- The hero is the whole landing page, the notebook's cover, from its third
     line, on the grid: .docs-cover in layout.css. The heading's margin is a whole line,
     not its half line, so every baseline is on a solid line, none on a mid-line. -->
<div
	class="docs-cover docs-headings min-h-dvh ergo-font-B612"
	data-theme="dark"
	data-testid="landing"
>
	<div class="ergo-lt-center px-4">
		<h1 class="mb-12">ErgoUI</h1>
		<ul>
			<li>Perfect vertical rhythm</li>
			<li>Tailwind-compatible</li>
			<li>Device form-factor responsive</li>
			<li>Built around Critical Print Size</li>
			<li>Compliant with HFES 100-2026 (draft)</li>
		</ul>
		<p class="ergo-text-xl">
			Read the <a class="docs-cover-action" href={resolve('/docs')}><span>Docs</span></a>
		</p>
	</div>
	<div class="docs-cover-band" aria-hidden="true"></div>
</div>
