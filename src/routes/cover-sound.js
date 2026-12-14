// The cover's sounds, Kenney's, from soundcn (i-abilities-turn-page-a, book-open
// and card-slide-5): CC0. Opening, the band's snap reversed as it is pulled
// off and a page turning once it is; closing, a book's soft flap as the cover
// shuts, and the band's snap back on.
import turnPage from '#lib/assets/turn-page.mp3';
import bookOpen from '#lib/assets/book-open.mp3';
import cardSlide from '#lib/assets/card-slide.mp3';

/**
 * Each move's sounds: `at` seconds from when the animations start, timed to
 * the cover transition in layout.css; `offset` seconds into the clip; played
 * `reverse`d; and a `gain` where a clip is louder than the rest (measured,
 * loudest 10ms).
 * @type {Record<'open' | 'close', { url: string, at: number, offset?: number, reverse?: boolean, gain?: number }[]>}
 */
const SOUNDS = {
	open: [
		// Swells through the band's tug and cuts off at 95ms, when it leaves
		// upright (computed from the back curve): the reversed snap's cut-off is
		// 496ms in (measured, -20dB), so it plays from 401ms in.
		{ url: cardSlide, at: 0, offset: 0.401, reverse: true, gain: 0.4 },
		// After the band's 300ms move.
		{ url: turnPage, at: 0.3 }
	],
	close: [
		// Ends as the cover shuts at 500ms: it falls 30dB below its peak 95ms in.
		{ url: bookOpen, at: 0.405 },
		// Its loudest moment, 120ms in, lands at 521ms, when the band first
		// reaches upright (computed from the back curve); 8dB down, to book-open.
		{ url: cardSlide, at: 0.4, gain: 0.4 }
	]
};

/** @type {Map<string, Promise<ArrayBuffer>>} */
const bytes = new Map();
/** @type {Map<string, Promise<AudioBuffer>>} */
const buffers = new Map();
/** @type {AudioContext | undefined} */
let audio;

/** @param {string} url */
function fetchSound(url) {
	if (!bytes.has(url))
		bytes.set(
			url,
			fetch(url).then((response) => response.arrayBuffer())
		);
	return /** @type {Promise<ArrayBuffer>} */ (bytes.get(url));
}

/**
 * @param {AudioContext} context
 * @param {string} url
 */
function decodeSound(context, url) {
	if (!buffers.has(url))
		buffers.set(
			url,
			fetchSound(url).then((data) => context.decodeAudioData(data))
		);
	return /** @type {Promise<AudioBuffer>} */ (buffers.get(url));
}

/**
 * @param {AudioContext} context
 * @param {string} url
 * @param {boolean} reverse
 */
function soundBuffer(context, url, reverse) {
	if (!reverse) return decodeSound(context, url);
	const key = `${url}#reverse`;
	if (!buffers.has(key))
		buffers.set(
			key,
			decodeSound(context, url).then((forward) => {
				const { length, numberOfChannels, sampleRate } = forward;
				const backward = new AudioBuffer({ length, numberOfChannels, sampleRate });
				for (let channel = 0; channel < numberOfChannels; channel++)
					backward.copyToChannel(forward.getChannelData(channel).slice().reverse(), channel);
				return backward;
			})
		);
	return /** @type {Promise<AudioBuffer>} */ (buffers.get(key));
}

/** Downloads the cover's sounds; decoding waits for a click. */
export function preloadCoverSounds() {
	for (const sounds of Object.values(SOUNDS)) for (const { url } of sounds) fetchSound(url);
}

/**
 * Readies the sounds of a cover move. With `gesture`, call it during the click,
 * the gesture a browser lets audio start on; without, it sounds only if a click
 * already started the audio, and resolves to null otherwise. Resolves to a
 * function that plays them, timed from when it is called, or does nothing if
 * the browser kept audio suspended.
 * @param {'open' | 'close'} move
 * @param {{ gesture?: boolean }} [options]
 */
export function readyCoverSound(move, { gesture = true } = {}) {
	// Never resume without a gesture: the browser would play it late, at the next click.
	if (!gesture && audio?.state !== 'running') return Promise.resolve(null);
	const context = (audio ??= new AudioContext());
	if (gesture) context.resume();
	const sounds = SOUNDS[move];
	return Promise.all(
		sounds.map(({ url, reverse = false }) => soundBuffer(context, url, reverse))
	).then((decoded) => () => {
		if (context.state !== 'running') return;
		const now = context.currentTime;
		sounds.forEach(({ at, offset = 0, gain = 1 }, i) => {
			const source = new AudioBufferSourceNode(context, { buffer: decoded[i] });
			source.connect(new GainNode(context, { gain })).connect(context.destination);
			source.start(now + at, offset);
		});
	});
}
