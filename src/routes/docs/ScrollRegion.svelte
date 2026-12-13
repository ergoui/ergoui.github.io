<script>
	/*
	 * A wide block that scrolls sideways inside the page instead of widening it:
	 * on a phone a three-column table is already wider than the screen. A
	 * scrolling box must be reachable by keyboard (Safari does not focus one on
	 * its own), and a focusable box needs a role and a name, hence the label
	 * every caller gives. Styles: .docs-table-scroll in layout.css.
	 */
	let { label, children } = $props();
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div class="docs-table-scroll" role="region" aria-label={label} tabindex="0">
	{@render children()}
</div>
