/**
 * Generates src/lib/styles/extra/colors/hues.css, the twelve hue families:
 *
 *     bun run generate:hues
 *
 * The values are solved, not picked, so never hand-edit the CSS:
 * palette-ledger.test.js fails when the two disagree. Each family holds one
 * OKLCH hue, and each stop the WCAG luminance of the same eigengrau stop, so
 * eigengrau's contrast table is every family's. Chroma is the gamut's most from
 * 300 to 950 and at most 0.6 x (1 - L) from 50 to 200, so surfaces stay paper.
 * sRGB and Display P3 are each solved to that luminance, not left to the
 * browser, because clipping moves luminance. See
 * docs/decisions/2026-10-11-hue-families.md.
 */

import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export const HUES = [30, 60, 90, 120, 135, 150, 165, 195, 225, 255, 300, 345];
export const STOPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
const PALE_STOPS = new Set([50, 100, 200]);
const TINT_SLOPE = 0.6;

/** The stops a role's text uses (300 dark, 600 light) and the vivid middle. */
export const MEANINGFUL_STOPS = [300, 500, 600];
/** OKLab ΔE of a just-noticeable difference. */
export const JND = 0.02;

const OUTPUT = new URL('../src/lib/styles/extra/colors/hues.css', import.meta.url);
const EIGENGRAU = new URL('../src/lib/styles/extra/colors/eigengrau.css', import.meta.url);

// Colours travel as extended linear sRGB, which carries Display P3 too
// (components outside 0–1), so luminance and OKLab need no second code path.

const multiply = (matrix, vector) =>
	matrix.map((row) => row.reduce((sum, weight, i) => sum + weight * vector[i], 0));

function invert([[a, b, c], [d, e, f], [g, h, i]]) {
	const cofactors = [
		[e * i - f * h, -(b * i - c * h), b * f - c * e],
		[-(d * i - f * g), a * i - c * g, -(a * f - c * d)],
		[d * h - e * g, -(a * h - b * g), a * e - b * d]
	];
	const determinant = a * cofactors[0][0] + b * cofactors[1][0] + c * cofactors[2][0];
	return cofactors.map((row) => row.map((value) => value / determinant));
}

const SRGB_TO_XYZ = [
	[0.4123908, 0.3575843, 0.1804808],
	[0.212639, 0.7151687, 0.0721923],
	[0.0193308, 0.1191948, 0.9505322]
];
const P3_TO_XYZ = [
	[0.4865709, 0.2656677, 0.1982173],
	[0.2289746, 0.6917385, 0.0792869],
	[0, 0.0451134, 1.0439444]
];
const XYZ_TO_P3 = invert(P3_TO_XYZ);

/** OKLCH (L 0–1, C, H in degrees) to extended linear sRGB (Ottosson's matrices). */
export function oklchToLinearSrgb([lightness, chroma, hue]) {
	const a = chroma * Math.cos((hue * Math.PI) / 180);
	const b = chroma * Math.sin((hue * Math.PI) / 180);
	const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
	const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
	const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;
	return [
		4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
		-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
		-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s
	];
}

export const luminance = (oklch) => {
	const [r, g, b] = oklchToLinearSrgb(oklch);
	return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const within = (channels, tolerance = 1e-7) =>
	channels.every((value) => value >= -tolerance && value <= 1 + tolerance);

export const GAMUTS = {
	srgb: (oklch) => within(oklchToLinearSrgb(oklch)),
	p3: (oklch) => within(multiply(XYZ_TO_P3, multiply(SRGB_TO_XYZ, oklchToLinearSrgb(oklch))))
};

/** Euclidean distance in OKLab between two OKLCH colours. */
export function oklabDistance([l1, c1, h1], [l2, c2, h2]) {
	const toAxes = (chroma, hue) => [
		chroma * Math.cos((hue * Math.PI) / 180),
		chroma * Math.sin((hue * Math.PI) / 180)
	];
	const [a1, b1] = toAxes(c1, h1);
	const [a2, b2] = toAxes(c2, h2);
	return Math.hypot(l1 - l2, a1 - a2, b1 - b2);
}

function maxChroma(gamut, lightness, hue) {
	let low = 0;
	let high = 0.5;
	for (let step = 0; step < 40; step++) {
		const middle = (low + high) / 2;
		if (GAMUTS[gamut]([lightness, middle, hue])) low = middle;
		else high = middle;
	}
	return low;
}

const chromaFor = (gamut, stop, lightness, hue) => {
	const most = maxChroma(gamut, lightness, hue);
	return PALE_STOPS.has(stop) ? Math.min(most, TINT_SLOPE * (1 - lightness)) : most;
};

/** The lightness at which this hue, at its chroma rule, has the target luminance. */
function solveStop(gamut, stop, hue, targetLuminance) {
	let low = 0;
	let high = 1;
	for (let step = 0; step < 50; step++) {
		const middle = (low + high) / 2;
		if (luminance([middle, chromaFor(gamut, stop, middle, hue), hue]) < targetLuminance) {
			low = middle;
		} else high = middle;
	}
	const lightness = (low + high) / 2;
	return [lightness, chromaFor(gamut, stop, lightness, hue), hue];
}

/** Round for the stylesheet, then pull chroma back inside the gamut if rounding pushed it out. */
function rounded(gamut, [lightness, chroma, hue]) {
	const l = Math.round(lightness * 1e5) / 1e5;
	let c = Math.floor(chroma * 1e4) / 1e4;
	while (c > 0 && !GAMUTS[gamut]([l, c, hue])) c = Math.round((c - 1e-4) * 1e4) / 1e4;
	return [l, c, hue];
}

/** Trailing zeros dropped, as Prettier writes numbers, so the output passes lint as written. */
const trim = (value, digits) => String(Number(value.toFixed(digits)));

export const format = ([lightness, chroma, hue]) =>
	`oklch(${trim(lightness * 100, 3)}% ${trim(chroma, 4)} ${hue})`;

/** Each eigengrau stop's luminance, from the palette's own OKLCH source. */
export function eigengrauLuminance(source = readFileSync(EIGENGRAU, 'utf8')) {
	const out = {};
	for (const match of source.matchAll(
		/--color-eigengrau-(\d+):\s*oklch\(([\d.]+)%\s+([\d.]+)\s+([\d.]+)\)/g
	)) {
		out[match[1]] = luminance([Number(match[2]) / 100, Number(match[3]), Number(match[4])]);
	}
	return out;
}

/** Every family at every stop, in both tiers: { [hue]: { [stop]: { srgb, p3 } } }. */
export function solvePalette(targets = eigengrauLuminance()) {
	const palette = {};
	for (const hue of HUES) {
		palette[hue] = {};
		for (const stop of STOPS) {
			palette[hue][stop] = {
				srgb: rounded('srgb', solveStop('srgb', stop, hue, targets[stop])),
				p3: rounded('p3', solveStop('p3', stop, hue, targets[stop]))
			};
		}
	}
	return palette;
}

const HEADER = `/**
 * ErgoUI Hues: twelve one-hue families on the 15° grid
 *
 * GENERATED by scripts/generate-hues.js; do not edit by hand. Change the script
 * and run \`bun run generate:hues\`. palette-ledger.test.js fails when this file
 * and the script disagree.
 *
 * Each family holds one OKLCH hue, and each stop has the WCAG luminance of the
 * same eigengrau stop, so every contrast ratio measured for eigengrau holds for
 * every family. 300-950 carry as much chroma as the gamut allows; 50-200 are
 * capped so surfaces stay paper. Display P3 values replace the sRGB ones where
 * the screen can show them, solved to the same luminance.
 *
 * Utilities: bg-ergo-hue-255-600, text-ergo-hue-30-300, ... Aliases for
 * hand-written CSS: var(--ergo-hue-255-600). The roles drawn from these
 * (--ergo-accent, --ergo-danger, --ergo-warning, --ergo-success, --ergo-info) live in
 * semantic.css. See docs/decisions/2026-10-11-hue-families.md.
 */
`;

export function renderHuesCss(palette = solvePalette()) {
	const name = (hue, stop) => `ergo-hue-${hue}-${stop}`;
	const theme = HUES.map((hue) =>
		STOPS.map((stop) => `\t--color-${name(hue, stop)}: ${format(palette[hue][stop].srgb)};`).join(
			'\n'
		)
	).join('\n\n');
	const aliases = HUES.map((hue) =>
		STOPS.map((stop) => `\t\t--${name(hue, stop)}: var(--color-${name(hue, stop)});`).join('\n')
	).join('\n\n');
	const wide = HUES.map((hue) =>
		STOPS.filter((stop) => format(palette[hue][stop].p3) !== format(palette[hue][stop].srgb))
			.map((stop) => `\t\t\t--color-${name(hue, stop)}: ${format(palette[hue][stop].p3)};`)
			.join('\n')
	)
		.filter(Boolean)
		.join('\n\n');

	return `${HEADER}
@theme {
${theme}
}

@layer base {
	:root,
	:host {
${aliases}
	}

	/* Wider colours where the screen has them, at the same luminance. Stops not
	   listed are identical in both tiers. */
	@media (color-gamut: p3) {
		:root,
		:host {
${wide}
		}
	}
}
`;
}

/** The closest pair of neighbouring families, in JNDs, at the stops that carry meaning. */
export function closestNeighbours(palette, tier) {
	let closest = Infinity;
	HUES.forEach((hue, i) => {
		const next = HUES[(i + 1) % HUES.length];
		const gap = Math.min(
			...MEANINGFUL_STOPS.map((stop) =>
				oklabDistance(palette[hue][stop][tier], palette[next][stop][tier])
			)
		);
		closest = Math.min(closest, gap / JND);
	});
	return closest;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
	const targets = eigengrauLuminance();
	const palette = solvePalette(targets);
	writeFileSync(OUTPUT, renderHuesCss(palette));

	let drift = 0;
	for (const hue of HUES) {
		for (const stop of STOPS) {
			for (const tier of ['srgb', 'p3']) {
				drift = Math.max(drift, Math.abs(luminance(palette[hue][stop][tier]) / targets[stop] - 1));
			}
		}
	}
	console.log(`wrote ${fileURLToPath(OUTPUT)}`);
	console.log(`largest luminance error after rounding: ${(drift * 100).toFixed(3)}%`);
	console.log(
		`closest neighbours: ${closestNeighbours(palette, 'p3').toFixed(2)} JND in P3, ` +
			`${closestNeighbours(palette, 'srgb').toFixed(2)} in sRGB`
	);
}
