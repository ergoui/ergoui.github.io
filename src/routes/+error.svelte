<script>
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
</script>

<!-- A server error is a red notebook's cover, laid out as the landing is
     (.docs-cover--red in layout.css); a missing page is the notebook's first
     page, the one to return it by (.docs-lost). Any other status keeps
     SvelteKit's default page. -->
<svelte:head>
	{#if page.status >= 500 || page.status === 404}
		<title>{page.status} — ErgoUI</title>
	{/if}
	{#if page.status >= 500}
		<!-- The red cover's colour, --docs-cover in layout.css: a meta tag reads no CSS. -->
		<meta name="theme-color" content="#bb0c1d" />
	{/if}
</svelte:head>

{#if page.status >= 500}
	<div
		class="docs-cover docs-cover--red docs-headings min-h-dvh font-B612"
		data-theme="dark"
		data-testid="error-cover"
	>
		<div class="ergo-lt-center px-4">
			<h1 class="mt-0">{page.status}</h1>
			<p class="mt-0">{page.error?.message}</p>
			<ul>
				<li>Incident reported</li>
			</ul>
			<p class="ergo-text-xl">
				Back to <a class="docs-cover-action" href={resolve('/')}><span>ErgoUI</span></a>
			</p>
		</div>
		<div class="docs-cover-band" aria-hidden="true"></div>
	</div>
{:else if page.status === 404}
	<div class="docs-lost docs-headings font-B612" data-testid="lost">
		<h1>Error {page.status}</h1>
		<p>Page not found.</p>
		<div class="docs-lost-blank" aria-hidden="true"></div>
		<p>If you find it, please return it to:</p>
		<div class="docs-lost-blank" aria-hidden="true"></div>
		<p><a href={resolve('/')}>ErgoUI</a></p>
		<div class="docs-lost-blank" aria-hidden="true"></div>
		<p>As a reward: $</p>
	</div>
{:else}
	<h1>{page.status}</h1>
	<p>{page.error?.message}</p>
{/if}
