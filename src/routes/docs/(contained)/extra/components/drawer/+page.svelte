<script>
	import DocsHead from '../../../../DocsHead.svelte';
	import ScrollRegion from '../../../../ScrollRegion.svelte';
	import { resolve } from '$app/paths';

	/** @param {string} id */
	function open(id) {
		const el = /** @type {HTMLDialogElement | null} */ (document.getElementById(id));
		el?.showModal();
	}

	const usage = `<button onclick="filters.showModal()">Filters</button>

<dialog id="filters" class="ergo-drawer" aria-labelledby="filters-title">
	<header class="ergo-dialog-header">
		<h2 class="ergo-dialog-title" id="filters-title">Filters</h2>
		<form method="dialog">
			<button class="ergo-dialog-close" aria-label="Close">&times;</button>
		</form>
	</header>
	<div class="ergo-dialog-body">…</div>
	<footer class="ergo-dialog-footer">…</footer>
</dialog>`;

	const edgesSnippet = `<!-- the inline end -->
<dialog class="ergo-drawer">…</dialog>

<!-- the inline start -->
<dialog class="ergo-drawer ergo-drawer--start">…</dialog>

<!-- the bottom, as a sheet -->
<dialog class="ergo-drawer ergo-drawer--bottom">…</dialog>`;

	const sizeSnippet = `<dialog class="ergo-drawer" closedby="any" style="--ergo-drawer-size: 28rem">`;
</script>

<DocsHead
	title="Drawer"
	description="A dialog that comes in from an edge of the screen and stays against it. It is a native &lt;dialog> opened with showModal(), so the platform supplies modality, focus containment, an inert page and Esc to close. It uses the same header, body and footer as ergo-dialog."
/>

<header class="docs-page-header">
	<h1 class="docs-page-title">ergo-drawer</h1>
	<p class="docs-lede">
		A dialog that comes in from an edge of the screen and stays against it. It is a native
		<code>&lt;dialog&gt;</code> opened with <code>showModal()</code>, so the platform supplies
		modality, focus containment, an inert page and Esc to close. It uses the same header, body and
		footer as
		<a href={resolve('/docs/extra/components/dialog')}><code>ergo-dialog</code></a>.
	</p>
</header>

<hr />

<section>
	<h2>Edges</h2>
	<p class="text-ergo-on-surface-muted">
		The side drawers follow the writing direction: the bare class is the inline end,
		<code>--start</code> the inline start. The bottom sheet sits at the bottom in any direction, because
		that is where the thumb is.
	</p>
	<div class="flex flex-wrap gap-6" data-testid="drawer-triggers">
		<button type="button" onclick={() => open('drawer-end')}>Filters (end)</button>
		<button type="button" onclick={() => open('drawer-start')}>Navigation (start)</button>
		<button type="button" onclick={() => open('drawer-bottom')}>Share (bottom)</button>
	</div>

	<dialog id="drawer-end" class="ergo-drawer" aria-labelledby="drawer-end-title">
		<header class="ergo-dialog-header">
			<h3 class="ergo-dialog-title" id="drawer-end-title">Filters</h3>
			<form method="dialog">
				<button class="ergo-dialog-close" aria-label="Close">&times;</button>
			</form>
		</header>
		<div class="ergo-dialog-body">
			<fieldset>
				<legend>Status</legend>
				<label><input type="checkbox" checked /> Open</label>
				<label><input type="checkbox" /> In review</label>
				<label><input type="checkbox" /> Closed</label>
			</fieldset>
			<label for="drawer-sort">Sort by</label>
			<select id="drawer-sort">
				<option>Newest first</option>
				<option>Oldest first</option>
				<option>Most discussed</option>
			</select>
		</div>
		<footer class="ergo-dialog-footer">
			<form method="dialog"><button>Reset</button></form>
			<form method="dialog"><button>Apply</button></form>
		</footer>
	</dialog>

	<dialog
		id="drawer-start"
		class="ergo-drawer ergo-drawer--start"
		aria-labelledby="drawer-start-title"
	>
		<header class="ergo-dialog-header">
			<h3 class="ergo-dialog-title" id="drawer-start-title">Navigation</h3>
			<form method="dialog">
				<button class="ergo-dialog-close" aria-label="Close">&times;</button>
			</form>
		</header>
		<div class="ergo-dialog-body">
			<nav class="ergo-nav-list" aria-label="Components">
				<ul>
					<li><a href={resolve('/docs/extra/components/dialog')}>ergo-dialog</a></li>
					<li>
						<a href={resolve('/docs/extra/components/drawer')} aria-current="page"> ergo-drawer </a>
					</li>
					<li><a href={resolve('/docs/extra/components/nav-list')}>ergo-nav-list</a></li>
					<li><a href={resolve('/docs/extra/components/tabs')}>ergo-tabs</a></li>
				</ul>
			</nav>
		</div>
	</dialog>

	<dialog
		id="drawer-bottom"
		class="ergo-drawer ergo-drawer--bottom"
		aria-labelledby="drawer-bottom-title"
	>
		<header class="ergo-dialog-header">
			<h3 class="ergo-dialog-title" id="drawer-bottom-title">Share</h3>
			<form method="dialog">
				<button class="ergo-dialog-close" aria-label="Close">&times;</button>
			</form>
		</header>
		<div class="ergo-dialog-body">
			<form method="dialog" class="flex flex-col gap-4">
				<button>Copy link</button>
				<button>Send by email</button>
				<button>Print</button>
			</form>
		</div>
	</dialog>

	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<pre tabindex="0" role="region" aria-label="Edge classes"><code>{edgesSnippet}</code></pre>
</section>

<section>
	<h2>Right to Left</h2>
	<p class="text-ergo-on-surface-muted">
		This region is <code>dir="rtl"</code>, so the inline end is the left. The drawer rests on the
		left, slides in from the left, and rounds the corners that face the page.
	</p>
	<div dir="rtl" lang="ar" data-testid="rtl-region">
		<button type="button" onclick={() => open('drawer-rtl')}>
			<span lang="en" dir="ltr">Filters (end, right to left)</span>
		</button>
		<dialog id="drawer-rtl" class="ergo-drawer" aria-labelledby="drawer-rtl-title">
			<header class="ergo-dialog-header">
				<h3 class="ergo-dialog-title" id="drawer-rtl-title">عوامل التصفية</h3>
				<form method="dialog">
					<button class="ergo-dialog-close" aria-label="إغلاق">&times;</button>
				</form>
			</header>
			<div class="ergo-dialog-body">
				<p>
					يظهر هذا الدرج من الحافة اليسرى، لأنها نهاية السطر في اتجاه الكتابة من اليمين إلى اليسار.
				</p>
			</div>
		</dialog>
	</div>
	<p class="text-ergo-on-surface-muted">
		It follows the region's <code>dir</code> whatever its language: margins, padding, corners and
		the slide are logical properties. Not <code>:dir()</code>, which the build rewrites as a list of
		languages and so misses any language not on it. This region declares <code>lang="ar"</code>
		because its text is Arabic, not to help the drawer.
	</p>
</section>

<section>
	<h2>The Page Stays Showing</h2>
	<p class="text-ergo-on-surface-muted">
		A side drawer stops at least one touch target (<code>--ergo-touch-min</code>) short of the far
		edge, and a sheet that far short of the top, whatever size is asked for. The reader can see they
		are still on the same page. With <code>closedby="any"</code>, that strip is also a target the
		size of a button that closes the drawer.
	</p>
	<p class="text-ergo-on-surface-muted">
		<code>closedby="any"</code> is the platform's, and WebKit does not support it. There the
		backdrop does nothing, which is why every drawer needs a close button. This one asks for
		<code>200rem</code> and has <code>closedby="any"</code>:
	</p>
	<button type="button" onclick={() => open('drawer-wide')}>
		Open a drawer wider than the screen
	</button>
	<dialog
		id="drawer-wide"
		class="ergo-drawer"
		closedby="any"
		style="--ergo-drawer-size: 200rem"
		aria-labelledby="drawer-wide-title"
	>
		<header class="ergo-dialog-header">
			<h3 class="ergo-dialog-title" id="drawer-wide-title">Asked for 200rem</h3>
			<form method="dialog">
				<button class="ergo-dialog-close" aria-label="Close">&times;</button>
			</form>
		</header>
		<div class="ergo-dialog-body">
			<p>The strip of page to the side is at least one touch target wide. Click it to close.</p>
		</div>
	</dialog>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<pre tabindex="0" role="region" aria-label="Size example"><code>{sizeSnippet}</code></pre>
	<p class="text-ergo-on-surface-muted">
		<code>--ergo-drawer-size</code> is a side drawer's width, <code>22rem</code> by default. A sheet
		is as tall as its content and no wider than <code>--ergo-line-width</code>; set that on the
		sheet to widen it.
	</p>
</section>

<section>
	<h2>Safe Areas</h2>
	<p class="text-ergo-on-surface-muted">
		A drawer meets the edges of the screen, where notches, rounded corners and the home indicator
		are. It pads each edge it meets by that edge's <code>--safe-area-inset-*</code>, and not the
		edge facing the page. The background still runs under the notch; the content keeps out of it.
		The insets are zero unless the page's viewport meta has <code>viewport-fit=cover</code>.
	</p>
	<ScrollRegion label="Safe Areas">
		<table class="w-full">
			<thead>
				<tr class="border-b border-current/10 text-left">
					<th scope="col" class="py-4">Drawer</th>
					<th scope="col" class="py-4">Padded by</th>
				</tr>
			</thead>
			<tbody>
				<tr class="border-b border-current/10">
					<td class="py-4">side (either)</td>
					<td class="py-4">top, bottom, and the deeper side inset on the outer edge</td>
				</tr>
				<tr class="border-b border-current/10">
					<td class="py-4">bottom sheet</td>
					<td class="py-4">left, right and bottom</td>
				</tr>
			</tbody>
		</table>
	</ScrollRegion>
	<p class="mt-8 text-ergo-on-surface-muted">
		The outer edge of a side drawer takes the deeper of the two side insets because which physical
		side it meets depends on the writing direction. iOS reports both as equal in landscape, so this
		is exact there.
	</p>
</section>

<section>
	<h2>Motion</h2>
	<p class="text-ergo-on-surface-muted">
		It slides in from just past the edge it rests on, slowing as it arrives, and leaves the same
		way, gathering speed. With reduced motion asked for, it appears and disappears in place. There
		is no drag handle on the sheet: a bar across the top says "drag me", and nothing here implements
		dragging.
	</p>
</section>

<section>
	<h2>Usage</h2>
	<p class="text-ergo-on-surface-muted">
		Label it the way a dialog is labelled, with <code>aria-labelledby</code> on the title or
		<code>aria-label</code>: <code>showModal()</code> supplies the role and no name.
	</p>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<pre tabindex="0" role="region" aria-label="Usage example"><code>{usage}</code></pre>
</section>
