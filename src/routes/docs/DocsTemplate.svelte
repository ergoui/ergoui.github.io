<script module>
	// A fence renders as the library documents a scrollable code block.
	export { default as pre } from './DocsCode.svelte';
</script>

<script>
	import DocsHead from './DocsHead.svelte';

	/**
	 * A docs page written in markdown (a +page.svx): its frontmatter's title and
	 * lede open it as every spec page opens, and the lede is its description.
	 * `code` in backticks in the lede is code.
	 * @type {{ title: string, lede: string, children: import('svelte').Snippet }}
	 */
	let { title, lede, children } = $props();

	const parts = $derived(lede.split('`'));
</script>

<DocsHead {title} description={parts.join('')} />

<header class="docs-page-header">
	<h1 class="docs-page-title">{title}</h1>
	<p class="docs-lede">
		{#each parts as part, i (i)}{#if i % 2}<code>{part}</code>{:else}{part}{/if}{/each}
	</p>
</header>

<hr />

{@render children()}
