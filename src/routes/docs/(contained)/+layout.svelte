<script>
	import DocsBreadcrumb from '../DocsBreadcrumb.svelte';
	import DocsPager from '../DocsPager.svelte';

	let { children } = $props();
</script>

<!-- No data-theme: the chrome follows the OS, its ground and text the page's
     own, painted by the root (extra/colors/scheme.css). -->
<div class="docs-chrome min-h-dvh px-4 ergo-font-B612 ergo-text-base">
	<div class="docs-shell mx-auto">
		<DocsBreadcrumb />
		<div class="docs-shell-body">
			{@render children()}
		</div>
		<DocsPager />
	</div>
</div>
