<script>
	import { onMount } from 'svelte';

	/* Every asset is generated inline, so no snapshot or audit of this page
	   depends on the network. */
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

	let canvas = $state();

	onMount(() => {
		const ctx = canvas.getContext('2d');
		const gradient = ctx.createLinearGradient(0, 0, canvas.width, 0);
		gradient.addColorStop(0, '#440154');
		gradient.addColorStop(1, '#fde725');
		ctx.fillStyle = gradient;
		ctx.fillRect(0, 0, canvas.width, canvas.height);
	});
</script>

<svelte:head>
	<title>Embedded Content Defaults | ErgoUI</title>
</svelte:head>

<header class="docs-page-header">
	<h1 class="docs-page-title">Embedded Content</h1>
	<p>
		<code>img</code>, <code>svg</code>, <code>video</code>, <code>audio</code>,
		<code>canvas</code>, <code>iframe</code>, <code>embed</code>, <code>object</code>. No utility
		classes — everything here comes from
		<code>defaults/embedded.css</code>.
	</p>
	<p class="mt-4">
		This category was entirely unstyled until the element coverage ledger was written — 0 of 13
		elements. What that cost depends on whether Tailwind's preflight is imported, which is the first
		thing worth establishing below.
	</p>
</header>

<section>
	<h2>Containment</h2>
	<p class="text-ergo-on-surface-muted">
		The image below is 1200&nbsp;&times;&nbsp;300. Its container is narrower than that at every
		device tier, so what you see is <code>max-width: 100%</code> doing its work. This particular
		demo does not isolate ErgoUI's contribution — preflight caps <code>img</code> too, and would hold
		it here on its own. The cases only ErgoUI covers are further down.
	</p>
	<img src={wide} alt="Gradient placeholder, 1200 by 300 pixels" data-testid="wide-image" />
	<p class="text-ergo-on-surface-muted">
		<code>height: auto</code> travels with it. The same image again, this time carrying explicit
		<code>width</code>
		and <code>height</code> attributes — without <code>height: auto</code> the attribute stays authoritative
		once the width is constrained, and the picture is vertically stretched at exactly the viewport sizes
		where the constraint was meant to help.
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
	<h2>What Tailwind preflight already does</h2>
	<p class="text-ergo-on-surface-muted">
		Worth stating plainly, because it changes what this file is for. Preflight ships
		<code>
			img, svg, video, canvas, audio, iframe, embed, object &#123; vertical-align: middle; display:
			block &#125;
		</code>
		and <code>img, video &#123; max-width: 100%; height: auto &#125;</code>. For anyone importing
		it, the <code>img</code>/<code>video</code> half of <code>embedded.css</code> is duplication.
	</p>
	<p class="text-ergo-on-surface-muted">
		Two things are not. Preflight caps <strong>only</strong> <code>img</code> and
		<code>video</code> — an oversized inline <code>svg</code>, or a fixed-width
		<code>iframe</code>, overflows under preflight exactly as an unstyled image would, and that is
		what ErgoUI adds. And preflight is optional: ErgoUI needs Tailwind for
		<code>@theme</code> and <code>@utility</code>, but a consumer can import the theme and utilities
		without the reset, and then nothing else in their stack contains replaced content at all.
	</p>
	<p class="text-ergo-on-surface-muted">
		<code>display: block</code> is preflight's call, and ErgoUI leaves it alone — overriding a reset the
		consumer chose to import is a worse failure than the one it would fix. It does mean the icons below
		are on lines of their own here, and would sit in the run of text without preflight.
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
	<canvas bind:this={canvas} width="400" height="80" role="img" aria-label="Gradient swatch"
	></canvas>

	<h3>iframe</h3>
	<p class="text-ergo-on-surface-muted">
		A frame is a focusable, interactive region. CSS cannot give it an accessible name, so
		<code>title</code> is required in markup — the same class of gap as
		<code>tabindex</code> on a scrollable <code>&lt;pre&gt;</code>.
	</p>
	<iframe srcdoc={frame} title="Example embedded document" height="80" width="400"></iframe>

	<h3>audio</h3>
	<p class="text-ergo-on-surface-muted">
		Contained, but deliberately not stretched to <code>width: 100%</code>. Its rendering is a
		control bar with an intrinsic width, and a scrub target the full measure of the page is no more
		usable than a compact one.
	</p>
	<audio controls></audio>

	<h3>video</h3>
	<p class="text-ergo-on-surface-muted">
		One of the two elements preflight also caps. Shown with a poster and no source, so the page
		stays self-contained.
	</p>
	<video controls poster={wide} width="1200" data-testid="poster-video">
		<track kind="captions" />
	</video>

	<h3>object</h3>
	<p class="text-ergo-on-surface-muted">
		The one asset on this page served as a file rather than inlined, and not by preference: Chrome
		refuses to load a <code>data:</code> URL into an embedded browsing context, so the inline
		version rendered an empty box — and rendered <em>no</em> fallback content either, which is the
		part worth knowing. The <code>&lt;iframe&gt;</code> above sidesteps the same restriction only
		because <code>srcdoc</code> is not a navigation.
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
		<code>embed</code> takes the same containment rule and is not demonstrated live — unlike
		<code>object</code> it has no fallback content model, so an <code>&lt;embed&gt;</code> with
		nothing to embed renders as nothing at all, with no way to say so.
		<code>picture</code>, <code>source</code>, <code>track</code>, <code>map</code> and
		<code>area</code>
		are deliberately unstyled: none of them generates a box. See <code>OPT_OUT</code> in
		<code>e2e/element-coverage.test.js</code>.
	</p>
</section>
