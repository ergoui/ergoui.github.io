<script>
	import ScrollRegion from './ScrollRegion.svelte';
	import DocsBreadcrumb from './DocsBreadcrumb.svelte';
	import DocsPager from './DocsPager.svelte';

	let { code, vars = [], note = '' } = $props();
</script>

<!--
	The footer of a full-width layout demo, and the only chrome those pages
	have: the demo runs edge to edge, so navigation at the top would change the
	thing being shown.
-->
<footer class="docs-demo-footer mx-auto mt-24 max-w-[84rem]">
	<DocsBreadcrumb />

	<section class="mt-8">
		<!-- Subordinate chrome, not a page section: the one place a size
		     override on a heading is the right call. -->
		<h2 class="ergo-text-lg">Usage</h2>
		{#if note}
			<p class="text-ergo-on-surface-muted">{note}</p>
		{/if}
		<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
		<pre
			class="overflow-x-auto rounded-lg bg-ergo-surface-sunken p-4"
			tabindex="0"
			role="region"
			aria-label="Usage example"><code>{code}</code></pre>
		{#if vars.length}
			<ScrollRegion label="CSS variables">
				<table class="mt-8">
					<thead>
						<tr>
							<th>CSS variable</th>
							<th>Default</th>
							<th>Controls</th>
						</tr>
					</thead>
					<tbody>
						{#each vars as v (v.name)}
							<tr>
								<td><code>{v.name}</code></td>
								<td><code>{v.default}</code></td>
								<td>{v.desc}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</ScrollRegion>
		{/if}
		<p class="mt-8 text-ergo-on-surface-muted">
			Tailwind gap/alignment utilities (e.g. <code>gap-8</code>, <code>items-center</code>) also
			work as overrides.
		</p>
	</section>

	<DocsPager />
</footer>
