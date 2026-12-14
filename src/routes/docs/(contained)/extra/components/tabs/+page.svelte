<script>
	import DocsHead from '../../../../DocsHead.svelte';
	import { onMount } from 'svelte';
	import { initTabs } from '@ergoui/ergoui';

	let automatic = $state();
	let manual = $state();
	let vertical = $state();
	let unenhanced = $state();

	onMount(() => {
		// `unenhanced` is deliberately left alone — it is the control.
		const releases = [initTabs(automatic), initTabs(manual), initTabs(vertical)];
		return () => releases.forEach((release) => release());
	});
</script>

<DocsHead
	title="Tabs"
	description="Tabbed panels following the ARIA Authoring Practices pattern. CSS for layout and state, initTabs() for the behaviour."
/>

<header class="docs-page-header">
	<h1 class="docs-page-title">ergo-tabs</h1>
	<p class="docs-lede">
		Tabbed panels following the ARIA Authoring Practices pattern. CSS for layout and state,
		<code>initTabs()</code> for the behaviour.
	</p>
</header>

<hr />

<section>
	<h2>Default — automatic activation</h2>
	<p class="text-ergo-on-surface-muted">
		The tablist is a single tab stop. Tab into it, then use Left and Right to move between tabs;
		Home and End jump to the ends, and both ends wrap. Selection follows focus, which is the APG
		default and costs no extra keystroke when the panels are already in the document.
	</p>
	<div class="ergo-tabs" bind:this={automatic} data-testid="tabs-automatic">
		<ul class="ergo-tabs-list">
			<li><a href="#perceptual">Perceptual</a></li>
			<li><a href="#motoric">Motoric</a></li>
			<li><a href="#cognitive">Cognitive</a></li>
			<li><a href="#semantic">Semantic</a></li>
		</ul>
		<section class="ergo-tabs-panel" id="perceptual">
			<p>Visual hierarchy, contrast, legibility. What the eye can resolve and separate.</p>
		</section>
		<section class="ergo-tabs-panel" id="motoric">
			<p>Touch targets, keyboard navigation, focus management. What the hand can reach and hit.</p>
		</section>
		<section class="ergo-tabs-panel" id="cognitive">
			<p>Predictability and reduced load. What the reader does not have to hold in mind.</p>
		</section>
		<section class="ergo-tabs-panel" id="semantic">
			<p>ARIA and screen reader support. What the interface conveys without being seen.</p>
		</section>
	</div>
</section>

<section>
	<h2>Before the script runs</h2>
	<p class="text-ergo-on-surface-muted">
		The same markup, left unenhanced. It is a table of contents above the sections it points at:
		every link works, every panel is readable, nothing is hidden, and nothing is highlighted —
		because nothing is selected.
	</p>
	<p class="text-ergo-on-surface-muted">
		<strong>The roles are added by the code that implements them.</strong> A
		<code>role="tab"</code> in static markup with no script behind it promises a keyboard model the page
		does not provide, which is worse than the honest list of links it replaced.
	</p>
	<div class="ergo-tabs" bind:this={unenhanced} data-testid="tabs-unenhanced">
		<ul class="ergo-tabs-list">
			<li><a href="#u-one">First</a></li>
			<li><a href="#u-two">Second</a></li>
		</ul>
		<section class="ergo-tabs-panel" id="u-one"><p>Both panels are visible.</p></section>
		<section class="ergo-tabs-panel" id="u-two"><p>Neither tab is marked selected.</p></section>
	</div>
</section>

<section>
	<h2>Manual activation</h2>
	<p class="text-ergo-on-surface-muted">
		<code>data-ergo-tabs-activation="manual"</code>. Arrows move focus without selecting; Enter or
		Space commits. Use it when selecting a panel is expensive — under automatic activation, arrowing
		to the last tab triggers every panel on the way there.
	</p>
	<div
		class="ergo-tabs"
		bind:this={manual}
		data-ergo-tabs-activation="manual"
		data-testid="tabs-manual"
	>
		<ul class="ergo-tabs-list">
			<li><a href="#m-one">Report</a></li>
			<li><a href="#m-two">Export</a></li>
			<li><a href="#m-three">Archive</a></li>
		</ul>
		<section class="ergo-tabs-panel" id="m-one"><p>Focus me, then arrow across.</p></section>
		<section class="ergo-tabs-panel" id="m-two">
			<p>Nothing changed until you pressed Enter.</p>
		</section>
		<section class="ergo-tabs-panel" id="m-three"><p>Space commits too.</p></section>
	</div>
</section>

<section>
	<h2>Vertical</h2>
	<p class="text-ergo-on-surface-muted">
		Needs both <code>.ergo-tabs--vertical</code> for layout and
		<code>data-ergo-tabs-orientation="vertical"</code> for the arrow keys — CSS cannot tell the script
		what it is doing, and the script should not be guessing from class names. Up and Down move; Left and
		Right are deliberately left alone so a vertical tablist does not fight the horizontal scrolling of
		whatever contains it.
	</p>
	<div
		class="ergo-tabs ergo-tabs--vertical"
		bind:this={vertical}
		data-ergo-tabs-orientation="vertical"
		data-testid="tabs-vertical"
	>
		<ul class="ergo-tabs-list">
			<li><a href="#v-one">Typography</a></li>
			<li><a href="#v-two">Breakpoints</a></li>
			<li><a href="#v-three">Colour</a></li>
		</ul>
		<section class="ergo-tabs-panel" id="v-one">
			<p>A type scale anchored on the x-height of body text.</p>
		</section>
		<section class="ergo-tabs-panel" id="v-two">
			<p>Device tiers based on ergonomic viewing distance.</p>
		</section>
		<section class="ergo-tabs-panel" id="v-three">
			<p>Three palettes: eigengrau, twelve hue families and viridis.</p>
		</section>
	</div>
</section>
