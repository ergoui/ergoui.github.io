<script>
	import { resolve } from '$app/paths';
	import { pages } from './nav.js';

	let { parent = '', depth = 1, includeParent = false, hrefs = [] } = $props();

	/*
	 * Children of `parent`, read from nav.js so a section index cannot disagree
	 * with the site index. `depth` bounds how far down to reach, so
	 * /docs/defaults lists its own children without every form page.
	 * `includeParent` lists the parent's own page first. `hrefs` lists those
	 * pages instead, for a group that shares no parent.
	 */
	const children = $derived(
		pages.filter((p) =>
			hrefs.length
				? hrefs.includes(p.href)
				: (includeParent && p.href === parent) ||
					(p.href.startsWith(`${parent}/`) &&
						p.href.slice(parent.length + 1).split('/').length <= depth)
		)
	);
</script>

<ul class="docs-index-list">
	{#each children as child (child.href)}
		<li>
			<a class="docs-index-link" href={resolve(child.href)}>
				{#if child.code}
					<code class="docs-index-label">{child.label}</code>
				{:else}
					<span class="docs-index-label">{child.label}</span>
				{/if}
				<span class="docs-index-desc">{child.desc}</span>
			</a>
		</li>
	{/each}
</ul>
