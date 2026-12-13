/**
 * Colour as the browser rendered it, for spec pages that print a ratio.
 *
 * A number on a spec page is measured here or cited. These read computed
 * colours off elements, so a printed ratio follows the tokens rather than
 * restating them. Client-side only: call them from onMount.
 */
import { rgb as contrastRgb } from 'wcag-contrast';

/** @type {CanvasRenderingContext2D | null} */
let context = null;

/**
 * Any CSS colour the browser can parse, as an sRGB triple. The canvas does the
 * conversion, so `oklch()` and `color-mix()` results come back as sRGB.
 * @param {string} css
 * @returns {number[]}
 */
export function toRgb(css) {
	context ??= document.createElement('canvas').getContext('2d', { willReadFrequently: true });
	context.clearRect(0, 0, 1, 1);
	context.fillStyle = css;
	context.fillRect(0, 0, 1, 1);
	return Array.from(context.getImageData(0, 0, 1, 1).data).slice(0, 3);
}

/**
 * WCAG contrast between two computed colours.
 * @param {string} first
 * @param {string} second
 */
export const contrastOf = (first, second) => contrastRgb(toRgb(first), toRgb(second));

/**
 * `oklch(47.681% 0.1912 30)`, as a custom property holds it, to [L 0–1, C, H].
 * Read the custom property, not a computed colour: on a wide-gamut screen the
 * value is a Display P3 colour, which an sRGB canvas would clip.
 * @param {string} text
 * @returns {number[] | null}
 */
export function parseOklch(text) {
	const match = text.match(/oklch\(\s*([\d.]+)(%?)\s+([\d.]+)\s+([\d.]+)\s*\)/);
	if (!match) return null;
	return [Number(match[1]) / (match[2] ? 100 : 1), Number(match[3]), Number(match[4])];
}

/**
 * WCAG relative luminance of an OKLCH colour, through linear sRGB with
 * components left unclamped, so it holds for P3 colours too.
 * @param {number[]} oklch
 */
export function oklchLuminance([lightness, chroma, hue]) {
	const radians = (hue * Math.PI) / 180;
	const [a, b] = [chroma * Math.cos(radians), chroma * Math.sin(radians)];
	const [l, m, s] = [
		lightness + 0.3963377774 * a + 0.2158037573 * b,
		lightness - 0.1055613458 * a - 0.0638541728 * b,
		lightness - 0.0894841775 * a - 1.291485548 * b
	].map((value) => value ** 3);
	const red = 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;
	const green = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
	const blue = -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s;
	return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

/**
 * Euclidean distance in OKLab; 0.02 is about one just-noticeable difference.
 * @param {number[]} first
 * @param {number[]} second
 */
export function oklabDistance([l1, c1, h1], [l2, c2, h2]) {
	const [r1, r2] = [(h1 * Math.PI) / 180, (h2 * Math.PI) / 180];
	return Math.hypot(
		l1 - l2,
		c1 * Math.cos(r1) - c2 * Math.cos(r2),
		c1 * Math.sin(r1) - c2 * Math.sin(r2)
	);
}
