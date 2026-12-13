<script>
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { crumbsFor, pathOf } from './nav.js';

	const crumbs = $derived(crumbsFor(pathOf(page.route.id)));
</script>

<!-- ergo-breadcrumb on real data. Rendered only when there is a trail to show:
     see crumbsFor(). -->
{#if crumbs.length > 0}
	<nav class="ergo-breadcrumb docs-breadcrumb" aria-label="Breadcrumb">
		<ol class="ergo-trim-box">
			{#each crumbs as crumb, i (crumb.href)}
				<li>
					<a href={resolve(crumb.href)} aria-current={i === crumbs.length - 1 ? 'page' : undefined}>
						{#if crumb.code}<code>{crumb.label}</code>{:else}{crumb.label}{/if}
					</a>
				</li>
			{/each}
		</ol>
	</nav>
{/if}
