<script>
	import DocsHead from '../../../../DocsHead.svelte';
	/*
	 * Each status says what it is in its own words; the colour repeats it.
	 * Literal class strings, so Tailwind and the reader can both see them.
	 */
	const INVOICES = [
		{ id: 'INV-1041', amount: '€1,200.00', cls: 'ergo-badge ergo-badge--success', status: 'Paid' },
		{ id: 'INV-1042', amount: '€860.00', cls: 'ergo-badge ergo-badge--danger', status: 'Overdue' },
		{
			id: 'INV-1043',
			amount: '€2,150.00',
			cls: 'ergo-badge ergo-badge--warning',
			status: 'Due soon'
		},
		{ id: 'INV-1044', amount: '€430.00', cls: 'ergo-badge ergo-badge--info', status: 'Scheduled' },
		{ id: 'INV-1045', amount: '€95.00', cls: 'ergo-badge', status: 'Draft' }
	];

	const VARIANTS = [
		{ cls: 'ergo-badge', label: 'Draft' },
		{ cls: 'ergo-badge ergo-badge--info', label: 'Scheduled' },
		{ cls: 'ergo-badge ergo-badge--success', label: 'Paid' },
		{ cls: 'ergo-badge ergo-badge--warning', label: 'Due soon' },
		{ cls: 'ergo-badge ergo-badge--danger', label: 'Overdue' }
	];

	const usage = `<h2>Pricing <span class="ergo-badge">New</span></h2>

<td><span class="ergo-badge ergo-badge--danger">Overdue</span></td>

<a href="/inbox">Inbox <span class="ergo-badge">12<span class="ergo-sr-only"> unread</span></span></a>`;
</script>

<DocsHead
	title="Badge"
	description="A word or a number set apart inside a line of text. It is sized by that text and leaves the line's height alone. It is a label, not a control."
/>

<header class="docs-page-header">
	<h1 class="docs-page-title">ergo-badge</h1>
	<p class="docs-lede">
		A word or a number set apart inside a line of text. It is sized by that text and leaves the
		line's height alone. It is a label, not a control.
	</p>
</header>

<hr />

<section>
	<h2>Sized by the Text Around It</h2>
	<div data-testid="badge-sizes">
		<h3>Team plan <span class="ergo-badge">New</span></h3>
		<p>
			Shared folders are in <span class="ergo-badge">Beta</span> for everyone on the team plan, and the
			line holding the badge is exactly as tall as the lines around it.
		</p>
		<p><small>Fine print can hold one too <span class="ergo-badge">Beta</span>.</small></p>
	</div>
	<p class="text-ergo-on-surface-muted">
		A badge is 1em of the text it sits in: in a heading it is part of the heading, so it needs no
		size modifier. The fill, round ends and weight set it apart. It takes half a rem less leading
		than its line, as inline code does, so the line keeps its height.
	</p>
</section>

<section>
	<h2>Statuses</h2>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<div
		class="docs-table-scroll"
		tabindex="0"
		role="region"
		aria-label="Invoices this month"
		data-testid="badge-statuses"
	>
		<table>
			<caption>Invoices this month</caption>
			<thead>
				<tr>
					<th scope="col">Invoice</th>
					<th scope="col">Amount</th>
					<th scope="col">Status</th>
				</tr>
			</thead>
			<tbody>
				{#each INVOICES as invoice (invoice.id)}
					<tr>
						<td class="whitespace-nowrap">{invoice.id}</td>
						<td class="whitespace-nowrap">{invoice.amount}</td>
						<td><span class={invoice.cls}>{invoice.status}</span></td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
	<p class="text-ergo-on-surface-muted">
		<code>ergo-badge--info</code>, <code>--success</code>, <code>--warning</code> and
		<code>--danger</code> paint a role on the role's surface, the pair the role contract holds to 4.5:1
		in both schemes. The word is the status and the colour repeats it: in greyscale, and to a reader with
		red-green colour blindness, the four roles are nearly one colour. There is no accent variant, because
		accent is the colour of links and buttons.
	</p>
	<p class="text-ergo-on-surface-muted">
		The bare class has no colour of its own. It is the text it sits in, on a tenth of that text, so
		it fits on any surface. Every variant, in the light scheme and the dark:
	</p>
	<div class="grid gap-8" data-testid="badge-schemes">
		<div data-theme="light" class="rounded-2xl p-4">
			<p class="flex flex-wrap gap-4 ergo-trim-off">
				{#each VARIANTS as variant (variant.label)}
					<span class={variant.cls}>{variant.label}</span>
				{/each}
			</p>
		</div>
		<div data-theme="dark" class="rounded-2xl p-4">
			<p class="flex flex-wrap gap-4 ergo-trim-off">
				{#each VARIANTS as variant (variant.label)}
					<span class={variant.cls}>{variant.label}</span>
				{/each}
			</p>
		</div>
	</div>
</section>

<section>
	<h2>Counts</h2>
	<ul class="list-none p-0" data-testid="badge-counts">
		<li>
			<a href="#badge-usage">
				Inbox <span class="ergo-badge">12<span class="ergo-sr-only"> unread</span></span>
			</a>
		</li>
		<li>
			<a href="#badge-usage">
				Drafts <span class="ergo-badge">3<span class="ergo-sr-only"> unsent</span></span>
			</a>
		</li>
	</ul>
	<p class="text-ergo-on-surface-muted">
		Read aloud, "Inbox 12" does not say twelve of what. The words can be visible, or in an
		<code>ergo-sr-only</code> span inside the badge, as here. Counts are set in tabular figures, so a
		count going from 9 to 10 does not make the text beside it shuffle.
	</p>
</section>

<section>
	<h2>A Label, Not a Control</h2>
	<p class="text-ergo-on-surface-muted">
		A badge is a few pixels taller than its text, far below the touch target minimum, and its round
		ends are there so it does not look like the buttons beside it. A filter or a removable tag is
		something to press: make it a <code>&lt;button&gt;</code> or a link at full size. The badge inside
		the links above is part of their text, not a target of its own.
	</p>
	<p class="text-ergo-on-surface-muted">
		Under forced colours the fill is removed. A transparent border is repainted in its place, so the
		badge keeps its outline.
	</p>
</section>

<section id="badge-usage">
	<h2>Usage</h2>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<pre tabindex="0" role="region" aria-label="Markup example"><code>{usage}</code></pre>
</section>
