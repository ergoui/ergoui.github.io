<script>
	/**
	 * A fenced code block, as the library documents a scrollable one: focusable,
	 * a region, named by the fence's label="…", which every fence needs.
	 * @type {{ code: string, label?: string }}
	 */
	let { code, label } = $props();

	if (!label) throw new Error(`A code block needs label="…" in its fence:\n${code}`);
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<pre tabindex="0" role="region" aria-label={label}><code>{code}</code></pre>
