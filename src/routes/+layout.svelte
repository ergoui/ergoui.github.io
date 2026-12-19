<script>
	import './layout.css';
	import favicon from '#lib/assets/favicon.svg';
	import { onMount } from 'svelte';
	import { onNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import { InteractionSounds, navigationCue } from 'cuelume-svelte';

	let { children } = $props();

	// The dials, a devtool (src/devtools/dials): in the dev server only, so the
	// build drops the import and holds no dialkit.
	onMount(() => {
		if (import.meta.env.DEV) import('../devtools/dials/index.js').then((dials) => dials.default());
	});

	/**
	 * The notebook's cover opens on leaving the landing and closes on coming back.
	 * Null for any other move, under reduced motion, and where the browser has no
	 * view transitions: those are instant and silent.
	 * @param {import('$app/navigation').Navigation} navigation
	 * @returns {'open' | 'close' | null}
	 */
	function coverMove({ from, to }) {
		const leaving = from?.route.id === '/';
		const arriving = to?.route.id === '/';
		if (leaving === arriving || !document.startViewTransition) return null;
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) return null;
		return leaving ? 'open' : 'close';
	}

	/**
	 * Only the cover sounds. The direction is the cover's, not the browser's: a
	 * link home closes it as Back does.
	 * @type {import('cuelume-svelte').Navigate}
	 */
	function coverCue(navigation) {
		const move = coverMove(navigation);
		const cue = navigationCue(navigation);
		return move && cue && { ...cue, direction: move === 'close' ? 'back' : 'forward' };
	}

	// The cover's transition: :root[data-cover] in layout.css.
	onNavigate((navigation) => {
		const move = coverMove(navigation);
		if (!move) return;

		return new Promise((resolve) => {
			const root = document.documentElement;
			root.dataset.cover = move;
			const transition = document.startViewTransition(async () => {
				resolve();
				await navigation.complete;
			});
			// Rejects when the browser skips the transition, as in a hidden tab.
			transition.ready.catch(() => {});
			transition.finished.finally(() => delete root.dataset.cover);
		});
	});
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<link rel="preconnect" href="https://fonts.googleapis.com" />
	<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
	<link
		href="https://fonts.googleapis.com/css2?family=B612:ital,wght@0,400;0,700;1,400;1,700&family=B612+Mono:wght@400;700&family=Signika:wght@400..700&family=Signika+Negative:wght@400..700&display=swap"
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
<InteractionSounds navigate={coverCue} />
<a href="#main-content" class="ergo-skip-link">Skip to content</a>
<!-- A <main> landmark, not a div, so the skip link lands on a region a screen
     reader names. -->
<main id="main-content">
	{@render children()}
</main>
