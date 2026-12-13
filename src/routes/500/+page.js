import { error } from '@sveltejs/kit';

// The server-error page at a URL of its own: +error.svelte renders it, with
// SvelteKit's message for an unexpected error. No +page.svelte, so the suites
// that find routes by theirs leave it out.
// Not prerendered: a page that throws would stop the build. On the static
// site the 404.html fallback boots the app, which renders it in the browser.
export const prerender = false;

export function load() {
	error(500, 'Internal Error');
}
