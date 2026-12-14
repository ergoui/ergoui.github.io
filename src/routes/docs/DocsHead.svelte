<script>
	/**
	 * A docs page's title and description, for the tab, search and link
	 * previews. The description is the page's lede, as plain text.
	 * @type {{ title: string, description: string }}
	 */
	let { title, description } = $props();
</script>

<svelte:head>
	<title>{title} | ErgoUI</title>
	<meta name="description" content={description} />
	<meta property="og:title" content="{title} | ErgoUI" />
	<meta property="og:description" content={description} />
</svelte:head>
