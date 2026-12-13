<script>
	import { resolve } from '$app/paths';

	let { href, label, desc, code = false } = $props();
</script>

<!--
	Label over description, not one run split by a dash, so the eye can scan the
	column of names. Depth is indented by the list item (`.is-nested`), inside
	the link, so the hit area stays full width at every depth.
-->
<a href={resolve(href)} class="docs-map-link">
	{#if code}
		<code class="docs-map-label">{label}</code>
	{:else}
		<span class="docs-map-label">{label}</span>
	{/if}
	<span class="docs-map-desc">{desc}</span>
</a>
