<script>
	import DocsHead from '../../../../DocsHead.svelte';
	import ScrollRegion from '../../../../ScrollRegion.svelte';
	import { resolve } from '$app/paths';
	import { initDropdown } from '@ergoui/ergoui';

	/*
	 * initDropdown(element) returns its own release, which is the shape of an
	 * attachment. The list of links is deliberately left alone: a disclosure is
	 * right for it.
	 */

	/** The last action chosen, said in the status region. */
	let chosen = $state('');

	/** @param {string} what */
	const choose = (what) => () => (chosen = what);

	const usage = `<button class="ergo-dropdown-trigger" popovertarget="actions">Actions</button>
<div id="actions" popover class="ergo-dropdown">
	<ul>
		<li><button type="button">Duplicate</button></li>
		<li><button type="button">Rename</button></li>
		<li><hr /></li>
		<li><a href="/archive">Open the archive</a></li>
	</ul>
</div>`;

	const script = `import { initDropdown } from '@ergoui/ergoui';

// For a menu of actions only. Returns a function that undoes it.
const release = initDropdown(document.getElementById('actions'));`;
</script>

<DocsHead
	title="Dropdown"
	description="A list that opens from a button. The popover attribute does the opening and closing, and CSS anchor positioning holds it against the button. For a menu of actions, initDropdown() adds the keyboard model and the roles that go with it."
/>

<header class="docs-page-header">
	<h1 class="docs-page-title">ergo-dropdown</h1>
	<p class="docs-lede">
		A list that opens from a button. The <code>popover</code> attribute does the opening and
		closing, and CSS anchor positioning holds it against the button. For a menu of actions,
		<code>initDropdown()</code> adds the keyboard model and the roles that go with it.
	</p>
</header>

<hr />

<section>
	<h2>A Menu of Actions</h2>
	<p class="text-ergo-on-surface-muted">
		Enhanced with <code>initDropdown()</code>. Open it with Enter, Space or the Down arrow (Up opens
		it on the last item). Arrows move, Home and End jump, a letter jumps to the next item starting
		with it, and Esc or Tab closes it.
	</p>
	<button class="ergo-dropdown-trigger" popovertarget="dropdown-actions" type="button">
		Actions
	</button>
	<div id="dropdown-actions" popover class="ergo-dropdown" {@attach initDropdown}>
		<ul>
			<li><button type="button" onclick={choose('Duplicated')}>Duplicate</button></li>
			<li><button type="button" onclick={choose('Renamed')}>Rename</button></li>
			<li><button type="button" onclick={choose('Moved')}>Move to…</button></li>
			<li><hr /></li>
			<li><a href={resolve('/docs/extra/components/dropdown')}>Open this page again</a></li>
			<li><button type="button" onclick={choose('Deleted')}>Delete</button></li>
		</ul>
	</div>
	<p class="mt-8 text-ergo-on-surface-muted" role="status" data-testid="dropdown-chosen">
		{chosen ? `${chosen}.` : ''}
	</p>
</section>

<section>
	<h2>A List of Links</h2>
	<p class="text-ergo-on-surface-muted">
		Not enhanced, on purpose. Without the script this is a disclosure: a button that shows a list,
		whose links Tab reaches in order after the button. That is the finished pattern for navigation.
		<code>role="menu"</code> would tell a screen reader user to expect an application menu, with arrow
		keys and no Tab, on a list of places to go.
	</p>
	<button class="ergo-dropdown-trigger" popovertarget="dropdown-links" type="button">
		Other components
	</button>
	<div id="dropdown-links" popover class="ergo-dropdown" data-testid="dropdown-unenhanced">
		<ul>
			<li><a href={resolve('/docs/extra/components/drawer')}>ergo-drawer</a></li>
			<li><a href={resolve('/docs/extra/components/nav-list')}>ergo-nav-list</a></li>
			<li><a href={resolve('/docs/extra/components/tabs')}>ergo-tabs</a></li>
		</ul>
	</div>
	<p class="mt-8 text-ergo-on-surface-muted">
		A link item has no underline until it is hovered, as in <code>ergo-nav-list</code>: a full-width
		row in a list of rows does not read as prose. A button item never has one, so on hover the
		underline still tells a link from an action.
	</p>
</section>

<section>
	<h2>Position</h2>
	<p class="text-ergo-on-surface-muted">
		Below the button, from its inline-start edge. With no room below it opens above, and with no
		room toward the inline end it opens toward the start; the gap from the button flips with it. It
		is never narrower than its button. The anchor is implicit, since a popover opened from a
		<code>popovertarget</code> button is anchored to that button, so there is no anchor name to keep unique.
	</p>
	<div class="flex justify-end">
		<button class="ergo-dropdown-trigger" popovertarget="dropdown-end" type="button">
			At the end of the line
		</button>
		<div id="dropdown-end" popover class="ergo-dropdown">
			<ul>
				<li><button type="button">This menu would overflow to the right</button></li>
				<li><button type="button">so it opens toward the start</button></li>
			</ul>
		</div>
	</div>
	<p class="text-ergo-on-surface-muted">Right to left, the inline start is the right:</p>
	<div dir="rtl" lang="ar" data-testid="dropdown-rtl-region">
		<button class="ergo-dropdown-trigger" popovertarget="dropdown-rtl" type="button">
			إجراءات
		</button>
		<div id="dropdown-rtl" popover class="ergo-dropdown" {@attach initDropdown}>
			<ul>
				<li><button type="button">تكرار</button></li>
				<li><button type="button">إعادة تسمية</button></li>
				<li><button type="button">حذف</button></li>
			</ul>
		</div>
	</div>
	<p class="mt-8 text-ergo-on-surface-muted">
		A browser without anchor positioning centres the popover on the screen. It is still a working
		menu, just not next to its button.
	</p>
</section>

<section>
	<h2>Keyboard</h2>
	<p class="text-ergo-on-surface-muted">With <code>initDropdown()</code>:</p>
	<ScrollRegion label="Keyboard">
		<table class="w-full">
			<thead>
				<tr class="border-b border-current/10 text-left">
					<th scope="col" class="py-4">Key</th>
					<th scope="col" class="py-4">On the button</th>
					<th scope="col" class="py-4">In the menu</th>
				</tr>
			</thead>
			<tbody>
				<tr class="border-b border-current/10">
					<td class="py-4"><kbd>Enter</kbd>, <kbd>Space</kbd></td>
					<td class="py-4">opens, on the first item</td>
					<td class="py-4">chooses the item and closes</td>
				</tr>
				<tr class="border-b border-current/10">
					<td class="py-4"><kbd>↓</kbd> <kbd>↑</kbd></td>
					<td class="py-4">opens, on the first or last item</td>
					<td class="py-4">the next or previous item, wrapping</td>
				</tr>
				<tr class="border-b border-current/10">
					<td class="py-4"><kbd>Home</kbd> <kbd>End</kbd></td>
					<td class="py-4"></td>
					<td class="py-4">the first or last item</td>
				</tr>
				<tr class="border-b border-current/10">
					<td class="py-4">a letter</td>
					<td class="py-4"></td>
					<td class="py-4">the next item starting with it</td>
				</tr>
				<tr class="border-b border-current/10">
					<td class="py-4"><kbd>Esc</kbd></td>
					<td class="py-4"></td>
					<td class="py-4">closes, back on the button</td>
				</tr>
				<tr class="border-b border-current/10">
					<td class="py-4"><kbd>Tab</kbd></td>
					<td class="py-4"></td>
					<td class="py-4">closes, and goes on to what follows</td>
				</tr>
			</tbody>
		</table>
	</ScrollRegion>
</section>

<section>
	<h2>Usage</h2>
	<p class="text-ergo-on-surface-muted">
		The items are the <code>&lt;a&gt;</code> and <code>&lt;button&gt;</code> elements in the list's
		<code>&lt;li&gt;</code>s; an <code>&lt;hr&gt;</code> in an <code>&lt;li&gt;</code> separates
		groups.
		<code>ergo-dropdown-trigger</code> adds the chevron, which is drawn in CSS and is not part of
		the button's name. <code>--ergo-dropdown-max-width</code> caps the width (<code>40rem</code>).
	</p>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<pre tabindex="0" role="region" aria-label="Markup example"><code>{usage}</code></pre>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<pre tabindex="0" role="region" aria-label="Script example"><code>{script}</code></pre>
</section>
