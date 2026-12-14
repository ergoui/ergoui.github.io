<script>
	import ScrollRegion from '../../../ScrollRegion.svelte';
</script>

<svelte:head>
	<title>Table Defaults | ErgoUI</title>
</svelte:head>

<header class="docs-page-header">
	<h1 class="docs-page-title">Table Defaults</h1>
	<p class="docs-lede">
		Borders, padding, and alignment for scannable, accessible tables. Tables use border-collapse,
		tabular-nums for aligned numbers, and distinct header borders.
	</p>
</header>

<section>
	<h2>Basic Data Table</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		A table with thead, tbody, and caption. The thead border is 2px (double the body borders) to
		clearly separate headers from data. Caption appears at the bottom.
	</p>
	<div class="rounded-lg border border-current/10 p-6">
		<ScrollRegion label="ErgoUI type scale based on Critical Print Size">
			<table>
				<caption>ErgoUI type scale, in x-height units of 1/12 rem</caption>
				<thead>
					<tr>
						<th>Name</th>
						<th>Units</th>
						<th>x-height</th>
						<th>Notes</th>
					</tr>
				</thead>
				<tbody>
					<tr>
						<td>xs</td>
						<td>8u</td>
						<td>8/12 rem</td>
						<td>Labels — under the draft’s 16′ minimum</td>
					</tr>
					<tr>
						<td>sm</td>
						<td>10u</td>
						<td>10/12 rem</td>
						<td>Secondary text — under 22′</td>
					</tr>
					<tr>
						<td>base</td>
						<td>12u</td>
						<td>1rem</td>
						<td>Body text — the calibrated x-height</td>
					</tr>
					<tr>
						<td>lg</td>
						<td>14u</td>
						<td>14/12 rem</td>
						<td>h4</td>
					</tr>
					<tr>
						<td>xl</td>
						<td>16u</td>
						<td>16/12 rem</td>
						<td>h3</td>
					</tr>
					<tr>
						<td>2xl</td>
						<td>20u</td>
						<td>20/12 rem</td>
						<td>h2</td>
					</tr>
				</tbody>
			</table>
		</ScrollRegion>
	</div>
</section>

<section>
	<h2>Footers and Row Tracking</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		A <code>tfoot</code> holds totals, not further records. With only the shared cell border it
		reads as one more data row — and a totals line mistaken for a record is the one boundary error
		in a table that changes what a number means. It gets a doubled top border, mirroring
		<code>thead</code> on the other edge.
	</p>
	<p class="mb-8 text-ergo-on-surface-muted">
		Hovering a body row tints it. Reading across a wide row means tracking horizontally with no
		vertical cue, and the eye slips to a neighbour — the same failure long line lengths cause in
		prose, which is what <code>--ergo-line-width</code> exists to prevent. The tint is scoped to
		<code>tbody</code>, so the header does not respond and cannot be mistaken for something
		selectable.
	</p>
	<div class="rounded-lg border border-current/10 p-6">
		<ScrollRegion label="Device tiers and their share of a sample session log">
			<table data-testid="footer-table">
				<caption>Device tiers and their share of a sample session log</caption>
				<thead>
					<tr>
						<th>Tier</th>
						<th>Sessions</th>
						<th>Share</th>
					</tr>
				</thead>
				<tbody>
					<tr>
						<td>Mobile</td>
						<td>1284</td>
						<td>52%</td>
					</tr>
					<tr>
						<td>Tablet</td>
						<td>310</td>
						<td>13%</td>
					</tr>
					<tr>
						<td>Laptop</td>
						<td>642</td>
						<td>26%</td>
					</tr>
					<tr>
						<td>Desktop</td>
						<td>221</td>
						<td>9%</td>
					</tr>
				</tbody>
				<tfoot>
					<tr>
						<th>Total</th>
						<td>2457</td>
						<td>100%</td>
					</tr>
				</tfoot>
			</table>
		</ScrollRegion>
	</div>
</section>

<section>
	<h2>Numeric Data</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		Tables use font-variant-numeric: tabular-nums so numeric columns align properly. Notice how
		numbers of different lengths stay visually aligned.
	</p>
	<div class="rounded-lg border border-current/10 p-6">
		<ScrollRegion label="Breakpoint thresholds and root font sizes">
			<table>
				<caption>Breakpoint thresholds and root font sizes</caption>
				<thead>
					<tr>
						<th>Device Tier</th>
						<th>Min Width</th>
						<th>Root Font Size</th>
						<th>Scale Factor</th>
					</tr>
				</thead>
				<tbody>
					<tr>
						<td>Mobile</td>
						<td>0px</td>
						<td>28px</td>
						<td>1.00</td>
					</tr>
					<tr>
						<td>Tablet</td>
						<td>507px</td>
						<td>32px</td>
						<td>1.143</td>
					</tr>
					<tr>
						<td>Laptop</td>
						<td>1200px</td>
						<td>36px</td>
						<td>1.286</td>
					</tr>
					<tr>
						<td>Desktop</td>
						<td>1537px</td>
						<td>40px</td>
						<td>1.429</td>
					</tr>
					<tr>
						<td>Desktop 4K</td>
						<td>2049px</td>
						<td>40px</td>
						<td>1.429</td>
					</tr>
				</tbody>
			</table>
		</ScrollRegion>
	</div>
</section>

<section>
	<h2>Cell Padding &amp; Borders</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		Cells use 1rem vertical and 1.5rem horizontal padding. Bottom borders at 15% opacity create
		subtle row separation. Start-aligned text is the default.
	</p>
	<div class="rounded-lg border border-current/10 p-6">
		<ScrollRegion label="Cell Padding & Borders">
			<table>
				<thead>
					<tr>
						<th>Property</th>
						<th>Value</th>
						<th>Purpose</th>
					</tr>
				</thead>
				<tbody>
					<tr>
						<td>border-collapse</td>
						<td>collapse</td>
						<td>Eliminates double borders between cells</td>
					</tr>
					<tr>
						<td>font-variant-numeric</td>
						<td>tabular-nums</td>
						<td>Aligns numeric columns vertically</td>
					</tr>
					<tr>
						<td>width</td>
						<td>100%</td>
						<td>Tables fill their container by default</td>
					</tr>
					<tr>
						<td>text-align</td>
						<td>start</td>
						<td>Logical direction for internationalization</td>
					</tr>
					<tr>
						<td>thead border</td>
						<td>2px</td>
						<td>Double-width border distinguishes header from body</td>
					</tr>
				</tbody>
			</table>
		</ScrollRegion>
	</div>
</section>

<section>
	<h2>Table Without Caption</h2>
	<p class="mb-8 text-ergo-on-surface-muted">A simple table without a caption element.</p>
	<div class="rounded-lg border border-current/10 p-6">
		<ScrollRegion label="Table Without Caption">
			<table>
				<thead>
					<tr>
						<th>Element</th>
						<th>Default Weight</th>
						<th>Default Step (ratio to body)</th>
					</tr>
				</thead>
				<tbody>
					<tr>
						<td>h1</td>
						<td>700</td>
						<td>3xl (2&times;)</td>
					</tr>
					<tr>
						<td>h2</td>
						<td>700</td>
						<td>2xl (10/6)</td>
					</tr>
					<tr>
						<td>h3</td>
						<td>700</td>
						<td>xl (8/6)</td>
					</tr>
					<tr>
						<td>h4</td>
						<td>600</td>
						<td>lg (7/6)</td>
					</tr>
					<tr>
						<td>h5</td>
						<td>600</td>
						<td>base (1&times;)</td>
					</tr>
					<tr>
						<td>h6</td>
						<td>600</td>
						<td>base (1&times;)</td>
					</tr>
				</tbody>
			</table>
		</ScrollRegion>
	</div>
</section>
