<script>
	import DocsHead from '../DocsHead.svelte';
	import { resolve } from '$app/paths';
	import DocLink from '../DocLink.svelte';
	import { isExperimental, sections } from '../nav.js';
</script>

<DocsHead
	title="Docs"
	description="Reference for ErgoUI, a Tailwind CSS library in which rem means degrees of visual angle: getting started, how it works, and every part of core, more and extra, each shown live."
/>

<header class="docs-page-header">
	<h1 class="docs-page-title">Documentation</h1>
</header>

<hr />

<!-- On the ruler: every baseline on a line (.docs-on-grid in layout.css). -->
<div class="docs-on-grid">
	<!-- One column, in reading order: see .docs-map. -->
	<div class="docs-map">
		{#each sections as section (section.title)}
			<!-- A section with no page of its own to list is its title, linked: Extra, whose pages
			     /docs/extra lists, and a section whose one page has the section's name. -->
			{@const listed = section.links.filter(
				(l) => !isExperimental(l.href) && l.label !== section.title
			)}
			<section class="docs-map-section">
				<h2 class="docs-map-title ergo-text-lg">
					{#if listed.length}
						{section.title}
					{:else}
						<a href={resolve(section.links[0].href)}>{section.title}</a>
					{/if}
				</h2>
				<p class="docs-map-blurb">{section.blurb}</p>
				{#if listed.length}
					<ul class="docs-map-list">
						{#each listed as link (link.href)}
							<li class={{ 'is-nested': link.indent }}>
								<DocLink {...link} />
							</li>
						{/each}
					</ul>
				{/if}
			</section>
		{/each}
	</div>
</div>
