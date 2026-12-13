<script>
	import './layout.css';
	import favicon from '#lib/assets/favicon.svg';
	import { onMount } from 'svelte';
	import { onNavigate } from '$app/navigation';
	import { preloadCoverSounds, readyCoverSound } from './cover-sound.js';

	let { children } = $props();

	onMount(preloadCoverSounds);

	// Leaving the landing opens the notebook's cover; coming back closes it
	// (:root[data-cover] in layout.css), each with its sounds (cover-sound.js).
	// Instant and silent under reduced motion, and where the browser has no view
	// transitions.
	onNavigate((navigation) => {
		const from = navigation.from?.route.id;
		const to = navigation.to?.route.id;
		const move = from === '/' && to !== '/' ? 'open' : to === '/' && from !== '/' ? 'close' : null;
		if (!move || !document.startViewTransition) return;
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

		// Only a click sounds: back and forward carry no gesture, and audio
		// resumed without one would play late, at the next click.
		const sound = navigation.type === 'link' ? readyCoverSound(move).catch(() => null) : null;

		return new Promise((resolve) => {
			const root = document.documentElement;
			root.dataset.cover = move;
			const transition = document.startViewTransition(async () => {
				resolve();
				await navigation.complete;
			});
			// Timed from when the animations start.
			transition.ready
				.then(() => sound)
				.then((play) => play?.())
				.catch(() => {});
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
</svelte:head>
<a href="#main-content" class="ergo-skip-link">Skip to content</a>
<!-- A <main> landmark, not a div, so the skip link lands on a region a screen
     reader names. -->
<main id="main-content">
	{@render children()}
</main>
