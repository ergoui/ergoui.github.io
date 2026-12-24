<script>
	import DocsHead from '../../DocsHead.svelte';
	import { resolve } from '$app/paths';

	const importSnippet = `@import 'tailwindcss';
@import '@ergoui/ergoui';`;

	// Every line within 43 characters, what a code block holds from laptop up (measured).
	const partSnippet = `@import 'tailwindcss';
@import '@ergoui/ergoui/core';
@import '@ergoui/ergoui/extra/colors';
@import '@ergoui/ergoui/more/base';
@import '@ergoui/ergoui/more/hr';`;

	const htmlSnippet = `<html class="ergo-yolo">`;

	const partHtmlSnippet = `<html class="ergo-responsive-rem">
  <article class="ergo-base">
    <hr />
  </article>
  <hr class="ergo-hr" />
</html>`;

	const scriptSnippet = `import { announce } from '@ergoui/ergoui';

announce('Saved'); // for screen readers`;
</script>

<DocsHead
	title="Getting started"
	description="Install the package, import it after Tailwind, and add one class to the root element. Plain HTML is then sized from the x-height of body text, at about the same visual angle on a phone and on a desktop display."
/>

<header class="docs-page-header">
	<h1 class="docs-page-title">Getting started</h1>
	<p class="docs-lede">
		Install the package, import it after Tailwind, and add one class to the root element. Plain HTML
		is then sized from the x-height of body text, at about the same visual angle on a phone and on a
		desktop display.
	</p>
</header>

<hr />

<section>
	<h2 class="mb-0">Install</h2>
	<p>It needs Tailwind CSS 4.3.5 or later, with its preflight, which ErgoUI does not repeat.</p>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<pre tabindex="0" role="region" aria-label="Install command"><code>bun add @ergoui/ergoui</code
		></pre>
	<p>Or <code>npm install @ergoui/ergoui</code>. It is an alpha.</p>
</section>

<section>
	<h2 class="mb-0">Import</h2>
	<p>
		After Tailwind, in your main stylesheet. That is the whole library, the experimental layouts and
		components included.
	</p>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<pre tabindex="0" role="region" aria-label="Import the whole library"><code>{importSnippet}</code
		></pre>
	<p>Then switch it on, for the whole page:</p>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<pre tabindex="0" role="region" aria-label="The class on the root element"><code
			>{htmlSnippet}</code
		></pre>
	<ul>
		<li>
			The root font-size follows the device tier, so one rem is the x-height of body text. It
			overrides the reader's font-size preference, which is why it is a class you add: see
			<a href={resolve('/docs/core/responsive-rem')}>Responsive rem</a>.
		</li>
		<li>
			Plain HTML gets its <a href={resolve('/docs/more/elements')}>defaults</a>, on the type scale
			and on whole lines.
		</li>
		<li>Tailwind's spacing is on the same grid: <code>p-6</code> is half a body line.</li>
	</ul>
</section>

<section>
	<h2 class="mb-0">Size text with the scale</h2>
	<p>
		Text takes a step of the <a href={resolve('/docs/core/text-scale')}>type scale</a>,
		<code>ergo-text-xs</code> to <code>ergo-text-5xl</code>, not Tailwind's <code>text-sm</code> or a
		size in rem. The scale draws every face with its x-height on the step; a size in rem is a different
		x-height in every face.
	</p>
</section>

<section>
	<h2 class="mb-0">Take only part</h2>
	<p>
		Core comes first, exactly once. Then the colours, which the element defaults read, then
		<code>more/base</code>, once, which they share. The element defaults come one per element or one
		per HTML category.
	</p>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<pre tabindex="0" role="region" aria-label="Import part of the library"><code>{partSnippet}</code
		></pre>
	<p>
		None of it changes the page until you name a class. <code>ergo-responsive-rem</code> on the root
		is the calibration, <code>ergo-base</code> styles the plain HTML inside it, and each element is a
		class too, for one alone. A Tailwind utility beside it wins.
	</p>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<pre tabindex="0" role="region" aria-label="Switch on part of the library"><code
			>{partHtmlSnippet}</code
		></pre>
	<p>
		<code>data-ergo-defaults</code> is the switch behind those classes: <code>"on"</code> is
		<code>ergo-base</code>, and <code>"off"</code> leaves markup you did not write alone. They nest to
		any depth, and the nearest one decides. It needs Chrome 111, Safari 18 or Firefox 151; in an older
		browser plain HTML stays Tailwind's.
	</p>
</section>

<section>
	<h2 class="mb-0">JavaScript</h2>
	<p>
		For what CSS cannot do: <a href={resolve('/docs/utils/focus')}>focus</a>,
		<a href={resolve('/docs/utils/accessibility')}>announcements</a> and
		<a href={resolve('/docs/core/orientation-ext')}>orientation</a>.
	</p>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<pre tabindex="0" role="region" aria-label="JavaScript utilities"><code>{scriptSnippet}</code
		></pre>
</section>
