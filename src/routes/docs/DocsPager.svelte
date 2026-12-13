<script>
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { pathOf, siblingsFor } from './nav.js';

	const { prev, next } = $derived(siblingsFor(pathOf(page.route.id)));
</script>

<!--
	Previous and next in nav.js's reading order. On ergo-pagination, not two bare
	links, for its targets of at least --ergo-touch-min both ways; docs-pager
	sets the layout and leaves the sizing alone. The chevrons are drawn, not
	typed: a "←" would be read as part of the accessible name.
-->
{#if prev || next}
	<nav class="ergo-pagination docs-pager" aria-label="Documentation pages">
		<ol>
			{#if prev}
				<li>
					<a class="docs-pager-link" href={resolve(prev.href)} rel="prev">
						<svg
							class="docs-pager-chevron"
							viewBox="0 0 24 24"
							width="18"
							height="18"
							fill="none"
							stroke="currentColor"
							stroke-width="2"
							stroke-linecap="round"
							stroke-linejoin="round"
							aria-hidden="true"
						>
							<path d="M15 5 8 12l7 7" />
						</svg>
						<span class="docs-pager-text">
							<span class="docs-pager-dir">Previous</span>
							<span class="docs-pager-label">
								{#if prev.code}<code>{prev.label}</code>{:else}{prev.label}{/if}
							</span>
						</span>
					</a>
				</li>
			{/if}
			{#if next}
				<li class="docs-pager-next">
					<a class="docs-pager-link" href={resolve(next.href)} rel="next">
						<span class="docs-pager-text">
							<span class="docs-pager-dir">Next</span>
							<span class="docs-pager-label">
								{#if next.code}<code>{next.label}</code>{:else}{next.label}{/if}
							</span>
						</span>
						<svg
							class="docs-pager-chevron"
							viewBox="0 0 24 24"
							width="18"
							height="18"
							fill="none"
							stroke="currentColor"
							stroke-width="2"
							stroke-linecap="round"
							stroke-linejoin="round"
							aria-hidden="true"
						>
							<path d="m9 5 7 7-7 7" />
						</svg>
					</a>
				</li>
			{/if}
		</ol>
	</nav>
{/if}
