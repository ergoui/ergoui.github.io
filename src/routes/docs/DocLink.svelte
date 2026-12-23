<script>
	import { resolve } from '$app/paths';

	let { href, label, desc, code = false } = $props();
</script>

<!--
	Label over description, not one run split by a dash, so the eye can scan the
	column of names. Depth is indented by the list item (`.is-nested`), inside
	the link, so the hit area stays full width at every depth.
	The library's trims keep both on the lines: the label's is compact, because the
	link pads the other half line.
-->
<a href={resolve(href)} class="docs-map-link">
	<span class="docs-map-label ergo-trim-box ergo-trim-ex-compact">
		{#if code}<code>{label}</code>{:else}{label}{/if}
	</span>
	<span class="docs-map-desc ergo-trim-box ergo-trim-ex-tall">{desc}</span>
</a>
