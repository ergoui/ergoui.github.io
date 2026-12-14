<script>
	import DocsHead from '../../../DocsHead.svelte';
	/* Every asset is inline, so the page needs no network, but the object's: Chrome
	   loads no data: URL into an object, and then shows no fallback either. */
	const svgUrl = (markup) => `data:image/svg+xml,${encodeURIComponent(markup)}`;

	/* 1200px, wider than its container ever is: to show containment, the demo
	   has to exceed its box. */
	const wide = svgUrl(
		`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="300" viewBox="0 0 1200 300">
			<defs><linearGradient id="g" x1="0" x2="1">
				<stop offset="0" stop-color="#440154"/>
				<stop offset="0.5" stop-color="#21918c"/>
				<stop offset="1" stop-color="#fde725"/>
			</linearGradient></defs>
			<rect width="1200" height="300" fill="url(#g)"/>
			<text x="600" y="165" font-family="monospace" font-size="48" fill="#ffffff" text-anchor="middle">1200 x 300</text>
		</svg>`
	);

	const dot = svgUrl(
		`<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16"><circle cx="8" cy="8" r="7" fill="#21918c"/></svg>`
	);

	const frame = `<!doctype html>
<html lang="en"><body style="margin:0;font:16px system-ui;display:grid;place-items:center;height:100%;background:#e6e6ed;color:#1f1f29">
<p>Embedded document</p></body></html>`;

	function paint(canvas) {
		const ctx = canvas.getContext('2d');
		const gradient = ctx.createLinearGradient(0, 0, canvas.width, 0);
		gradient.addColorStop(0, '#440154');
		gradient.addColorStop(1, '#fde725');
		ctx.fillStyle = gradient;
		ctx.fillRect(0, 0, canvas.width, canvas.height);
	}
</script>

<DocsHead
	title="Embedded"
	description="Images, SVG, video, audio, canvas, frames and objects stay inside their column, with no gap beneath them."
/>

<header class="docs-page-header">
	<h1 class="docs-page-title">Embedded</h1>
	<p class="docs-lede">
		Images, SVG, video, audio, canvas, frames and objects stay inside their column, with no gap
		beneath them.
	</p>
</header>

<hr />

<section>
	<h2>Containment</h2>
	<p class="text-ergo-on-surface-muted">
		Every embedded element is capped at <code>max-width: 100%</code>, so it never widens its column.
		The image below is 1200&nbsp;&times;&nbsp;300, wider than its column at every tier.
	</p>
	<img src={wide} alt="Gradient placeholder, 1200 by 300 pixels" data-testid="wide-image" />
	<p class="text-ergo-on-surface-muted">
		<code>img</code> and <code>video</code> also take <code>height: auto</code>: otherwise a
		<code>height</code> attribute keeps its value, and a narrowed picture, such as this copy with both
		attributes, is stretched.
	</p>
	<img
		src={wide}
		width="1200"
		height="300"
		alt="The same gradient placeholder, carrying width and height attributes"
		data-testid="attributed-image"
	/>
</section>

<section>
	<h2>Beside preflight</h2>
	<p class="text-ergo-on-surface-muted">
		Tailwind's preflight caps only <code>img</code> and <code>video</code>; the cap on
		<code>svg</code>, <code>canvas</code>, <code>iframe</code>, <code>audio</code>,
		<code>embed</code> and <code>object</code> is ErgoUI's, and without it an inline SVG or a
		fixed-width frame overflows. All eight sit at <code>vertical-align: middle</code>, with no
		descender gap. <code>display: block</code> stays preflight's, so the icon and the image below are
		on lines of their own.
	</p>
	<p data-testid="inline-icon">
		An
		<svg viewBox="0 0 16 16" width="16" height="16" role="img" aria-label="star">
			<path
				fill="currentColor"
				d="M8 1l2.2 4.5 4.8.7-3.5 3.4.8 4.9L8 12.2 3.7 14.5l.8-4.9L1 6.2l4.8-.7z"
			/>
		</svg>
		icon, and an
		<img src={dot} alt="" width="16" height="16" />
		image.
	</p>
</section>

<section>
	<h2>The rest of the category</h2>

	<h3>canvas</h3>
	<div role="img" aria-label="Gradient swatch">
		<canvas {@attach paint} width="400" height="80"></canvas>
	</div>

	<h3>iframe</h3>
	<p class="text-ergo-on-surface-muted">
		CSS cannot name a frame, so its <code>title</code> goes in the markup.
	</p>
	<iframe srcdoc={frame} title="Example embedded document" height="80" width="400"></iframe>

	<h3>audio</h3>
	<p class="text-ergo-on-surface-muted">
		Capped, not stretched to the column: its controls have their own width, and a scrub bar as wide
		as the page is no easier to use.
	</p>
	<audio controls></audio>

	<h3>video</h3>
	<p class="text-ergo-on-surface-muted">Shown with a poster and no source.</p>
	<video controls poster={wide} width="1200" data-testid="poster-video">
		<track kind="captions" />
	</video>

	<h3>object</h3>
	<p class="text-ergo-on-surface-muted">
		Its text alternative is the fallback content inside it, in the markup: CSS cannot supply one.
	</p>
	<object
		type="image/svg+xml"
		data="/gradient-1200x300.svg"
		width="1200"
		aria-label="Gradient placeholder as an object"
	>
		<p>Fallback content, shown if the resource does not load.</p>
	</object>

	<p class="mt-8 text-ergo-on-surface-muted">
		<code>embed</code> takes the same cap and is not shown: it has no fallback content, so an empty
		one renders nothing. <code>picture</code>, <code>source</code>, <code>track</code>,
		<code>map</code> and <code>area</code> generate no box, so they are left unstyled.
	</p>
</section>
