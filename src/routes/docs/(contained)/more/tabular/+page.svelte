<script>
	import DocsHead from '../../../DocsHead.svelte';
	import ScrollRegion from '../../../ScrollRegion.svelte';
</script>

<DocsHead
	title="Tabular"
	description="Tables whose rows are whole lines, with aligned numbers and the header and totals set off from the data."
/>

<header class="docs-page-header">
	<h1 class="docs-page-title">Tabular</h1>
	<p class="docs-lede">
		Tables whose rows are whole lines, with aligned numbers and the header and totals set off from
		the data.
	</p>
</header>

<hr />

<section>
	<h2>Basic Data Table</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		The header's border is 2px, double a row's, to set it off from the data. The caption goes below
		the table, set apart by 70% opacity.
	</p>
	<div class="rounded-lg border border-current/10 p-6">
		<ScrollRegion label="ErgoUI type scale">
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
					<tr>
						<td>3xl</td>
						<td>24u</td>
						<td>2rem</td>
						<td>h1</td>
					</tr>
					<tr>
						<td>4xl</td>
						<td>28u</td>
						<td>28/12 rem</td>
						<td>No element default</td>
					</tr>
					<tr>
						<td>5xl</td>
						<td>32u</td>
						<td>32/12 rem</td>
						<td>No element default</td>
					</tr>
				</tbody>
			</table>
		</ScrollRegion>
	</div>
</section>

<section>
	<h2>Footers and Row Tracking</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		A <code>tfoot</code> holds totals, and a total misread as one more row changes what the number
		means, so it gets a doubled top border, as <code>thead</code> has. Hovering a body row tints it 4%,
		which keeps the eye on one record across a wide row; the header is not a record, so it does not respond.
	</p>
	<div class="rounded-lg border border-current/10 p-6">
		<ScrollRegion label="Element units per HTML category">
			<table data-testid="footer-table">
				<caption>Element units per HTML category, counted in src/lib/styles/more</caption>
				<thead>
					<tr>
						<th>Category</th>
						<th>Units</th>
					</tr>
				</thead>
				<tbody>
					<tr><td>Document</td><td>2</td></tr>
					<tr><td>Headings</td><td>6</td></tr>
					<tr><td>Grouping</td><td>7</td></tr>
					<tr><td>Text-level</td><td>17</td></tr>
					<tr><td>Edits</td><td>2</td></tr>
					<tr><td>Embedded</td><td>8</td></tr>
					<tr><td>Tabular</td><td>1</td></tr>
					<tr><td>Interactive</td><td>2</td></tr>
					<tr><td>Forms</td><td>14</td></tr>
				</tbody>
				<tfoot>
					<tr>
						<th>Total</th>
						<td>59</td>
					</tr>
				</tfoot>
			</table>
		</ScrollRegion>
	</div>
</section>

<section>
	<h2>Numeric Data</h2>
	<p class="mb-8 text-ergo-on-surface-muted">
		Figures are tabular (<code>font-variant-numeric: tabular-nums</code>), so digits line up down a
		column.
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
						<td>14px</td>
						<td>1.00</td>
					</tr>
					<tr>
						<td>Tablet</td>
						<td>507px, both ways</td>
						<td>16px</td>
						<td>1.143</td>
					</tr>
					<tr>
						<td>Laptop</td>
						<td>1200px</td>
						<td>18px</td>
						<td>1.286</td>
					</tr>
					<tr>
						<td>Desktop</td>
						<td>1537px</td>
						<td>20px</td>
						<td>1.429</td>
					</tr>
					<tr>
						<td>Desktop 4K</td>
						<td>2049px</td>
						<td>20px</td>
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
		A cell has half a line of padding (1.5rem) and a bottom border at 15% of the text colour, paid
		out of that padding, so every row is whole lines. Text aligns to the start.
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
						<td>separate, spacing 0</td>
						<td>Each cell pays for its own border</td>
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
