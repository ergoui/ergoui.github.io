<script>
	import './layout.css';
	import favicon from '#lib/assets/favicon.svg';
	import { onMount } from 'svelte';
	import { afterNavigate, onNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import { InteractionSounds, navigationCue } from 'cuelume-svelte';
	import { PageTransitions } from 'glowing-ice';
	import { preloadCoverSounds, readyCoverSound } from './cover-sound.js';
	import transitionRules from './transition-rules.js';

	let { children } = $props();

	onMount(preloadCoverSounds);

	// The dials, a devtool (src/devtools/dials): in the dev server only, so the
	// build drops the import and holds no dialkit.
	onMount(() => {
		if (import.meta.env.DEV) import('../devtools/dials/index.js').then((dials) => dials.default());
	});

	// GoatCounter's script (src/app.html) counts only a page load, so a move to
	// another page is counted here, with the page it came from as its referrer.
	afterNavigate(({ from, to }) => {
		if (!from || from.url.pathname === to?.url.pathname) return;
		window.goatcounter?.count?.({ referrer: from.url.href });
	});

	/**
	 * The notebook's cover opens on leaving the landing and closes on coming back.
	 * @param {import('$app/navigation').Navigation} navigation
	 * @returns {'open' | 'close' | null}
	 */
	function coverMove({ from, to }) {
		const leaving = from?.route.id === '/';
		const arriving = to?.route.id === '/';
		return leaving === arriving ? null : leaving ? 'open' : 'close';
	}

	/**
	 * Every other move between pages has cuelume's sound: the cover has its own.
	 * @type {import('cuelume-svelte').Navigate}
	 */
	const pageCue = (navigation) => (coverMove(navigation) ? null : navigationCue(navigation));

	// The cover's sounds (cover-sound.js), beside its move (transition-rules.js).
	// Silent where glowing-ice swaps the pages at once: under reduced motion, and
	// after a swipe the browser animated itself.
	onNavigate((navigation) => {
		const move = coverMove(navigation);
		if (!move || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		if (navigation.type === 'popstate' && navigation.event.hasUAVisualTransition) return;

		// Back and forward carry no gesture, so they sound only once a click has
		// started the audio.
		const sound = readyCoverSound(move, { gesture: navigation.type === 'link' }).catch(() => null);

		// Timed from when the animations start.
		navigation.complete
			.then(() => sound)
			.then((play) => play?.())
			.catch(() => {});
	});
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<link rel="preconnect" href="https://fonts.googleapis.com" />
	<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
	<link
		href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible+Next:ital,wght@0,400..700;1,400..700&family=B612:ital,wght@0,400;0,700;1,400;1,700&family=B612+Mono:wght@400;700&display=swap"
		rel="stylesheet"
	/>
	<!-- Link previews: the image and URL for every page; each page sets its own title and
	     description (docs/DocsHead.svelte). The image is generated:
	     scripts/generate-og-image.js. -->
	<meta property="og:site_name" content="ErgoUI" />
	<meta property="og:type" content="website" />
	<meta property="og:url" content={page.url.origin + page.url.pathname} />
	<meta property="og:image" content={new URL('/og-image.png', page.url.origin).href} />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta property="og:image:alt" content="ErgoUI: Ergonomic UI for the Real World" />
	<meta name="twitter:card" content="summary_large_image" />
</svelte:head>
<InteractionSounds navigate={pageCue} />
<a
	href="#main-content"
	class="ergo-sr-only ergo-not-sr-only-focus bg-ergo-surface font-semibold text-ergo-on-surface no-underline focus:fixed focus:start-0 focus:top-0 focus:z-50 focus:px-12 focus:py-6"
>
	Skip to content
</a>
<!-- A <main> landmark, not a div, so the skip link lands on a region a screen
     reader names. -->
<main id="main-content">
	<!-- The paper is inside, so each page brings its own, and one covers the other
	     while they pass. -->
	<PageTransitions rules={transitionRules}>
		<div class="docs-paper">{@render children()}</div>
	</PageTransitions>
</main>
