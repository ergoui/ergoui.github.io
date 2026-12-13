/**
 * Generates static/og-image.png, the link-preview image, from the built site:
 *
 *     bun run generate:og-image
 *
 * It is the landing's cover at 1200×630 (the Open Graph size), its hero swapped
 * for the title and the tagline, so regenerate it when the cover changes rather
 * than editing the image. The title sits on the fourth line, not the landing's
 * third, to centre the block: a platform that crops the edges keeps it.
 */

import { chromium } from '@playwright/test';
import { preview } from 'vite';

const OUTPUT = new URL('../static/og-image.png', import.meta.url);
const SIZE = { width: 1200, height: 630 };
const HERO = `
	<h1 class="ergo-text-5xl mb-12">ErgoUI</h1>
	<p class="ergo-text-2xl">Ergonomic UI for the Real World</p>
`;

const server = await preview({ logLevel: 'error', preview: { port: 4174 } });
const browser = await chromium.launch();
try {
	const page = await browser.newPage({ viewport: SIZE });
	await page.goto(server.resolvedUrls.local[0], { waitUntil: 'networkidle' });
	await page.evaluate((hero) => {
		const cover = document.querySelector('.docs-cover');
		cover.style.paddingBlockStart = 'calc(3 * var(--ergo-space-12))';
		cover.querySelector('.ergo-lt-center').innerHTML = hero;
		return document.fonts.ready;
	}, HERO);
	await page.screenshot({ path: OUTPUT.pathname });
} finally {
	await browser.close();
	await server.close();
}
