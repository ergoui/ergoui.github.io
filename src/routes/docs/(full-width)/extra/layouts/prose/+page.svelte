<script>
	import DocsHead from '../../../../DocsHead.svelte';
	import { resolve } from '$app/paths';
	import LayoutUsage from '../../../../LayoutUsage.svelte';

	const usage = `<!-- Long-form reading: centering + vertical rhythm in one wrapper -->
<article class="ergo-lt-prose">
	<h1>Title</h1>
	<p>Body text…</p>
	<figure>
		<img src="…" alt="…" />
		<figcaption>Images fill the prose column</figcaption>
	</figure>
</article>`;
</script>

<DocsHead
	title="Prose Layout"
	description="An experimental layout, ergo-lt-prose, shown edge to edge: reading-optimized centering with vertical rhythm."
/>

<!-- The demo runs edge to edge, so the page's title is for assistive technology only. -->
<h1 class="ergo-sr-only">Prose Layout</h1>

<div class="docs-headings min-h-dvh p-4 ergo-font-B612 ergo-text-base">
	<!-- Default prose wrapper -->
	<article class="ergo-lt-prose" data-testid="prose-default">
		<h1 role="none" class="ergo-text-2xl font-bold">The Art of Readable Typography</h1>
		<p class="ergo-text-base">
			Good typography is invisible. When text is set well, readers absorb ideas without noticing the
			medium. The line width, vertical rhythm, and spacing all contribute to a seamless reading
			experience that minimizes cognitive load.
		</p>
		<p class="ergo-text-base">
			Research in perceptual psychology shows that reading speed peaks once the x-height of text
			subtends about 0.2 degrees of visual angle: the Critical Print Size, for normal sight. ErgoUI
			sets body text at nearly twice that, 0.367&ndash;0.393 degrees, at the foot of the band the
			HFES 100-2026 draft gives body text, as a reserve for the readers normal sight leaves out.
		</p>
		<h2 role="none" class="ergo-text-xl font-bold">Vertical Rhythm</h2>
		<p class="ergo-text-base">
			Consistent spacing between elements creates a visual rhythm that guides the eye down the page.
			The prose layout uses a gap-based system rather than margins, ensuring uniform spacing
			regardless of which elements are adjacent.
		</p>
		<figure>
			<div
				class="flex h-64 items-center justify-center rounded-lg bg-current/10 text-ergo-on-surface"
			>
				[Image placeholder]
			</div>
			<figcaption class="mt-4 text-center text-ergo-on-surface">
				Figure 1: Vertical rhythm across headings, paragraphs, and media.
			</figcaption>
		</figure>
		<h2 role="none" class="ergo-text-xl font-bold">Line Width</h2>
		<p class="ergo-text-base">
			The default maximum width of 54rem is 54 x-heights, 19.6&ndash;21.0 degrees of visual angle
			wherever it fits, at the distances the calibration gives each device. A phone or a tablet in
			portrait is narrower than that, so there the column is the screen. These are angles at those
			distances, not a measurement of any reader.
		</p>
		<p class="ergo-text-base">
			More importantly, no reading study expresses line length in degrees. The literature reports
			characters per line, and the strongest modern result — Atilgan, Xiong &amp; Legge (PNAS 2020)
			— gives a <em>minimum</em> of 13 characters for 80% of maximum reading speed, with no upper
			bound. Dyson &amp; Haselgrove (2001) found 55 characters gave better comprehension than 100; a
			century-spanning review in <em>Visible Language</em> (2005) puts the consensus at ~70 or fewer.
			At 54rem this column runs about 60 characters in B612 and 64 in Roboto, each at the base step (measured):
			above Dyson's figure, inside the consensus. A 390px phone is 27.9rem wide, about 28 characters in
			B612 (measured), above the floor.
		</p>
		<p class="ergo-text-base">
			The angular framing of line length is therefore ErgoUI's own extension rather than a cited
			result. The argument for it: character count is font-dependent, and two angularly identical
			lines can differ by ~30% in character count by typeface alone. That is a position, and it is
			offered as one: the <a href={resolve('/docs/more/base')}>line width</a> holds the reasoning and
			the numbers to argue with.
		</p>
		<p class="ergo-text-base">
			The prose layout centers this column automatically and uses content-box sizing so that
			horizontal padding doesn't reduce the reading width.
		</p>
	</article>

	<hr class="my-16 border-current/20" />

	<!-- Custom width -->
	<article class="ergo-lt-prose" style="--ergo-line-width: 24rem" data-testid="prose-narrow">
		<h2 role="none" class="ergo-text-lg font-bold">Narrower Prose (24rem)</h2>
		<p class="ergo-text-base">
			A narrower column width can improve readability for shorter passages or when used alongside
			other content. This example uses a 24rem maximum width.
		</p>
	</article>

	<hr class="my-16 border-current/20" />

	<!-- Custom gap -->
	<article class="ergo-lt-prose" style="--ergo-prose-gap: 3rem" data-testid="prose-wide-gap">
		<h2 role="none" class="ergo-text-lg font-bold">Wider Vertical Spacing (3rem)</h2>
		<p class="ergo-text-base">
			More generous vertical spacing can aid readers who benefit from additional whitespace between
			content blocks.
		</p>
		<p class="ergo-text-base">
			This is particularly helpful for users with cognitive disabilities or those reading in
			distracting environments.
		</p>
	</article>

	<LayoutUsage
		code={usage}
		note="Reading wrapper: the line width, one gap between blocks, and an extra rem above each heading."
		vars={[
			{ name: '--ergo-line-width', default: '54rem', desc: 'Max reading column width' },
			{ name: '--ergo-prose-gap', default: '2rem', desc: 'Vertical rhythm between blocks' }
		]}
	/>
</div>
