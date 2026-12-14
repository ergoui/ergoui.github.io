<script>
	import DocsHead from '../../../DocsHead.svelte';
	import ScrollRegion from '../../../ScrollRegion.svelte';

	// The steps core/spacing-scale.css declares; rem and u follow from 1 step = 0.25rem = 3u.
	const steps = [0.5, 1, 2, 3, 4, 6, 7, 8, 9, 10, 12, 14, 16, 20, 24, 32];
	const name = (step) => `--ergo-space-${String(step).replace('.', '-')}`;
</script>

<DocsHead
	title="Spacing scale"
	description="One grid for type and space: 1u is a twelfth of a rem, a step is 3u, and a body line is twelve steps."
/>

<header class="docs-page-header">
	<h1 class="docs-page-title">Spacing scale</h1>
	<p class="docs-lede">
		One grid for type and space: 1u is a twelfth of a rem, a step is 3u, and a body line is twelve
		steps.
	</p>
</header>

<hr />

<section>
	<h2>The grid</h2>
	<p>
		A step is Tailwind's spacing quantum, 0.25rem, so <code>gap-4</code>, <code>p-12</code> and every
		other spacing class is already on the grid. Every distance is rem, never em: an em follows the nearest
		font-size, so one token would be a different angle in a heading than in a caption.
	</p>
</section>

<section>
	<h2>Tokens</h2>
	<p>
		<code>--ergo-space-*</code> is the step count, built on Tailwind's <code>--spacing</code> and
		declared on the root, so a <code>--spacing</code> set lower down does not retune them.
	</p>
	<ScrollRegion label="Spacing tokens">
		<table class="whitespace-nowrap">
			<thead>
				<tr>
					<th scope="col">Token</th>
					<th scope="col">rem</th>
					<th scope="col">u</th>
					<th scope="col"><span class="ergo-sr-only">Width</span></th>
				</tr>
			</thead>
			<tbody>
				{#each steps as step (step)}
					<tr>
						<td><code>{name(step)}</code></td>
						<td>{step * 0.25}rem</td>
						<td>{step * 3}u</td>
						<td>
							<span
								class="inline-block h-3 bg-current/40 align-middle"
								style="width: var({name(step)})"
							></span>
						</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</ScrollRegion>
</section>

<section>
	<h2>Opting out</h2>
	<p>
		The scale is custom properties only; importing it changes no pixel. A distance outside the scale
		in px or em leaves the calibration, which at the default tier looks the same and on every other
		tier is a different angle.
	</p>
</section>
