/**
 * Contract tests for the experimental parts: the palettes' pages, the
 * experimental components and their spec pages. Cut from contracts.test.js,
 * whose helpers below are copies. Outside the default run: ERGO_EXPERIMENTAL=1
 * runs it.
 */

import { expect, test } from '@playwright/test';
import { rgb as contrastRgb } from 'wcag-contrast';
import { VIEWPORTS, waitForStyleSettle } from '../fixtures.js';

/**
 * Composites a (possibly translucent) CSS colour over a backdrop on a canvas,
 * so the browser parses every colour syntax: computed styles return
 * `color(srgb … / 0.3)` for color-mix(), not only rgba().
 * @returns {string} browser-side function source
 */
const COMPOSITE_FN = `
	function composite(fgCss, bgCss) {
		const c = document.createElement('canvas');
		c.width = c.height = 1;
		const ctx = c.getContext('2d');
		ctx.fillStyle = bgCss;
		ctx.fillRect(0, 0, 1, 1);
		ctx.fillStyle = fgCss;
		ctx.fillRect(0, 0, 1, 1);
		return Array.from(ctx.getImageData(0, 0, 1, 1).data).slice(0, 3);
	}
	function backdropOf(el) {
		let node = el.parentElement;
		while (node) {
			const bg = getComputedStyle(node).backgroundColor;
			if (bg && bg !== 'transparent' && !/,\\s*0\\)$/.test(bg) && !/\\/\\s*0\\)$/.test(bg)) return bg;
			node = node.parentElement;
		}
		return 'rgb(255, 255, 255)';
	}
`;

/** The px a whole-line position may miss by: WebKit lays out in 1/64px, per block. */
const lineTolerance = (browserName, blocks) => 0.125 + (browserName === 'webkit' ? blocks / 64 : 0);

/** Each of `ys` that is not a whole number of `line`s, described for a failure. */
const offTheLines = (ys, line, tolerance) =>
	ys
		.filter(({ y }) => Math.abs(y / line - Math.round(y / line)) * line > tolerance)
		.map(({ name, y }) => `${name}: ${y.toFixed(3)}px is ${(y / line).toFixed(3)} lines`);

/**
 * Removes any data-theme and the docs' theme preset from <html>, so the
 * contracts measure the library's OS-following root rather than the docs'.
 */
async function unpinDocsTheme(page) {
	await page.evaluate(() => {
		document.documentElement.removeAttribute('data-theme');
		document.documentElement.removeAttribute('data-ergo-theme');
	});
	await waitForStyleSettle(page);
}

const SURFACES = ['--ergo-surface', '--ergo-surface-raised', '--ergo-surface-sunken'];

/**
 * Resolve tokens inside a given scheme context, as sRGB triples.
 * `theme` is null (inherit :root), 'light' or 'dark'.
 */
const RESOLVE_FN = `
	function resolveTokens(names, theme) {
		const host = document.createElement('div');
		if (theme) host.setAttribute('data-theme', theme);
		document.body.appendChild(host);
		const probe = document.createElement('div');
		host.appendChild(probe);
		const cs = getComputedStyle(probe);
		const out = {};
		for (const name of names) {
			const raw = cs.getPropertyValue(name).trim();
			out[name] = { raw, rgb: raw ? toRgb(raw) : null };
		}
		host.remove();
		return out;
	}
	function toRgb(css) {
		const c = document.createElement('canvas');
		c.width = c.height = 1;
		const ctx = c.getContext('2d');
		// A value the browser cannot parse leaves the previous fillStyle in
		// place, which would silently produce black. Set a sentinel first and
		// treat "unchanged" as unparseable.
		ctx.fillStyle = '#123456';
		ctx.fillStyle = css;
		if (ctx.fillStyle === '#123456') return null;
		ctx.fillRect(0, 0, 1, 1);
		return Array.from(ctx.getImageData(0, 0, 1, 1).data).slice(0, 3);
	}
`;

/** Every edge, in both directions, and the physical side each should rest on. */
const DRAWER_CASES = [
	{ dir: 'ltr', modifier: '', side: 'right' },
	{ dir: 'ltr', modifier: 'ergo-drawer--start', side: 'left' },
	{ dir: 'ltr', modifier: 'ergo-drawer--bottom', side: 'bottom' },
	{ dir: 'rtl', modifier: '', side: 'left' },
	{ dir: 'rtl', modifier: 'ergo-drawer--start', side: 'right' },
	{ dir: 'rtl', modifier: 'ergo-drawer--bottom', side: 'bottom' }
];

const caseName = (c) => `${c.dir} ${c.modifier || 'ergo-drawer'}`;

/**
 * Browser-side: opens a drawer for each case inside a host with that
 * direction, runs `read(drawer, case)` on it while it is open, and closes it.
 */
const DRAWER_FN = `
	function eachDrawer(cases, { style = '', body = '<p>Body.</p>', theme = null } = {}, read) {
		return cases.map((c) => {
			const host = document.createElement('div');
			host.dir = c.dir;
			if (theme) host.setAttribute('data-theme', theme);
			document.body.appendChild(host);
			const drawer = document.createElement('dialog');
			drawer.className = ('ergo-drawer ' + c.modifier).trim();
			drawer.setAttribute('aria-label', 'Probe');
			drawer.setAttribute('style', style);
			drawer.innerHTML =
				'<header class="ergo-dialog-header"><h2 class="ergo-dialog-title">Title</h2></header>' +
				'<div class="ergo-dialog-body">' + body + '</div>';
			host.appendChild(drawer);
			drawer.showModal();
			const result = { ...c, ...read(drawer, c) };
			drawer.close();
			host.remove();
			return result;
		});
	}
	function touchMin() {
		const probe = document.createElement('div');
		probe.style.width = 'var(--ergo-touch-min)';
		document.body.appendChild(probe);
		const px = probe.getBoundingClientRect().width;
		probe.remove();
		return px;
	}
`;

/** Lays `html` into a light region at the top of the page and returns a locator for it. */
async function layIn(page, html, { width = '60rem', id = 'probe' } = {}) {
	await page.evaluate(
		({ html, width, id }) => {
			document.getElementById(id)?.remove();
			const host = document.createElement('div');
			host.id = id;
			host.setAttribute('data-theme', 'light');
			host.style.cssText = `display: flow-root; width: ${width}; padding: 0 2rem`;
			host.innerHTML = html;
			document.body.prepend(host);
		},
		{ html, width, id }
	);
	return page.locator(`#${id}`);
}

/**
 * Screenshots an element and decodes it in the page, as the backdrop test in
 * eigengrau.test.js does, so a test can read pixels with no image library.
 * Returns `at(x, y)` as an [r, g, b] triple, and the size.
 */
async function pixelsOf(page, locator) {
	const png = (await locator.screenshot({ animations: 'disabled' })).toString('base64');
	const { width, height, data } = await page.evaluate(async (encoded) => {
		const img = new Image();
		img.src = `data:image/png;base64,${encoded}`;
		await img.decode();
		const canvas = Object.assign(document.createElement('canvas'), {
			width: img.width,
			height: img.height
		});
		const ctx = canvas.getContext('2d');
		ctx.drawImage(img, 0, 0);
		return {
			width: img.width,
			height: img.height,
			data: Array.from(ctx.getImageData(0, 0, img.width, img.height).data)
		};
	}, png);
	const at = (x, y) => {
		const i = (Math.round(y) * width + Math.round(x)) * 4;
		return data.slice(i, i + 3);
	};
	return { width, height, at };
}

const differs = (a, b) => a.some((channel, i) => Math.abs(channel - b[i]) > 8);

test.describe('Contract: palette', () => {
	// The spec page hardcodes all 11 hex values, and nothing keeps them in step
	// with the OKLCH source in colors/eigengrau.css.
	test('spec page hexes match the OKLCH source', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.desktop);
		await page.goto('/docs/extra/colors/eigengrau', { waitUntil: 'networkidle' });
		await waitForStyleSettle(page);

		const { drift, compared } = await page.evaluate(() => {
			const toRgb = (css) => {
				const c = document.createElement('canvas');
				c.width = c.height = 1;
				const ctx = c.getContext('2d');
				ctx.fillStyle = css;
				ctx.fillRect(0, 0, 1, 1);
				return Array.from(ctx.getImageData(0, 0, 1, 1).data).slice(0, 3);
			};
			const out = [];
			let compared = 0;
			for (const el of document.querySelectorAll('[data-testid^="swatch-"]')) {
				const stop = el.dataset.testid.replace('swatch-', '');
				const labelled = el.textContent.match(/#[0-9a-f]{6}/i)?.[0];
				if (!labelled) continue;
				compared++;
				const rendered = toRgb(getComputedStyle(el).backgroundColor);
				const claimed = toRgb(labelled);
				// Allow 1/255 for OKLCH → sRGB rounding.
				if (rendered.some((v, i) => Math.abs(v - claimed[i]) > 1)) {
					out.push({ stop, labelled, rendered: `rgb(${rendered.join(',')})` });
				}
			}
			return { drift: out, compared };
		});

		// Without this the test passes when the page renders no swatches at all.
		expect(compared, 'precondition: every stop is labelled with a hex to compare').toBe(11);

		expect(
			drift,
			`the spec page's hex labels have drifted from colors/eigengrau.css: ` +
				JSON.stringify(drift, null, 2)
		).toEqual([]);
	});

	// --ergo-surface is eigengrau-50 and --ergo-surface-sunken eigengrau-100 in
	// light. Both must read as light surfaces, and as distinct ones.
	test('neutral ramp has a usable light end', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.desktop);
		await page.goto('/docs/extra/colors/eigengrau', { waitUntil: 'networkidle' });
		await waitForStyleSettle(page);

		const stops = await page.evaluate(() => {
			const toRgb = (css) => {
				const c = document.createElement('canvas');
				c.width = c.height = 1;
				const ctx = c.getContext('2d');
				ctx.fillStyle = css;
				ctx.fillRect(0, 0, 1, 1);
				return Array.from(ctx.getImageData(0, 0, 1, 1).data).slice(0, 3);
			};
			const read = (stop) =>
				toRgb(
					getComputedStyle(document.querySelector(`[data-testid="swatch-${stop}"]`)).backgroundColor
				);
			return { s50: read('50'), s100: read('100') };
		});

		const vsWhite = contrastRgb(stops.s50, [255, 255, 255]);
		expect(
			vsWhite,
			`eigengrau-50 is ${vsWhite.toFixed(2)}:1 against white — too dark to serve as a ` +
				`page surface. The ramp has no near-white stop.`
		).toBeLessThan(1.2);

		const separation = contrastRgb(stops.s50, stops.s100);
		expect(
			separation,
			`eigengrau-50 and -100 are ${separation.toFixed(2)}:1 apart — surface and ` +
				`surface-sunken would be indistinguishable.`
		).toBeGreaterThan(1.05);
	});
});

/*
 * The hue families (hues.css), read from the built stylesheet rather than from
 * pixels: the P3 tier applies only on a wide-gamut screen, which no test
 * browser can be told it has, and an sRGB canvas would clip it. So both tiers
 * are checked as declared, and one test checks which tier is in effect. The
 * colour maths is written out here, not imported from the generator, so a
 * mistake there cannot pass by agreeing with itself.
 * See docs/decisions/2026-10-11-hue-families.md.
 */

/** OKLCH (L 0–1) to linear sRGB, components unclamped; CSS Color 4 sample code. */
function oklchToLinear([lightness, chroma, hue]) {
	const radians = (hue * Math.PI) / 180;
	const [a, b] = [chroma * Math.cos(radians), chroma * Math.sin(radians)];
	const [l, m, s] = [
		lightness + 0.3963377774 * a + 0.2158037573 * b,
		lightness - 0.1055613458 * a - 0.0638541728 * b,
		lightness - 0.0894841775 * a - 1.291485548 * b
	].map((value) => value ** 3);
	return [
		4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
		-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
		-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s
	];
}

/** Linear sRGB to linear Display P3, through XYZ (CSS Color 4 matrices, D65). */
function linearSrgbToP3([r, g, b]) {
	const x = 0.4123907993 * r + 0.3575843394 * g + 0.1804807884 * b;
	const y = 0.2126390059 * r + 0.7151686788 * g + 0.0721923154 * b;
	const z = 0.0193308187 * r + 0.1191947798 * g + 0.9505321522 * b;
	return [
		2.4934969119 * x - 0.9313836179 * y - 0.4027107845 * z,
		-0.8294889696 * x + 1.7626640603 * y + 0.0236246858 * z,
		0.0358458302 * x - 0.0761723893 * y + 0.956884524 * z
	];
}

const hueLuminance = (oklch) => {
	const [r, g, b] = oklchToLinear(oklch);
	return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const insideUnit = (channels) => channels.every((value) => value >= -1e-4 && value <= 1 + 1e-4);

/** Parse `oklch(47.681% 0.1912 30)` in any spelling the build may emit. */
function parseOklch(text) {
	const match = text.match(/oklch\(\s*([\d.]+)(%?)\s+([\d.]+)\s+([\d.]+)\s*\)/);
	if (!match) return null;
	return [Number(match[1]) / (match[2] ? 100 : 1), Number(match[3]), Number(match[4])];
}

const HUE_STOPS = ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'];
const PALE_HUE_STOPS = ['50', '100', '200'];
/** The stops that carry text (300 dark, 600 light) and the vivid middle. */
const MEANINGFUL_HUE_STOPS = ['300', '500', '600'];
const OKLAB_JND = 0.02;

/**
 * Every --color-eigengrau-* and --color-ergo-hue-* declaration in the built CSS,
 * split by whether it sits inside @media (color-gamut: p3).
 */
async function declaredPalette(page) {
	return page.evaluate(() => {
		const out = { base: {}, wide: {} };
		const walk = (rules, wide) => {
			for (const rule of rules) {
				const inWide = wide || /color-gamut:\s*p3/.test(rule.conditionText ?? '');
				if (rule.style) {
					for (let i = 0; i < rule.style.length; i++) {
						const name = rule.style[i];
						if (/^--color-(eigengrau|ergo-hue)-/.test(name)) {
							out[inWide ? 'wide' : 'base'][name] = rule.style.getPropertyValue(name).trim();
						}
					}
				}
				if (rule.cssRules) walk(rule.cssRules, inWide);
			}
		};
		for (const sheet of document.styleSheets) {
			try {
				walk(sheet.cssRules, false);
			} catch {
				// A cross-origin sheet; the library is never one.
			}
		}
		return out;
	});
}

/** { families: { [hue]: { [stop]: { base, wide } } }, eigengrau: { [stop]: oklch } } */
function paletteFrom(declared) {
	const families = {};
	const eigengrau = {};
	for (const [name, value] of Object.entries(declared.base)) {
		const grey = name.match(/^--color-eigengrau-(\d+)$/);
		if (grey) eigengrau[grey[1]] = parseOklch(value);
		const family = name.match(/^--color-ergo-hue-(\d+)-(\d+)$/);
		if (family) {
			const [, hue, stop] = family;
			families[hue] ??= {};
			const base = parseOklch(value);
			const wide = declared.wide[name] ? parseOklch(declared.wide[name]) : base;
			families[hue][stop] = { base, wide };
		}
	}
	return { families, eigengrau };
}

test.describe('Contract: hue families', () => {
	/** @type {ReturnType<typeof paletteFrom>} */
	let palette;

	test.beforeEach(async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.desktop);
		await page.goto('/docs/extra/colors/hues', { waitUntil: 'networkidle' });
		await waitForStyleSettle(page);
		palette = paletteFrom(await declaredPalette(page));
	});

	test('twelve families of eleven stops, each holding one hue on the 15° grid', () => {
		const hues = Object.keys(palette.families).map(Number);
		expect(hues.length, 'the build should declare twelve families').toBe(12);
		for (const hue of hues) {
			expect(hue % 15, `hue ${hue} is off the 15° grid`).toBe(0);
			const family = palette.families[hue];
			expect(Object.keys(family).sort(), `hue ${hue} stops`).toEqual([...HUE_STOPS].sort());
			for (const stop of HUE_STOPS) {
				for (const tier of ['base', 'wide']) {
					expect(family[stop][tier], `hue ${hue}-${stop} (${tier}) parses`).not.toBeNull();
					expect(
						family[stop][tier][2],
						`ergo-hue-${hue}-${stop} (${tier}) drifts off its family's hue`
					).toBe(hue);
				}
			}
		}
	});

	// The claim that makes one contrast table cover the palette.
	test('every stop has the luminance of the same eigengrau stop, in both tiers', () => {
		expect(Object.keys(palette.eigengrau).length, 'precondition: eigengrau is declared').toBe(11);
		const off = [];
		for (const [hue, family] of Object.entries(palette.families)) {
			for (const stop of HUE_STOPS) {
				const target = hueLuminance(palette.eigengrau[stop]);
				for (const tier of ['base', 'wide']) {
					const error = Math.abs(hueLuminance(family[stop][tier]) / target - 1);
					if (error > 0.005)
						off.push(`ergo-hue-${hue}-${stop} (${tier}): ${(error * 100).toFixed(2)}%`);
				}
			}
		}
		expect(
			off,
			'These stops are more than 0.5% off eigengrau luminance, so eigengrau contrast no ' +
				'longer holds for them. Regenerate with `bun run generate:hues`:\n  ' +
				off.join('\n  ')
		).toEqual([]);
	});

	// A colour outside the screen's gamut is clipped by the browser, and clipping
	// moves luminance: the contrast claim would hold on paper and not on screen.
	test('the sRGB values are inside sRGB, and the P3 values inside P3', () => {
		const outside = [];
		for (const [hue, family] of Object.entries(palette.families)) {
			for (const stop of HUE_STOPS) {
				if (!insideUnit(oklchToLinear(family[stop].base)))
					outside.push(`ergo-hue-${hue}-${stop} (sRGB)`);
				if (!insideUnit(linearSrgbToP3(oklchToLinear(family[stop].wide))))
					outside.push(`ergo-hue-${hue}-${stop} (P3)`);
			}
		}
		expect(outside, 'out of gamut:\n  ' + outside.join('\n  ')).toEqual([]);
	});

	test('the pale stops stay paper: chroma at most 0.6 × (1 − L)', () => {
		const loud = [];
		for (const [hue, family] of Object.entries(palette.families)) {
			for (const stop of PALE_HUE_STOPS) {
				for (const tier of ['base', 'wide']) {
					const [lightness, chroma] = family[stop][tier];
					if (chroma > 0.6 * (1 - lightness) + 1e-4)
						loud.push(`ergo-hue-${hue}-${stop} (${tier}): C ${chroma} at L ${lightness}`);
				}
			}
		}
		expect(
			loud,
			'50–200 are the stops used as surfaces and alert backgrounds:\n  ' + loud.join('\n  ')
		).toEqual([]);
	});

	/*
	 * Neighbouring families must stay distinguishable at the stops that carry
	 * text. The generator measured 2.25 JND in P3 and 1.69 in sRGB; these floors
	 * sit just under, so a regenerated palette that loses distinctness fails here.
	 */
	for (const [tier, floor] of [
		['wide', 2.2],
		['base', 1.6]
	]) {
		test(`neighbouring families stay at least ${floor} JND apart (${tier === 'wide' ? 'P3' : 'sRGB'})`, () => {
			const hues = Object.keys(palette.families)
				.map(Number)
				.sort((a, b) => a - b);
			const close = [];
			hues.forEach((hue, i) => {
				const next = hues[(i + 1) % hues.length];
				const gap =
					Math.min(
						...MEANINGFUL_HUE_STOPS.map((stop) => {
							const [l1, c1, h1] = palette.families[hue][stop][tier];
							const [l2, c2, h2] = palette.families[next][stop][tier];
							const r1 = (h1 * Math.PI) / 180;
							const r2 = (h2 * Math.PI) / 180;
							return Math.hypot(
								l1 - l2,
								c1 * Math.cos(r1) - c2 * Math.cos(r2),
								c1 * Math.sin(r1) - c2 * Math.sin(r2)
							);
						})
					) / OKLAB_JND;
				if (gap < floor) close.push(`${hue}° → ${next}°: ${gap.toFixed(2)} JND`);
			});
			expect(close, 'neighbours closer than the floor:\n  ' + close.join('\n  ')).toEqual([]);
		});
	}

	test('the tier in effect is the one the screen can show', async ({ page }) => {
		const result = await page.evaluate(() => ({
			wide: matchMedia('(color-gamut: p3)').matches,
			alias: getComputedStyle(document.documentElement)
				.getPropertyValue('--ergo-hue-255-600')
				.trim()
		}));
		const expected = palette.families[255]['600'][result.wide ? 'wide' : 'base'];
		expect(parseOklch(result.alias), 'the alias resolves to an oklch() value').not.toBeNull();
		expect(
			parseOklch(result.alias),
			`with color-gamut ${result.wide ? 'p3' : 'srgb'}, --ergo-hue-255-600 should carry that tier`
		).toEqual(expected);
	});
});

test.describe('Contract: dialog', () => {
	// showModal() supplies the role and no name, so an unnamed dialog is
	// announced only as "dialog". axe cannot see this: a closed <dialog> is
	// display: none, and its subtree is skipped.
	test('every dialog on the spec page has an accessible name', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.desktop);
		await page.goto('/docs/extra/components/dialog', { waitUntil: 'networkidle' });
		await waitForStyleSettle(page);

		const unnamed = await page.evaluate(() => {
			const dialogs = Array.from(document.querySelectorAll('dialog.ergo-dialog'));
			return {
				total: dialogs.length,
				bad: dialogs
					.filter((d) => {
						if (d.getAttribute('aria-label')?.trim()) return false;
						const ref = d.getAttribute('aria-labelledby');
						if (!ref) return true;
						// A dangling aria-labelledby names nothing, and looks
						// correct in the markup.
						return !ref.split(/\s+/).some((id) => document.getElementById(id)?.textContent?.trim());
					})
					.map((d) => d.id || d.className)
			};
		});

		expect(unnamed.total, 'precondition: the spec page renders dialogs to check').toBeGreaterThan(
			0
		);
		expect(
			unnamed.bad,
			'dialogs with no accessible name — aria-labelledby pointing at the ' +
				'ergo-dialog-title, or aria-label when there is no visible title'
		).toEqual([]);
	});

	// dialog[open] also matches show(), a non-modal dialog: locking the page
	// behind one freezes scrolling with no visible cause.
	test('a non-modal dialog does not lock page scroll', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.desktop);
		await page.goto('/docs/extra/components/dialog', { waitUntil: 'networkidle' });
		await waitForStyleSettle(page);

		const result = await page.evaluate(async () => {
			const d = document.createElement('dialog');
			d.textContent = 'non-modal';
			document.body.appendChild(d);
			d.show(); // NOT showModal
			await new Promise((r) => requestAnimationFrame(r));
			const out = {
				isModal: d.matches(':modal'),
				hasOpenAttr: d.hasAttribute('open'),
				overflow: getComputedStyle(document.documentElement).overflow
			};
			d.close();
			d.remove();
			return out;
		});

		// Preconditions: a non-modal dialog that still carries [open], which a
		// `:has(dialog[open])` lock would catch.
		expect(result.isModal, 'precondition: show() must not produce a modal').toBe(false);
		expect(result.hasOpenAttr, 'precondition: show() still sets [open]').toBe(true);

		expect(result.overflow, 'a non-modal dialog must leave the page scrollable').not.toBe('hidden');
	});

	test('a modal dialog locks scroll and reserves the scrollbar gutter', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.desktop);
		await page.goto('/docs/extra/components/dialog', { waitUntil: 'networkidle' });
		await waitForStyleSettle(page);

		await page.getByRole('button', { name: 'Open structured dialog' }).click();
		await expect(page.locator('#dialog-structured')).toBeVisible();

		const locked = await page.evaluate(() => {
			const s = getComputedStyle(document.documentElement);
			return { overflow: s.overflow, gutter: s.scrollbarGutter };
		});

		expect(locked.overflow).toBe('hidden');
		// Without the gutter, removing the scrollbar shifts the page sideways as the
		// dialog appears. Headless Chromium on macOS has zero-width overlay
		// scrollbars, so this is asserted as a declaration rather than measured.
		expect(locked.gutter).toBe('stable');
	});

	// .ergo-dialog escapes the base `dialog` cap at --ergo-line-width. The
	// request is sized from the line, so it stays above it whatever the line
	// becomes, and laid on the spec page, which carries the element units whose
	// cap it must escape.
	test('--ergo-dialog-width is honoured above --ergo-line-width', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.desktop);
		await page.goto('/docs/extra/components/dialog', { waitUntil: 'networkidle' });
		await waitForStyleSettle(page);

		const measured = await page.evaluate(() => {
			const dialog = document.createElement('dialog');
			dialog.className = 'ergo-dialog';
			dialog.setAttribute('aria-label', 'Wider than the line');
			dialog.style.setProperty('--ergo-dialog-width', 'calc(var(--ergo-line-width) + 4rem)');
			// Resolved by laying each width on a probe, not by parsing it.
			const probe = (width) => {
				const el = document.createElement('div');
				el.style.cssText = `position: absolute; width: ${width}`;
				dialog.append(el);
				return el;
			};
			const requested = probe('var(--ergo-dialog-width)');
			const line = probe('var(--ergo-line-width)');
			document.body.append(dialog);
			dialog.showModal();
			const out = {
				// Computed widths, not getBoundingClientRect: the enter transition
				// scales the dialog, and a rect read mid-flight reports ~2% narrow,
				// which reads like a max-width cap. A computed width already has
				// max-width resolved into it.
				rendered: parseFloat(getComputedStyle(dialog).width),
				requestedPx: parseFloat(getComputedStyle(requested).width),
				lineWidthPx: parseFloat(getComputedStyle(line).width),
				viewport: window.innerWidth
			};
			dialog.close();
			dialog.remove();
			return out;
		});

		// Preconditions: the request must exceed the line and still fit in 90dvw.
		expect(
			measured.requestedPx,
			'precondition: the fixture must request more than --ergo-line-width'
		).toBeGreaterThan(measured.lineWidthPx);
		expect(
			measured.requestedPx,
			'precondition: the request must fit in 90dvw, or 90dvw is what is being measured'
		).toBeLessThanOrEqual(measured.viewport * 0.9);

		expect(
			measured.rendered,
			`requested ${measured.requestedPx}px but rendered ${measured.rendered}px — ` +
				`the base dialog max-width is still capping it at --ergo-line-width`
		).toBeCloseTo(measured.requestedPx, 0);
	});

	/*
	 * Forced colours removes a dialog's shadow and paints its background in
	 * Canvas, the page's colour, while the backdrop keeps its alpha, so nothing
	 * separates page from dialog. A transparent border draws nothing normally,
	 * and forced colours repaints it in CanvasText.
	 */
	test('a modal dialog keeps its edge under forced colours', async ({ page, browserName }) => {
		test.skip(
			browserName !== 'chromium',
			'WebKit matches the media query without forcing colours; see the focus contract'
		);
		await page.setViewportSize(VIEWPORTS.desktop);
		await page.goto('/docs/extra/components/dialog', { waitUntil: 'networkidle' });
		await waitForStyleSettle(page);

		const edge = () =>
			page.locator('#dialog-structured').evaluate((el) => {
				const cs = getComputedStyle(el);
				return {
					style: cs.borderTopStyle,
					width: parseFloat(cs.borderTopWidth),
					color: cs.borderTopColor,
					background: cs.backgroundColor
				};
			});

		await page.getByRole('button', { name: 'Open structured dialog' }).click();
		await expect(page.locator('#dialog-structured')).toBeVisible();
		const normal = await edge();
		expect(
			normal.style === 'none' || /rgba\(0, 0, 0, 0\)|transparent/.test(normal.color),
			`in normal colours the edge must draw nothing, and it draws ${normal.color}`
		).toBe(true);

		await page.emulateMedia({ forcedColors: 'active' });
		await waitForStyleSettle(page);
		expect(
			await page.evaluate(() => matchMedia('(forced-colors: active)').matches),
			'precondition: forced colours must be active'
		).toBe(true);

		const forced = await edge();
		expect(forced.style, 'under forced colours the dialog has no border to repaint').toBe('solid');
		expect(forced.width).toBeGreaterThanOrEqual(1);
		const rgb = (css) =>
			css
				.match(/[\d.]+/g)
				.slice(0, 3)
				.map(Number);
		expect(
			contrastRgb(rgb(forced.color), rgb(forced.background)),
			'the repainted edge must stand off the dialog'
		).toBeGreaterThanOrEqual(3);
	});
});

/*
 * Element defaults: element-coverage.test.js proves the rules reach the
 * browser, these prove they work. The docs had no img, video, ins or tfoot for
 * a snapshot to notice.
 */

test.describe('Contract: ergo-nav-list', () => {
	/*
	 * Nesting indents the label, not the box. Padding on the nested <ul> shrinks
	 * the hit area once per level, so the deepest and most numerous items would
	 * be the smallest targets.
	 */
	test('nested items indent their label without shrinking the target', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.laptop);
		await page.goto('/docs/extra/components/nav-list');
		await waitForStyleSettle(page);

		const measured = await page.evaluate(() => {
			const root = document.querySelector('[data-testid="nav-list-nested"]');
			const read = (el) => {
				const r = el.getBoundingClientRect();
				return {
					left: r.left,
					right: r.right,
					inset: parseFloat(getComputedStyle(el).paddingInlineStart)
				};
			};
			return {
				outer: read(root.querySelector('li > a')),
				inner: read(root.querySelector('li ul li > a')),
				deepest: read(root.querySelector('li ul li ul li > a'))
			};
		});

		// The label steps inward once per level...
		expect(measured.inner.inset).toBeGreaterThan(measured.outer.inset);
		expect(measured.deepest.inset).toBeGreaterThan(measured.inner.inset);

		// ...while the target keeps both edges, so its width never shrinks.
		expect(measured.inner.left).toBeCloseTo(measured.outer.left, 0);
		expect(measured.inner.right).toBeCloseTo(measured.outer.right, 0);
		expect(measured.deepest.left).toBeCloseTo(measured.outer.left, 0);
	});

	test('the current item is marked by more than colour', async ({ page }) => {
		await page.goto('/docs/extra/components/nav-list');
		await waitForStyleSettle(page);

		const compared = await page.evaluate(() => {
			const root = document.querySelector('[data-testid="nav-list-current"]');
			const current = root.querySelector('[aria-current="page"]');
			const other = root.querySelector('a:not([aria-current])');
			const read = (el) => {
				const s = getComputedStyle(el);
				return { weight: s.fontWeight, bar: s.borderInlineStartColor };
			};
			return { current: read(current), other: read(other) };
		});

		/*
		 * Two channels besides hue: weight, which survives any colour treatment,
		 * and the start-edge bar, present or absent. A background tint alone would
		 * fail WCAG 1.4.1 for anyone who cannot separate it from the surface.
		 */
		expect(compared.current.weight).not.toBe(compared.other.weight);
		expect(compared.current.bar).not.toBe(compared.other.bar);
		expect(compared.other.bar, 'inactive items must show no bar').toMatch(
			/transparent|,\s*0\)|\/\s*0\)/
		);
	});

	test('links carry no resting underline but regain one on hover', async ({ page }) => {
		await page.goto('/docs/extra/components/nav-list');
		await waitForStyleSettle(page);

		const link = page.locator('[data-testid="nav-list"] a').first();
		const resting = await link.evaluate((el) => getComputedStyle(el).textDecorationLine);
		await link.hover();
		const hovered = await link.evaluate((el) => getComputedStyle(el).textDecorationLine);

		expect(resting, 'inside a nav landmark the layout carries the affordance').toBe('none');
		expect(hovered, 'the underline must return on interaction').toContain('underline');
	});
});

/*
 * tabs.test.js covers the behaviour in jsdom, which cannot tell whether the CSS
 * and the script agree in a real engine: that the selected tab looks selected,
 * a hidden panel is not rendered, and the tablist is one tab stop.
 */
test.describe('Contract: ergo-tabs', () => {
	test.beforeEach(async ({ page }) => {
		await page.goto('/docs/extra/components/tabs');
		await waitForStyleSettle(page);
	});

	test('the tab that looks selected is the tab that is announced', async ({ page }) => {
		const compared = await page.evaluate(() => {
			const root = document.querySelector('[data-testid="tabs-automatic"]');
			const tabs = [...root.querySelectorAll('[role="tab"]')];
			const selected = tabs.find((t) => t.getAttribute('aria-selected') === 'true');
			const other = tabs.find((t) => t.getAttribute('aria-selected') === 'false');
			const read = (el) => {
				const s = getComputedStyle(el);
				return { weight: s.fontWeight, bar: s.borderBlockEndColor };
			};
			return { count: tabs.length, selected: read(selected), other: read(other) };
		});

		expect(compared.count).toBeGreaterThan(1);
		// Styled from aria-selected, so the two channels cannot drift apart.
		expect(compared.selected.weight).not.toBe(compared.other.weight);
		expect(compared.selected.bar).not.toBe(compared.other.bar);
		expect(compared.other.bar, 'unselected tabs must show no indicator').toMatch(
			/transparent|,\s*0\)|\/\s*0\)/
		);
	});

	/*
	 * `[hidden]` is declared in tabs.css: the UA rule loses to any `display` set
	 * on the panel, which would leave every panel on screen at once.
	 */
	test('an unselected panel is not rendered', async ({ page }) => {
		const displays = await page.evaluate(() => {
			const root = document.querySelector('[data-testid="tabs-automatic"]');
			return [...root.querySelectorAll('[role="tabpanel"]')].map((p) => ({
				hidden: p.hidden,
				display: getComputedStyle(p).display
			}));
		});

		expect(displays.filter((p) => !p.hidden)).toHaveLength(1);
		for (const panel of displays.filter((p) => p.hidden)) {
			expect(panel.display).toBe('none');
		}
	});

	test('the whole tablist is one tab stop', async ({ page }) => {
		const root = page.locator('[data-testid="tabs-automatic"]');
		await root.locator('[role="tab"]').first().focus();

		// Tab must leave the tablist entirely, not walk to the second tab.
		await page.keyboard.press('Tab');
		const stillInList = await page.evaluate(
			() => !!document.activeElement.closest('[data-testid="tabs-automatic"] [role="tablist"]')
		);
		expect(stillInList, 'Tab moved to another tab — roving tabindex is not applied').toBe(false);
	});

	test('arrow keys move selection in a real engine', async ({ page }) => {
		const root = page.locator('[data-testid="tabs-automatic"]');
		await root.locator('[role="tab"]').first().focus();
		await page.keyboard.press('ArrowRight');

		const state = await page.evaluate(() => {
			const tabs = [...document.querySelectorAll('[data-testid="tabs-automatic"] [role="tab"]')];
			return {
				focused: tabs.indexOf(document.activeElement),
				selected: tabs.findIndex((t) => t.getAttribute('aria-selected') === 'true')
			};
		});

		expect(state.focused).toBe(1);
		expect(state.selected, 'automatic activation: selection follows focus').toBe(1);
	});

	test('unenhanced markup carries no tab roles and hides nothing', async ({ page }) => {
		const state = await page.evaluate(() => {
			const root = document.querySelector('[data-testid="tabs-unenhanced"]');
			return {
				roles: root.querySelectorAll('[role="tab"], [role="tablist"], [role="tabpanel"]').length,
				visiblePanels: [...root.querySelectorAll('.ergo-tabs-panel')].filter(
					(p) => getComputedStyle(p).display !== 'none'
				).length
			};
		});

		// The control case: a role="tab" with no script behind it promises a
		// keyboard model the page does not implement.
		expect(state.roles).toBe(0);
		expect(state.visiblePanels).toBe(2);
	});

	test('tabs meet --ergo-touch-min', async ({ page }) => {
		const measured = await page.evaluate(() => {
			const probe = document.createElement('div');
			probe.style.cssText = 'position:absolute;visibility:hidden;height:var(--ergo-touch-min)';
			document.body.appendChild(probe);
			const min = probe.getBoundingClientRect().height;
			probe.remove();

			const heights = [
				...document.querySelectorAll('[data-testid="tabs-automatic"] [role="tab"]')
			].map((t) => t.getBoundingClientRect().height);
			return { min, heights };
		});

		expect(measured.min).toBeGreaterThanOrEqual(24);
		for (const height of measured.heights) expect(height).toBeGreaterThanOrEqual(measured.min);
	});
});

test.describe('Contract: ergo-drawer', () => {
	test.beforeEach(async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.mobile);
		await page.goto('/', { waitUntil: 'networkidle' });
		await waitForStyleSettle(page);
		await unpinDocsTheme(page);
		// The resting position, with no slide in flight.
		await page.emulateMedia({ reducedMotion: 'reduce' });
	});

	const geometry = (page, options = {}) =>
		page.evaluate(
			new Function(
				'args',
				`${DRAWER_FN}
				return eachDrawer(args.cases, args.options, (drawer) => {
					const r = drawer.getBoundingClientRect();
					const cs = getComputedStyle(drawer);
					return {
						left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width,
						viewport: { width: document.documentElement.clientWidth, height: innerHeight },
						touch: touchMin(),
						padding: {
							top: parseFloat(cs.paddingTop), right: parseFloat(cs.paddingRight),
							bottom: parseFloat(cs.paddingBottom), left: parseFloat(cs.paddingLeft)
						}
					};
				});`
			),
			{ cases: DRAWER_CASES, options }
		);

	test('each drawer rests against the edge it is named for, in either direction', async ({
		page
	}) => {
		for (const viewport of ['mobile', 'desktop']) {
			await page.setViewportSize(VIEWPORTS[viewport]);
			await waitForStyleSettle(page);
			for (const g of await geometry(page)) {
				const where = `${caseName(g)} at ${viewport}`;
				const { width, height } = g.viewport;
				if (g.side === 'bottom') {
					expect(g.bottom, `${where}: not on the bottom edge`).toBeCloseTo(height, 0);
					expect(
						g.left + g.right,
						`${where}: a sheet narrower than the screen is centred`
					).toBeCloseTo(width, 0);
				} else {
					expect(g.top, `${where}: not full height`).toBeCloseTo(0, 0);
					expect(g.bottom, `${where}: not full height`).toBeCloseTo(height, 0);
					if (g.side === 'right')
						expect(g.right, `${where}: not on the right`).toBeCloseTo(width, 0);
					else expect(g.left, `${where}: not on the left`).toBeCloseTo(0, 0);
				}
			}
		}
	});

	/*
	 * A strip of page always shows, at least one touch target wide: the reader
	 * sees they have not left the page, and with closedby="any" the strip closes
	 * the drawer. Asked to be larger than the screen, both kinds stop short.
	 */
	test('it never covers the whole screen', async ({ page }) => {
		const tall = '<p>Line.</p>'.repeat(200);
		for (const g of await geometry(page, { style: '--ergo-drawer-size: 200rem', body: tall })) {
			const { width, height } = g.viewport;
			const strip = g.side === 'bottom' ? g.top : width - g.width;
			expect(
				strip,
				`${caseName(g)}: ${strip}px of page left showing, under the ${g.touch}px touch target`
			).toBeGreaterThanOrEqual(g.touch - 0.5);
			if (g.side === 'bottom') expect(g.bottom).toBeCloseTo(height, 0);
		}
	});

	/*
	 * Each inset is a different value, so padding the wrong side cannot pass by
	 * coincidence. The side facing the page gets none, and the strip widens by the
	 * deeper notch. A side drawer's outer edge takes the deeper side inset: which
	 * side it meets depends on direction, and :dir() does not survive the build
	 * (drawer.css).
	 */
	test('safe-area insets pad the edges it meets, and not the one facing the page', async ({
		page
	}) => {
		const insets = { top: 11, right: 13, bottom: 17, left: 19 };
		await page.evaluate((insets) => {
			for (const [side, px] of Object.entries(insets)) {
				document.documentElement.style.setProperty(`--safe-area-inset-${side}`, `${px}px`);
			}
		}, insets);

		const meets = {
			right: ['top', 'right', 'bottom'],
			left: ['top', 'left', 'bottom'],
			bottom: ['left', 'right', 'bottom']
		};
		const sideInset = Math.max(insets.left, insets.right);
		for (const g of await geometry(page, { style: '--ergo-drawer-size: 200rem' })) {
			for (const side of ['top', 'right', 'bottom', 'left']) {
				const outer = g.side !== 'bottom' && side === g.side;
				const expected = !meets[g.side].includes(side) ? 0 : outer ? sideInset : insets[side];
				expect(g.padding[side], `${caseName(g)}: padding-${side}`).toBeCloseTo(expected, 1);
			}
			if (g.side !== 'bottom') {
				expect(
					g.viewport.width - g.width,
					`${caseName(g)}: the strip must clear the deeper side notch as well`
				).toBeGreaterThanOrEqual(g.touch + sideInset - 0.5);
			} else {
				expect(g.top, 'the sheet must stop short of the top notch too').toBeGreaterThanOrEqual(
					g.touch + insets.top - 0.5
				);
			}
		}
	});

	/*
	 * Every animation is held at its first frame on the way in and its last on
	 * the way out, and the box is measured there. So this does not care what
	 * slides it, and fails a drawer that rests on the right but arrives from the
	 * left, starts only partly off screen, or vanishes in place. Entry and exit
	 * are separate rules (@starting-style and the closed state), so each is held.
	 */
	test('it slides in from just past its own edge, and does not move under reduced motion', async ({
		page,
		browserName
	}) => {
		const slides = (motion) =>
			page.emulateMedia({ reducedMotion: motion }).then(() =>
				page.evaluate(
					new Function(
						'cases',
						`${DRAWER_FN}
						return eachDrawer(cases, {}, (drawer) => {
							const animations = drawer.getAnimations();
							animations.forEach((a) => { a.pause(); a.currentTime = 0; });
							const from = drawer.getBoundingClientRect();
							animations.forEach((a) => a.finish());
							const rest = drawer.getBoundingClientRect();
							// The exit, held a hair before its end: the closed state
							// is where it leaves to, and @starting-style plays no part.
							drawer.close();
							const exits = drawer.getAnimations();
							exits.forEach((a) => {
								a.pause();
								a.currentTime = a.effect.getComputedTiming().endTime - 0.01;
							});
							const to = drawer.getBoundingClientRect();
							exits.forEach((a) => a.finish());
							return {
								from: { left: from.left, right: from.right, top: from.top },
								rest: { left: rest.left, right: rest.right, top: rest.top },
								to: exits.length ? { left: to.left, right: to.right, top: to.top } : null,
								viewport: { width: document.documentElement.clientWidth, height: innerHeight }
							};
						});`
					),
					DRAWER_CASES
				)
			);

		for (const s of await slides('no-preference')) {
			const { width, height } = s.viewport;
			const offEdge = (box) =>
				!!box &&
				{
					right: box.left >= width - 1,
					left: box.right <= 1,
					bottom: box.top >= height - 1
				}[s.side];
			expect(
				offEdge(s.from),
				`${caseName(s)} arrives from ${JSON.stringify(s.from)}, not from just past the ${s.side} edge`
			).toBe(true);
			// WebKit has no `overlay` property, so a closed dialog leaves the top
			// layer at once and no exit runs; ergo-dialog closes the same way there.
			if (browserName === 'chromium') expect(s.to, `${caseName(s)}: no exit`).not.toBeNull();
			if (s.to) {
				expect(
					offEdge(s.to),
					`${caseName(s)} leaves to ${JSON.stringify(s.to)}, not to just past the ${s.side} edge`
				).toBe(true);
			}
		}

		for (const s of await slides('reduce')) {
			expect(s.from, `${caseName(s)} still moves under reduced motion`).toEqual(s.rest);
		}
	});

	/*
	 * The drawer clips its own overflow, so its rounded corners hold; that
	 * makes content the body cannot scroll unreachable rather than merely
	 * long. The body is the scroller and the header stays.
	 */
	test('a long body scrolls inside the drawer instead of being cut off', async ({ page }) => {
		const measured = await page.evaluate(
			new Function(
				'cases',
				`${DRAWER_FN}
				return eachDrawer(cases, { body: '<p>Line.</p>'.repeat(200) }, (drawer) => {
					const body = drawer.querySelector('.ergo-dialog-body');
					const header = drawer.querySelector('.ergo-dialog-header');
					const before = header.getBoundingClientRect().top;
					body.scrollTop = body.scrollHeight;
					return {
						drawerOverflow: drawer.scrollHeight - drawer.clientHeight,
						bodyScrolls: body.scrollHeight > body.clientHeight && body.scrollTop > 0,
						headerMoved: header.getBoundingClientRect().top - before
					};
				});`
			),
			DRAWER_CASES
		);
		for (const m of measured) {
			expect(
				m.drawerOverflow,
				`${caseName(m)}: content past the drawer's clip`
			).toBeLessThanOrEqual(1);
			expect(m.bodyScrolls, `${caseName(m)}: the body does not scroll`).toBe(true);
			expect(m.headerMoved, `${caseName(m)}: the header scrolled away`).toBe(0);
		}
	});

	test('it paints the raised surface of the region it is in', async ({ page }) => {
		for (const theme of ['light', 'dark']) {
			const r = await page.evaluate(
				new Function(
					'args',
					`${RESOLVE_FN}
					${DRAWER_FN}
					const raised = resolveTokens(['--ergo-surface-raised'], args.theme)['--ergo-surface-raised'].rgb;
					const on = resolveTokens(['--ergo-on-surface'], args.theme)['--ergo-on-surface'].rgb;
					const [d] = eachDrawer([args.c], { theme: args.theme }, (drawer) => {
						const cs = getComputedStyle(drawer);
						return { background: toRgb(cs.backgroundColor), color: toRgb(cs.color) };
					});
					return { raised, on, ...d };`
				),
				{ theme, c: DRAWER_CASES[0] }
			);
			expect(r.background, `a drawer in a ${theme} region`).toEqual(r.raised);
			expect(r.color, `a drawer in a ${theme} region`).toEqual(r.on);
		}
	});

	test('under forced colours the edge facing the page is drawn', async ({ page, browserName }) => {
		test.skip(
			browserName !== 'chromium',
			'WebKit matches the media query without forcing colours; see the focus contract'
		);
		await page.emulateMedia({ forcedColors: 'active' });
		await waitForStyleSettle(page);
		expect(
			await page.evaluate(() => matchMedia('(forced-colors: active)').matches),
			'precondition: forced colours must be active'
		).toBe(true);

		const facing = { right: 'left', left: 'right', bottom: 'top' };
		const edges = await page.evaluate(
			new Function(
				'args',
				`${DRAWER_FN}
				return eachDrawer(args.cases, {}, (drawer, c) => {
					const cs = getComputedStyle(drawer);
					const side = args.facing[c.side];
					return {
						style: cs.getPropertyValue('border-' + side + '-style'),
						width: parseFloat(cs.getPropertyValue('border-' + side + '-width')),
						color: cs.getPropertyValue('border-' + side + '-color'),
						background: cs.backgroundColor
					};
				});`
			),
			{ cases: DRAWER_CASES, facing }
		);
		const rgb = (css) =>
			css
				.match(/[\d.]+/g)
				.slice(0, 3)
				.map(Number);
		for (const e of edges) {
			expect(e.style, `${caseName(e)}: no border facing the page`).toBe('solid');
			expect(e.width).toBeGreaterThanOrEqual(1);
			expect(
				contrastRgb(rgb(e.color), rgb(e.background)),
				`${caseName(e)}: the edge facing the page does not stand off the drawer`
			).toBeGreaterThanOrEqual(3);
		}
	});

	test('every drawer on the spec page has an accessible name', async ({ page }) => {
		await page.goto('/docs/extra/components/drawer', { waitUntil: 'networkidle' });
		await waitForStyleSettle(page);
		const named = await page.evaluate(() =>
			[...document.querySelectorAll('dialog.ergo-drawer')].map((d) => {
				const label = d.getAttribute('aria-label')?.trim();
				const ref = d.getAttribute('aria-labelledby');
				const text = ref
					?.split(/\s+/)
					.map((id) => document.getElementById(id)?.textContent?.trim())
					.join(' ')
					.trim();
				return { id: d.id, name: label || text || '' };
			})
		);
		expect(named.length, 'precondition: the spec page renders drawers').toBeGreaterThanOrEqual(3);
		expect(named.filter((d) => !d.name).map((d) => d.id)).toEqual([]);
	});
});

/*
 * ergo-dropdown: a popover against its button. The placement is the browser's
 * (anchor positioning), so these hold what the CSS asks of it: against the
 * button, from its inline-start edge, flipped away from any edge it would
 * cross, on screen, never narrower than the button. The keyboard model is
 * initDropdown()'s, held on the spec page in both engines.
 * See docs/decisions/2026-10-11-ergo-dropdown.md.
 */

/**
 * Browser-side: a trigger fixed at `place` (CSS insets) and its dropdown,
 * opened from it, inside a host with that direction and theme. Returns
 * `read({ trigger, popover })`.
 */
const DROPDOWN_FN = `
	function withDropdown({ place, dir = 'ltr', theme = 'light', triggerStyle = '', items }, read) {
		const host = document.createElement('div');
		host.dir = dir;
		host.setAttribute('data-theme', theme);
		document.body.appendChild(host);
		const list = items ?? [
			'<button type="button">Duplicate this item</button>',
			'<button type="button">Rename</button>',
			'<hr />',
			'<a href="#archive">Open the archive</a>'
		];
		host.innerHTML =
			'<button type="button" class="ergo-dropdown-trigger" popovertarget="probe-dropdown" style="position: fixed; ' +
			place + '; ' + triggerStyle + '">Actions</button>' +
			'<div id="probe-dropdown" popover class="ergo-dropdown"><ul>' +
			list.map((item) => '<li>' + item + '</li>').join('') +
			'</ul></div>';
		const trigger = host.querySelector('[popovertarget]');
		const popover = host.querySelector('[popover]');
		popover.showPopover({ source: trigger });
		const result = read({ trigger, popover });
		popover.hidePopover();
		host.remove();
		return result;
	}
	function boxes({ trigger, popover }) {
		const t = trigger.getBoundingClientRect();
		const p = popover.getBoundingClientRect();
		const gapProbe = document.createElement('div');
		gapProbe.style.width = 'var(--ergo-space-2)';
		document.body.appendChild(gapProbe);
		const gap = gapProbe.getBoundingClientRect().width;
		gapProbe.remove();
		return {
			trigger: { left: t.left, right: t.right, top: t.top, bottom: t.bottom, width: t.width },
			menu: { left: p.left, right: p.right, top: p.top, bottom: p.bottom, width: p.width },
			viewport: { width: document.documentElement.clientWidth, height: innerHeight },
			gap
		};
	}
`;

test.describe('Contract: ergo-dropdown', () => {
	test.beforeEach(async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.desktop);
		await page.goto('/', { waitUntil: 'networkidle' });
		await waitForStyleSettle(page);
		await unpinDocsTheme(page);
		await page.emulateMedia({ reducedMotion: 'reduce' });
	});

	const measure = (page, options) =>
		page.evaluate(
			new Function('options', `${DROPDOWN_FN} return withDropdown(options, boxes);`),
			options
		);

	/*
	 * Opened over a card, a dropdown is the card's own raised surface, and in
	 * dark a shadow barely shows: the border is the only line between them, so
	 * it is the token held to 3:1 on every surface.
	 */
	test('it paints the raised surface of its region, edged at 3:1', async ({ page }) => {
		for (const theme of ['light', 'dark']) {
			const r = await page.evaluate(
				new Function(
					'theme',
					`${RESOLVE_FN}
					${DROPDOWN_FN}
					const t = resolveTokens(['--ergo-surface-raised', '--ergo-on-surface', '--ergo-border'], theme);
					return withDropdown({ place: 'top: 100px; left: 100px', theme }, ({ popover }) => {
						const cs = getComputedStyle(popover);
						return {
							raised: t['--ergo-surface-raised'].rgb,
							on: t['--ergo-on-surface'].rgb,
							border: t['--ergo-border'].rgb,
							background: toRgb(cs.backgroundColor),
							color: toRgb(cs.color),
							edge: toRgb(cs.borderTopColor),
							edgeStyle: cs.borderTopStyle
						};
					});`
				),
				theme
			);
			expect(r.background, `${theme}: not the raised surface`).toEqual(r.raised);
			expect(r.color, `${theme}: text is not --ergo-on-surface`).toEqual(r.on);
			expect(r.edgeStyle, `${theme}: no edge`).toBe('solid');
			expect(r.edge, `${theme}: the edge is not --ergo-border`).toEqual(r.border);
		}
	});

	test('it opens against its button, from the inline-start edge', async ({ page }) => {
		for (const dir of ['ltr', 'rtl']) {
			const m = await measure(page, { place: 'top: 100px; left: 800px', dir });
			expect(m.menu.top - m.trigger.bottom, `${dir}: the gap below the button`).toBeCloseTo(
				m.gap,
				0
			);
			expect(m.gap, 'precondition: the gap is a real distance').toBeGreaterThan(0);
			if (dir === 'ltr')
				expect(m.menu.left, 'ltr: not from the left edge').toBeCloseTo(m.trigger.left, 0);
			else expect(m.menu.right, 'rtl: not from the right edge').toBeCloseTo(m.trigger.right, 0);
		}
	});

	/*
	 * Each corner of a phone screen: the menu turns away from the edges it
	 * would cross, keeps its gap on whichever side of the button it ends up,
	 * and stays on the screen.
	 */
	test('it flips away from the edges it would cross, and stays on the screen', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.mobile);
		await waitForStyleSettle(page);
		const corners = {
			'top left': 'top: 16px; left: 16px',
			'top right': 'top: 16px; right: 16px',
			'bottom left': 'bottom: 16px; left: 16px',
			'bottom right': 'bottom: 16px; right: 16px'
		};
		for (const [corner, place] of Object.entries(corners)) {
			const m = await measure(page, { place });
			const where = `at the ${corner}`;
			expect(m.menu.left, `${where}: off the left edge`).toBeGreaterThanOrEqual(-0.5);
			expect(m.menu.right, `${where}: off the right edge`).toBeLessThanOrEqual(
				m.viewport.width + 0.5
			);
			expect(m.menu.top, `${where}: off the top`).toBeGreaterThanOrEqual(-0.5);
			expect(m.menu.bottom, `${where}: off the bottom`).toBeLessThanOrEqual(
				m.viewport.height + 0.5
			);
			if (corner.startsWith('bottom')) {
				expect(m.trigger.top - m.menu.bottom, `${where}: not above, a gap away`).toBeCloseTo(
					m.gap,
					0
				);
			} else {
				expect(m.menu.top - m.trigger.bottom, `${where}: not below, a gap away`).toBeCloseTo(
					m.gap,
					0
				);
			}
			if (corner.endsWith('right')) {
				expect(m.menu.right, `${where}: not turned toward the start`).toBeCloseTo(
					m.trigger.right,
					0
				);
			} else {
				expect(m.menu.left, `${where}: not from the start edge`).toBeCloseTo(m.trigger.left, 0);
			}
		}
	});

	test('it is never narrower than its button', async ({ page }) => {
		const m = await measure(page, {
			place: 'top: 100px; left: 100px',
			triggerStyle: 'width: 48rem',
			items: ['<button type="button">One</button>']
		});
		expect(m.trigger.width, 'precondition: the button is wider than its items').toBeGreaterThan(
			200
		);
		expect(m.menu.width).toBeGreaterThanOrEqual(m.trigger.width - 0.5);
	});

	/*
	 * Every item is a full-width target at least --ergo-touch-min tall. The
	 * focus ring is drawn outside the item, and the menu clips its overflow,
	 * so the menu's padding has to hold the ring or it is cut off.
	 */
	test('every item is a full-width target, with room for its focus ring', async ({ page }) => {
		const r = await page.evaluate(
			new Function(
				`${DROPDOWN_FN}
				return withDropdown({ place: 'top: 100px; left: 100px' }, ({ popover }) => {
					const probe = document.createElement('div');
					probe.style.cssText = 'width: var(--ergo-touch-min); border-left: var(--ergo-ring-width) solid; padding-left: var(--ergo-ring-offset)';
					document.body.appendChild(probe);
					const touch = probe.getBoundingClientRect().width;
					const ring = parseFloat(getComputedStyle(probe).borderLeftWidth) + parseFloat(getComputedStyle(probe).paddingLeft);
					probe.remove();
					const list = popover.querySelector('ul').getBoundingClientRect();
					const cs = getComputedStyle(popover);
					return {
						touch,
						ring,
						padding: Math.min(...['Top', 'Right', 'Bottom', 'Left'].map((s) => parseFloat(cs['padding' + s]))),
						items: [...popover.querySelectorAll('li > a, li > button')].map((item) => {
							const box = item.getBoundingClientRect();
							return { text: item.textContent, height: box.height, width: box.width, list: list.width };
						})
					};
				});`
			)
		);
		expect(r.items.length, 'precondition: items to measure').toBe(3);
		for (const item of r.items) {
			expect(item.height, `${item.text}: under --ergo-touch-min`).toBeGreaterThanOrEqual(
				r.touch - 0.5
			);
			expect(item.width, `${item.text}: not the full width of the list`).toBeCloseTo(item.list, 0);
		}
		expect(r.padding, 'the menu padding cannot hold a focus ring').toBeGreaterThanOrEqual(r.ring);
	});

	test('under forced colours its edge is drawn', async ({ page, browserName }) => {
		test.skip(
			browserName !== 'chromium',
			'WebKit matches the media query without forcing colours; see the focus contract'
		);
		await page.emulateMedia({ forcedColors: 'active' });
		await waitForStyleSettle(page);
		const e = await page.evaluate(
			new Function(
				`${DROPDOWN_FN}
				return withDropdown({ place: 'top: 100px; left: 100px' }, ({ popover }) => {
					const cs = getComputedStyle(popover);
					return { style: cs.borderTopStyle, color: cs.borderTopColor, background: cs.backgroundColor, forced: matchMedia('(forced-colors: active)').matches };
				});`
			)
		);
		expect(e.forced, 'precondition: forced colours must be active').toBe(true);
		const rgb = (css) =>
			css
				.match(/[\d.]+/g)
				.slice(0, 3)
				.map(Number);
		expect(e.style).toBe('solid');
		expect(contrastRgb(rgb(e.color), rgb(e.background))).toBeGreaterThanOrEqual(3);
	});
});

test.describe('Contract: ergo-dropdown on the spec page', () => {
	test.beforeEach(async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.desktop);
		await page.emulateMedia({ reducedMotion: 'reduce' });
		await page.goto('/docs/extra/components/dropdown', { waitUntil: 'networkidle' });
		await waitForStyleSettle(page);
	});

	const actions = (page) => page.getByRole('button', { name: 'Actions', exact: true });
	const isOpen = (page, id) => page.locator(`#${id}`).evaluate((el) => el.matches(':popover-open'));

	/*
	 * The menu is enhanced and the list of links is left a disclosure. An
	 * assertion that the links carry no roles would pass on a page with no
	 * dropdowns at all, so the enhanced one is checked in the same test.
	 */
	test('the menu of actions is a menu, and the list of links is not', async ({ page }) => {
		const roles = await page.evaluate(() => {
			const read = (id) => {
				const popover = document.getElementById(id);
				return {
					list: popover.querySelector('ul').getAttribute('role'),
					items: [...popover.querySelectorAll('li > a, li > button')].map((i) =>
						i.getAttribute('role')
					)
				};
			};
			return { actions: read('dropdown-actions'), links: read('dropdown-links') };
		});
		expect(roles.actions.list).toBe('menu');
		expect(new Set(roles.actions.items)).toEqual(new Set(['menuitem']));
		expect(roles.links.list).toBeNull();
		expect(roles.links.items.every((role) => role === null)).toBe(true);
		await expect(actions(page)).toHaveAttribute('aria-haspopup', 'menu');
	});

	// The chevron is drawn in CSS with `/ ""`, so the name is the text alone.
	test('the chevron is drawn and is not part of the name', async ({ page }) => {
		await expect(actions(page)).toHaveCount(1);
		const chevron = await actions(page).evaluate((el) => {
			const cs = getComputedStyle(el, '::after');
			return { width: parseFloat(cs.width), border: cs.borderRightStyle };
		});
		expect(chevron.width).toBeGreaterThan(0);
		expect(chevron.border).toBe('solid');
	});

	test('the keyboard model works in a real engine', async ({ page }) => {
		await actions(page).focus();
		await page.keyboard.press('ArrowDown');
		await expect.poll(() => isOpen(page, 'dropdown-actions')).toBe(true);
		const items = page.locator('#dropdown-actions [role="menuitem"]');
		await expect(items.first()).toBeFocused();
		await page.keyboard.press('ArrowDown');
		await expect(items.nth(1)).toBeFocused();
		await page.keyboard.press('End');
		await expect(items.last()).toBeFocused();
		await page.keyboard.press('ArrowDown');
		await expect(items.first()).toBeFocused();
		await page.keyboard.press('m');
		await expect(items.filter({ hasText: 'Move to' })).toBeFocused();
		await page.keyboard.press('Escape');
		await expect.poll(() => isOpen(page, 'dropdown-actions')).toBe(false);
		await expect(actions(page)).toBeFocused();
		await expect(actions(page)).toHaveAttribute('aria-expanded', 'false');
	});

	test('choosing an item closes the menu and returns to the button', async ({ page }) => {
		await actions(page).focus();
		await page.keyboard.press('Enter');
		await expect(page.locator('#dropdown-actions [role="menuitem"]').first()).toBeFocused();
		await page.keyboard.press('Enter');
		await expect(page.getByTestId('dropdown-chosen')).toHaveText('Duplicated.');
		await expect.poll(() => isOpen(page, 'dropdown-actions')).toBe(false);
		await expect(actions(page)).toBeFocused();
	});

	test('Tab closes the menu and goes on to what follows', async ({ page }) => {
		await actions(page).focus();
		await page.keyboard.press('ArrowDown');
		await expect(page.locator('#dropdown-actions [role="menuitem"]').first()).toBeFocused();
		await page.keyboard.press('Tab');
		await expect.poll(() => isOpen(page, 'dropdown-actions')).toBe(false);
		const where = await page.evaluate(() => ({
			inMenu: !!document.activeElement.closest('#dropdown-actions'),
			body: document.activeElement === document.body
		}));
		expect(where).toEqual({ inMenu: false, body: false });
	});

	/*
	 * Unenhanced, the platform alone: Tab goes from the button into the list.
	 * WebKit's Tab skips links unless the reader has turned on "Press Tab to
	 * highlight each item", as Safari's does; Option-Tab reaches them.
	 */
	test('without the script, Tab reaches the links after the button', async ({
		page,
		browserName
	}) => {
		const trigger = page.getByRole('button', { name: 'Other components', exact: true });
		await trigger.focus();
		await page.keyboard.press('Enter');
		await expect.poll(() => isOpen(page, 'dropdown-links')).toBe(true);
		await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab');
		await expect(page.locator('#dropdown-links a').first()).toBeFocused();
	});

	test('a link item is underlined only on hover, and an action item never', async ({ page }) => {
		const decoration = (locator) =>
			locator.evaluate((el) => getComputedStyle(el).textDecorationLine);
		await actions(page).click();
		const link = page.locator('#dropdown-actions li > a');
		const button = page.locator('#dropdown-actions li > button').first();
		expect(await decoration(link), 'a link at rest').toBe('none');
		await link.hover();
		expect(await decoration(link), 'a link on hover').toContain('underline');
		await button.hover();
		expect(await decoration(button), 'an action on hover').toBe('none');
	});
});

/*
 * ergo-tooltip: a popover="hint" against its trigger. Chromium shows it through
 * interestfor; WebKit has neither, and initTooltips() does it there. The
 * behaviour contracts run in both, so the native path and the fallback answer
 * to the same WCAG 1.4.13 claims: dismissible, hoverable, persistent.
 * See docs/decisions/2026-10-11-ergo-tooltip.md.
 */

/** Browser-side: a trigger fixed at `place` and its hint, shown from it. */
const TOOLTIP_FN = `
	function withTooltip({ place, theme = 'light', text = 'Saves a copy to your drafts' }, read) {
		const host = document.createElement('div');
		host.setAttribute('data-theme', theme);
		document.body.appendChild(host);
		host.innerHTML =
			'<button type="button" interestfor="probe-tip" aria-describedby="probe-tip" style="position: fixed; ' +
			place + '">Save</button>' +
			'<div id="probe-tip" popover="hint" role="tooltip" class="ergo-tooltip">' + text + '</div>';
		const trigger = host.querySelector('button');
		const tip = host.querySelector('[popover]');
		tip.showPopover({ source: trigger });
		const result = read({ trigger, tip });
		tip.hidePopover();
		host.remove();
		return result;
	}
	function lengthOf(css) {
		const probe = document.createElement('div');
		probe.style.width = css;
		document.body.appendChild(probe);
		const px = probe.getBoundingClientRect().width;
		probe.remove();
		return px;
	}
	function tipBoxes({ trigger, tip }) {
		const t = trigger.getBoundingClientRect();
		const p = tip.getBoundingClientRect();
		return {
			trigger: { left: t.left, right: t.right, top: t.top, bottom: t.bottom },
			tip: { left: p.left, right: p.right, top: p.top, bottom: p.bottom, width: p.width },
			viewport: document.documentElement.clientWidth,
			gap: lengthOf('var(--ergo-space-2)'),
			gutter: lengthOf('var(--ergo-space-4)')
		};
	}
`;

test.describe('Contract: ergo-tooltip', () => {
	test.beforeEach(async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.mobile);
		await page.goto('/', { waitUntil: 'networkidle' });
		await waitForStyleSettle(page);
		await unpinDocsTheme(page);
		await page.emulateMedia({ reducedMotion: 'reduce' });
	});

	const measure = (page, options) =>
		page.evaluate(
			new Function('options', `${TOOLTIP_FN} return withTooltip(options, tipBoxes);`),
			options
		);

	/*
	 * Inverse video, as ::selection: on-surface behind surface text. The pair
	 * is held to 4.5:1 by the token contracts, and the hint stands off every
	 * surface by at least that, since on-surface is the colour of the text.
	 */
	test('it paints the text and surface tokens swapped, in its region', async ({ page }) => {
		for (const theme of ['light', 'dark']) {
			const r = await page.evaluate(
				new Function(
					'theme',
					`${RESOLVE_FN}
					${TOOLTIP_FN}
					const t = resolveTokens(['--ergo-surface', '--ergo-on-surface'], theme);
					return withTooltip({ place: 'top: 300px; left: 150px', theme }, ({ tip }) => {
						const cs = getComputedStyle(tip);
						return {
							surface: t['--ergo-surface'].rgb,
							on: t['--ergo-on-surface'].rgb,
							background: toRgb(cs.backgroundColor),
							color: toRgb(cs.color)
						};
					});`
				),
				theme
			);
			expect(r.background, `${theme}: the background is not --ergo-on-surface`).toEqual(r.on);
			expect(r.color, `${theme}: the text is not --ergo-surface`).toEqual(r.surface);
			expect(contrastRgb(r.color, r.background)).toBeGreaterThanOrEqual(4.5);
		}
	});

	test('it sits above its trigger, centred, and below it at the top of the screen', async ({
		page
	}) => {
		// A short hint: on a phone the default one is as wide as the screen at
		// the base step, and a hint that wide can only shift along, never centre.
		const text = 'Saves a copy';
		const middle = await measure(page, { place: 'top: 300px; left: 150px', text });
		expect(middle.trigger.top - middle.tip.bottom, 'not above, a gap away').toBeCloseTo(
			middle.gap,
			0
		);
		expect((middle.tip.left + middle.tip.right) / 2, 'not centred on the trigger').toBeCloseTo(
			(middle.trigger.left + middle.trigger.right) / 2,
			0
		);

		// Wider than its trigger, which is the case a centre-column area cannot flip.
		const top = await measure(page, { place: 'top: 4px; left: 150px', text });
		expect(top.tip.width, 'precondition: the hint is wider than its trigger').toBeGreaterThan(
			top.trigger.right - top.trigger.left
		);
		expect(top.tip.top - top.trigger.bottom, 'at the top: not below, a gap away').toBeCloseTo(
			top.gap,
			0
		);
	});

	test('near the side of the screen it shifts along, a gutter clear', async ({ page }) => {
		const text = 'Saves a copy of this document to your drafts folder';
		for (const place of ['top: 300px; left: 4px', 'top: 300px; right: 4px']) {
			const m = await measure(page, { place, text });
			expect(m.tip.left, `${place}: inside the left gutter`).toBeGreaterThanOrEqual(m.gutter - 0.5);
			expect(m.tip.right, `${place}: inside the right gutter`).toBeLessThanOrEqual(
				m.viewport - m.gutter + 0.5
			);
			expect(m.trigger.top - m.tip.bottom, `${place}: still above`).toBeCloseTo(m.gap, 0);
		}
	});

	test('its text is the base step, with its leading', async ({ page }) => {
		const r = await page.evaluate(
			new Function(
				`${TOOLTIP_FN}
				return withTooltip({ place: 'top: 300px; left: 150px' }, ({ tip }) => {
					const cs = getComputedStyle(tip);
					// The base step in the same scope: whatever face the tooltip
					// inherits, ergo-text-base beside it inherits too.
					const base = document.createElement('span');
					base.className = 'ergo-text-base';
					tip.parentElement.appendChild(base);
					const bs = getComputedStyle(base);
					const out = {
						size: parseFloat(cs.fontSize),
						adjust: cs.fontSizeAdjust,
						leading: parseFloat(cs.lineHeight),
						baseSize: parseFloat(bs.fontSize),
						step: lengthOf('var(--ergo-space-12)')
					};
					base.remove();
					return out;
				});`
			)
		);
		// The base step, whatever the trigger's size. The adjust is what makes it
		// the step: a font-size with no adjust keeps the face's own proportions,
		// on the grid in no face.
		expect(r.size, 'the base step, as ergo-text-base sizes it here').toBeCloseTo(r.baseSize, 2);
		expect(r.adjust, 'drawn by the scale, not sized by hand').toBe('0.5');
		expect(r.leading, 'leading in grid steps equals size in u: twelve').toBeCloseTo(r.step, 1);
	});

	test('a long hint wraps at --ergo-tooltip-max-width', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.desktop);
		await waitForStyleSettle(page);
		const r = await page.evaluate(
			new Function(
				`${TOOLTIP_FN}
				return withTooltip({ place: 'top: 300px; left: 600px', text: 'word '.repeat(80) }, ({ tip }) => ({
					width: tip.getBoundingClientRect().width,
					max: lengthOf('32rem')
				}));`
			)
		);
		expect(r.width).toBeLessThanOrEqual(r.max + 0.5);
		expect(r.width, 'precondition: long enough to reach the cap').toBeGreaterThan(r.max * 0.9);
	});

	test('under forced colours its edge is drawn', async ({ page, browserName }) => {
		test.skip(
			browserName !== 'chromium',
			'WebKit matches the media query without forcing colours; see the focus contract'
		);
		await page.emulateMedia({ forcedColors: 'active' });
		await waitForStyleSettle(page);
		const e = await page.evaluate(
			new Function(
				`${TOOLTIP_FN}
				return withTooltip({ place: 'top: 300px; left: 150px' }, ({ tip }) => {
					const cs = getComputedStyle(tip);
					return { style: cs.borderTopStyle, color: cs.borderTopColor, background: cs.backgroundColor, forced: matchMedia('(forced-colors: active)').matches };
				});`
			)
		);
		expect(e.forced, 'precondition: forced colours must be active').toBe(true);
		const rgb = (css) =>
			css
				.match(/[\d.]+/g)
				.slice(0, 3)
				.map(Number);
		expect(e.style).toBe('solid');
		expect(contrastRgb(rgb(e.color), rgb(e.background))).toBeGreaterThanOrEqual(3);
	});
});

test.describe('Contract: ergo-tooltip on the spec page', () => {
	test.beforeEach(async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.desktop);
		await page.emulateMedia({ reducedMotion: 'reduce' });
		await page.goto('/docs/extra/components/tooltip', { waitUntil: 'networkidle' });
		await waitForStyleSettle(page);
	});

	const save = (page) => page.getByRole('button', { name: 'Save', exact: true });
	const isOpen = (page, id) => page.locator(`#${id}`).evaluate((el) => el.matches(':popover-open'));
	const opens = (page, id) => expect.poll(() => isOpen(page, id), { timeout: 3000 }).toBe(true);
	const closes = (page, id) => expect.poll(() => isOpen(page, id), { timeout: 3000 }).toBe(false);

	const copy = (page) => page.locator('[interestfor="tip-copy"]');

	/*
	 * Tab, as a reader presses it. WebKit's Tab reaches only text fields unless
	 * the reader turns on "Press Tab to highlight each item", as Safari's does;
	 * Option-Tab reaches everything.
	 */
	const tab = (page, browserName) =>
		page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab');

	/** Keyboard focus on the copy button, by Tab from the button before it. */
	async function tabToCopy(page, browserName) {
		await save(page).focus();
		await tab(page, browserName);
		await expect(copy(page)).toBeFocused();
	}

	test('the hint is the trigger’s description, or an icon button’s name', async ({ page }) => {
		await expect(save(page)).toHaveAccessibleDescription('Saves a copy to your drafts');
		await expect(copy(page)).toHaveAccessibleName('Copy link');
	});

	test('hover shows it, and passing over does not', async ({ page }) => {
		await page.getByRole('button', { name: 'Start', exact: true }).hover();
		await page.mouse.move(5, 5);
		await page.waitForTimeout(900);
		expect(await isOpen(page, 'tip-start'), 'it flashed on a pass of the pointer').toBe(false);

		await save(page).hover();
		await opens(page, 'tip-save');
	});

	test('it can be hovered without closing, and closes when the pointer leaves', async ({
		page
	}) => {
		await save(page).hover();
		await opens(page, 'tip-save');
		const box = await page.locator('#tip-save').boundingBox();
		await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 4 });
		await page.waitForTimeout(700);
		expect(await isOpen(page, 'tip-save'), 'it closed under the pointer').toBe(true);
		await page.mouse.move(5, 5);
		await closes(page, 'tip-save');
	});

	test('keyboard focus shows it, and moving on hides it', async ({ page, browserName }) => {
		await tabToCopy(page, browserName);
		await opens(page, 'tip-copy');
		await tab(page, browserName);
		await closes(page, 'tip-copy');
	});

	test('Esc closes it without moving focus', async ({ page, browserName }) => {
		await tabToCopy(page, browserName);
		await opens(page, 'tip-copy');
		await page.keyboard.press('Escape');
		await closes(page, 'tip-copy');
		await expect(copy(page)).toBeFocused();
	});
});

/*
 * ergo-divider, and the hr whose rule it shares: the hr, an hr turned on its
 * side by aria-orientation, and a label with a rule either side. All three
 * draw one rule, in the subtle border colour tokens-theme.css names for dividers.
 * See docs/decisions/2026-10-12-ergo-divider.md.
 */
test.describe('Contract: ergo-divider', () => {
	test.beforeEach(async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.desktop);
		await page.goto('/', { waitUntil: 'networkidle' });
		await waitForStyleSettle(page);
		await unpinDocsTheme(page);
	});

	test('a labelled divider draws the rule hr draws', async ({ page }) => {
		const host = await layIn(page, '<hr><p class="ergo-divider">or</p>');
		const rules = await host.evaluate((root) => {
			const [hr, divider] = root.children;
			const read = (cs) => ({
				style: cs.getPropertyValue('border-top-style'),
				width: cs.getPropertyValue('border-top-width'),
				color: cs.getPropertyValue('border-top-color')
			});
			return {
				hr: read(getComputedStyle(hr)),
				before: read(getComputedStyle(divider, '::before')),
				after: read(getComputedStyle(divider, '::after'))
			};
		});
		expect(rules.before, 'the rule before the label').toEqual(rules.hr);
		expect(rules.after, 'the rule after the label').toEqual(rules.hr);
	});

	test('the rules run either side of the label, through the middle of its line', async ({
		page
	}) => {
		const host = await layIn(page, '<p class="ergo-divider">or</p>');
		const divider = host.locator('.ergo-divider');
		const box = await divider.evaluate((el) => {
			const outer = el.getBoundingClientRect();
			const range = document.createRange();
			range.selectNodeContents(el);
			const text = range.getBoundingClientRect();
			return {
				height: outer.height,
				centre: (outer.left + outer.right) / 2,
				textCentre: (text.left + text.right) / 2,
				leading: parseFloat(getComputedStyle(el).lineHeight)
			};
		});
		expect(box.height, 'the rules add nothing to the line').toBeCloseTo(box.leading, 1);
		expect(Math.abs(box.textCentre - box.centre), 'the label is centred').toBeLessThanOrEqual(1);

		const pixels = await pixelsOf(page, divider);
		const ground = pixels.at(1, 0);
		const inked = (x) =>
			[...Array(pixels.height).keys()].filter((y) => differs(pixels.at(x, y), ground));
		for (const [side, x] of [
			['start', 2],
			['end', pixels.width - 3]
		]) {
			const rows = inked(x);
			expect(rows.length, `a rule is drawn at the ${side}`).toBeGreaterThan(0);
			expect(rows.length, `the ${side} rule is a hairline`).toBeLessThanOrEqual(2);
			const middle = rows.reduce((a, b) => a + b, 0) / rows.length + 0.5;
			expect(
				Math.abs(middle - pixels.height / 2),
				`the ${side} rule runs through the middle of the line`
			).toBeLessThanOrEqual(1);
		}
	});

	/*
	 * The rules are generated content, and generated content can be read
	 * aloud (see the breadcrumb). Empty content has nothing to read; the
	 * label is the divider's whole accessible text.
	 */
	test('the label is the only thing read', async ({ page }) => {
		const host = await layIn(page, '<p class="ergo-divider">or</p>');
		await expect(host).toMatchAriaSnapshot('- paragraph: or');
	});

	/*
	 * A date in a message list or an "Archived" section is a heading, so a
	 * reader can jump to it. As a divider it labels a break, so it takes the
	 * size and leading of the text around it, as the alert title does.
	 */
	test('a heading as the label keeps the size and leading of the text', async ({ page }) => {
		const host = await layIn(page, '<p>Text.</p><h2 class="ergo-divider">Archived</h2>');
		const measured = await host.evaluate((root) =>
			[...root.children].map((el) => {
				const cs = getComputedStyle(el);
				return { size: cs.fontSize, leading: cs.lineHeight };
			})
		);
		expect(measured[1]).toEqual(measured[0]);
	});

	test('it leaves as much space either side as an hr does', async ({ page }) => {
		const host = await layIn(
			page,
			'<p>Before.</p><p class="ergo-divider">or</p><p>After.</p>' +
				'<p>Before.</p><hr><p>After.</p>'
		);
		const gaps = await host.evaluate((root) => {
			const [before, divider, after, hrBefore, hr, hrAfter] = [...root.children].map((el) =>
				el.getBoundingClientRect()
			);
			return {
				dividerAbove: divider.top - before.bottom,
				dividerBelow: after.top - divider.bottom,
				hrAbove: hr.top - hrBefore.bottom,
				// The rule is the hr's top pixel; the rest of its box is space.
				hrBelow: hrAfter.top - (hr.top + 1)
			};
		});
		expect(
			Math.abs(gaps.dividerAbove - gaps.dividerBelow),
			'even above and below'
		).toBeLessThanOrEqual(1);
		expect(Math.abs(gaps.dividerAbove - gaps.hrAbove), 'above, as the hr').toBeLessThanOrEqual(1);
		expect(Math.abs(gaps.dividerBelow - gaps.hrBelow), 'below, as the hr').toBeLessThanOrEqual(1);
	});

	/*
	 * aria-orientation is what a screen reader announces, so drawing from it
	 * keeps the rule that is drawn the rule that is announced. In a row, the
	 * row's gap spaces it, as it spaces everything else there.
	 */
	test('an hr with aria-orientation="vertical" stands as tall as its row', async ({ page }) => {
		const host = await layIn(
			page,
			'<div style="display: flex; align-items: center; gap: 2rem">' +
				'<button type="button">One</button><hr aria-orientation="vertical"><button type="button">Two</button></div>' +
				'<div style="border-top: 1px solid var(--ergo-border-subtle-color)"></div>'
		);
		const measured = await host.evaluate((root) => {
			const [row, token] = root.children;
			const hr = row.querySelector('hr');
			const cs = getComputedStyle(hr);
			const r = hr.getBoundingClientRect();
			return {
				row: row.getBoundingClientRect().height,
				height: r.height,
				width: r.width,
				margins: [cs.marginTop, cs.marginRight, cs.marginBottom, cs.marginLeft],
				start: {
					style: cs.getPropertyValue('border-left-style'),
					width: cs.getPropertyValue('border-left-width'),
					color: cs.getPropertyValue('border-left-color')
				},
				top: cs.getPropertyValue('border-top-style'),
				opacity: cs.opacity,
				token: getComputedStyle(token).getPropertyValue('border-top-color')
			};
		});
		expect(measured.height, 'as tall as the row').toBeCloseTo(measured.row, 1);
		expect(measured.width, 'one rule wide').toBe(1);
		expect(measured.margins).toEqual(['0px', '0px', '0px', '0px']);
		expect(measured.start).toEqual({ style: 'solid', width: '1px', color: measured.token });
		expect(measured.top, 'no rule across the top as well').toBe('none');
		expect(measured.opacity).toBe('1');
	});

	test('under forced colours the rules are drawn at full strength', async ({
		page,
		browserName
	}) => {
		test.skip(
			browserName !== 'chromium',
			'WebKit matches the media query without forcing colours; see the focus contract'
		);
		await page.emulateMedia({ forcedColors: 'active' });
		await waitForStyleSettle(page);
		expect(
			await page.evaluate(() => matchMedia('(forced-colors: active)').matches),
			'precondition: forced colours must be active'
		).toBe(true);

		const host = await layIn(page, '<p class="ergo-divider">or</p>');
		const measured = await host.evaluate(
			new Function(
				'root',
				`${RESOLVE_FN}
				const divider = root.firstElementChild;
				return {
					label: toRgb(getComputedStyle(divider).color),
					before: toRgb(getComputedStyle(divider, '::before').borderTopColor),
					after: toRgb(getComputedStyle(divider, '::after').borderTopColor),
					page: toRgb(getComputedStyle(root).backgroundColor)
				};`
			)
		);
		expect(contrastRgb(measured.before, measured.page)).toBeGreaterThanOrEqual(3);
		expect(contrastRgb(measured.after, measured.page)).toBeGreaterThanOrEqual(3);
	});
});

/*
 * ergo-badge: a short label inside a line of text, sized by that text. It must
 * not change the line's height, so everything after it stays on the grid.
 * See docs/decisions/2026-10-12-ergo-badge.md.
 */

/** The bare class borrows the text's colour; each status takes its role and the role's surface. */
const BADGE_VARIANTS = [
	{ name: 'neutral', cls: '' },
	...['info', 'success', 'warning', 'danger'].map((role) => ({
		name: role,
		cls: `ergo-badge--${role}`,
		colour: `--ergo-${role}`,
		surface: `--ergo-${role}-surface`
	}))
];

/**
 * Every variant, in a paragraph on each surface, inside a data-theme region.
 * The paragraph's text is the surface's own text token, which the neutral
 * badge borrows.
 */
const BADGE_FN = `
	function measureBadges(variants, surfaces, theme) {
		const host = document.createElement('div');
		host.setAttribute('data-theme', theme);
		document.body.appendChild(host);
		const out = [];
		for (const surface of surfaces) {
			const ground = document.createElement('p');
			ground.style.cssText =
				'padding: 2rem; background-color: var(' + surface + '); color: var(--ergo-on-surface)';
			host.appendChild(ground);
			// The neutral badge's fill, declared by hand: a tenth of the text colour.
			const tint = document.createElement('span');
			tint.style.backgroundColor = 'color-mix(in srgb, currentColor 10%, transparent)';
			ground.appendChild(tint);
			const groundBg = getComputedStyle(ground).backgroundColor;
			const tintRgb = composite(getComputedStyle(tint).backgroundColor, groundBg);
			for (const variant of variants) {
				const badge = document.createElement('span');
				badge.className = ('ergo-badge ' + variant.cls).trim();
				badge.textContent = 'Label';
				ground.appendChild(badge);
				const cs = getComputedStyle(badge);
				const fill = composite(cs.backgroundColor, groundBg);
				out.push({
					variant: variant.name,
					surface,
					fill,
					text: composite(cs.color, 'rgb(' + fill.join(',') + ')'),
					inherited: toRgb(getComputedStyle(ground).color),
					tint: tintRgb
				});
			}
		}
		host.remove();
		return out;
	}
`;

for (const scheme of ['light', 'dark']) {
	test.describe(`Contract: ergo-badge (${scheme})`, () => {
		test.beforeEach(async ({ page }) => {
			await page.setViewportSize(VIEWPORTS.desktop);
			await page.goto('/', { waitUntil: 'networkidle' });
			await waitForStyleSettle(page);
			await unpinDocsTheme(page);
		});

		const measure = (page) =>
			page.evaluate(
				new Function(
					'args',
					`${COMPOSITE_FN} ${RESOLVE_FN} ${BADGE_FN}
					return {
						tokens: resolveTokens(args.names, args.theme),
						badges: measureBadges(args.variants, args.surfaces, args.theme)
					};`
				),
				{
					names: BADGE_VARIANTS.filter((v) => v.colour).flatMap((v) => [v.colour, v.surface]),
					variants: BADGE_VARIANTS,
					surfaces: SURFACES,
					theme: scheme
				}
			);

		/*
		 * A status badge paints its role pair, which the role contract holds to
		 * 4.5:1. The bare badge is the text it sits in, on a tenth of that text.
		 */
		test('each variant paints its own colours, in its own region', async ({ page }) => {
			const { tokens, badges } = await measure(page);
			const wrong = [];
			for (const badge of badges) {
				const variant = BADGE_VARIANTS.find((v) => v.name === badge.variant);
				const expected = variant.colour
					? { fill: tokens[variant.surface].rgb, text: tokens[variant.colour].rgb }
					: { fill: badge.tint, text: badge.inherited };
				for (const [part, rgb] of Object.entries(expected)) {
					expect(rgb, `precondition: the ${variant.name} ${part} resolves`).not.toBeNull();
					if (String(badge[part]) !== String(rgb)) {
						wrong.push(`${badge.variant} ${part} on ${badge.surface}: ${badge[part]}, not ${rgb}`);
					}
				}
			}
			expect(wrong, `In the ${scheme} scheme these badge parts are not their colours`).toEqual([]);
		});

		test('its text reads at 4.5:1 on its own fill, on every surface', async ({ page }) => {
			const { badges } = await measure(page);
			const short = badges
				.map((badge) => ({ ...badge, ratio: contrastRgb(badge.text, badge.fill) }))
				.filter((badge) => badge.ratio < 4.5)
				.map((badge) => `${badge.variant} on ${badge.surface}: ${badge.ratio.toFixed(2)}:1`);
			expect(short, `In the ${scheme} scheme these badges fall below 4.5:1`).toEqual([]);
		});
	});
}

test.describe('Contract: ergo-badge', () => {
	test.beforeEach(async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.desktop);
		await page.goto('/', { waitUntil: 'networkidle' });
		await waitForStyleSettle(page);
		await unpinDocsTheme(page);
	});

	/*
	 * The size of the text around it: a badge in a heading is part of the
	 * heading, so there is no size modifier to choose, and it is never set
	 * below the text it labels.
	 */
	test('it is sized by the text around it', async ({ page }) => {
		const host = await layIn(
			page,
			'<p>Text <span class="ergo-badge">Label</span></p><h2>Heading <span class="ergo-badge">Label</span></h2>'
		);
		const ratios = await host.evaluate((root) =>
			[...root.children].map((line) => {
				const badge = line.querySelector('.ergo-badge');
				return (
					parseFloat(getComputedStyle(badge).fontSize) / parseFloat(getComputedStyle(line).fontSize)
				);
			})
		);
		for (const ratio of ratios) expect(ratio).toBeCloseTo(1, 3);
	});

	/*
	 * Fully round ends, so it does not look like a button: buttons here have
	 * corners. Measured against the badge's own height rather than a token,
	 * since the claim is about the shape.
	 */
	test('its ends are fully round', async ({ page }) => {
		const host = await layIn(page, '<p>Text <span class="ergo-badge">Label</span></p>');
		const shape = await host.locator('.ergo-badge').evaluate((badge) => {
			const box = badge.getClientRects()[0];
			const cs = getComputedStyle(badge);
			return {
				height: box.height,
				radii: [
					cs.borderTopLeftRadius,
					cs.borderTopRightRadius,
					cs.borderBottomRightRadius,
					cs.borderBottomLeftRadius
				].map((r) => parseFloat(r))
			};
		});
		for (const radius of shape.radii) expect(radius).toBeGreaterThanOrEqual(shape.height / 2);
	});

	test('it never breaks across lines', async ({ page }) => {
		const host = await layIn(
			page,
			'<p>Status: <span class="ergo-badge">Payment overdue</span></p>',
			{
				width: '8rem'
			}
		);
		const fragments = await host
			.locator('.ergo-badge')
			.evaluate((badge) => badge.getClientRects().length);
		expect(fragments).toBe(1);
	});

	/*
	 * A count ticking from 9 to 10 should not shift the line. Read off the
	 * computed style: the system font may draw tabular figures by default, so
	 * widths alone could pass with the rule missing.
	 */
	test('counts are set in tabular figures', async ({ page }) => {
		const host = await layIn(page, '<p>Inbox <span class="ergo-badge">12</span></p>');
		const numeric = await host
			.locator('.ergo-badge')
			.evaluate((badge) => getComputedStyle(badge).fontVariantNumeric);
		expect(numeric).toContain('tabular-nums');
	});

	test('under forced colours its outline survives', async ({ page, browserName }) => {
		test.skip(
			browserName !== 'chromium',
			'WebKit matches the media query without forcing colours; see the focus contract'
		);
		await page.emulateMedia({ forcedColors: 'active' });
		await waitForStyleSettle(page);
		expect(
			await page.evaluate(() => matchMedia('(forced-colors: active)').matches),
			'precondition: forced colours must be active'
		).toBe(true);

		const host = await layIn(
			page,
			'<p>Status <span class="ergo-badge ergo-badge--danger">Overdue</span></p>'
		);
		const measured = await host.evaluate(
			new Function(
				'root',
				`${RESOLVE_FN}
				const cs = getComputedStyle(root.querySelector('.ergo-badge'));
				return {
					style: cs.borderTopStyle,
					width: parseFloat(cs.borderTopWidth),
					edge: toRgb(cs.borderTopColor),
					page: toRgb(getComputedStyle(root).backgroundColor)
				};`
			)
		);
		expect(measured.style).toBe('solid');
		expect(measured.width).toBeGreaterThanOrEqual(1);
		expect(contrastRgb(measured.edge, measured.page)).toBeGreaterThanOrEqual(3);
	});
});

/*
 * ergo-card: a box on the raised surface, with an edge, half a line of padding
 * on every side and one line below. It neither trims nor spaces its children.
 * See docs/decisions/2026-10-12-ergo-card.md.
 */

/** The surface the card paints. */
const CARD_VARIANTS = [{ name: 'card', cls: '', surface: '--ergo-surface-raised' }];

const CARD_HTML = (cls = '', inner = '<p>Body text.</p>') =>
	`<article class="ergo-card ${cls}">${inner}</article>`;

for (const scheme of ['light', 'dark']) {
	test.describe(`Contract: ergo-card (${scheme})`, () => {
		test.beforeEach(async ({ page }) => {
			await page.setViewportSize(VIEWPORTS.desktop);
			await page.goto('/', { waitUntil: 'networkidle' });
			await waitForStyleSettle(page);
			await unpinDocsTheme(page);
		});

		const measure = (page) =>
			page.evaluate(
				new Function(
					'args',
					`${COMPOSITE_FN} ${RESOLVE_FN}
					const tokens = resolveTokens(args.names, args.theme);
					const host = document.createElement('div');
					host.setAttribute('data-theme', args.theme);
					document.body.appendChild(host);
					const out = [];
					for (const surface of args.surfaces) {
						const ground = document.createElement('div');
						// Text the colour of the surface: a card that inherited its text colour would vanish.
						ground.style.cssText = 'display: flow-root; padding: 2rem; background-color: var(' + surface + '); color: var(' + surface + ')';
						host.appendChild(ground);
						for (const variant of args.variants) {
							ground.insertAdjacentHTML('beforeend', args.html[variant.name]);
							const card = ground.lastElementChild;
							const probe = document.createElement('div');
							probe.style.borderTop = '1px solid var(--ergo-border-subtle-color)';
							card.appendChild(probe);
							const cs = getComputedStyle(card);
							const edge = getComputedStyle(card, '::after');
							const groundBg = getComputedStyle(ground).backgroundColor;
							const fill = composite(cs.backgroundColor, groundBg);
							const fillCss = 'rgb(' + fill.join(',') + ')';
							out.push({
								variant: variant.name,
								surface,
								fill,
								ground: toRgb(groundBg),
								text: toRgb(cs.color),
								edgeStyle: edge.borderTopStyle,
								edgeWidth: parseFloat(edge.borderTopWidth),
								edge: edge.borderTopColor,
								token: getComputedStyle(probe).borderTopColor,
								edgeOnFill: composite(edge.borderTopColor, fillCss)
							});
						}
					}
					host.remove();
					return { tokens, cards: out };`
				),
				{
					names: ['--ergo-on-surface', ...SURFACES],
					variants: CARD_VARIANTS,
					surfaces: SURFACES,
					theme: scheme,
					html: Object.fromEntries(CARD_VARIANTS.map((v) => [v.name, CARD_HTML(v.cls)]))
				}
			);

		/*
		 * The surface and the text are tokens, stated rather than inherited, so
		 * a card in a dark region is a dark card and its text is the token held
		 * to 4.5:1 on it.
		 */
		test('each variant paints its surface and text, in its own region', async ({ page }) => {
			const { tokens, cards } = await measure(page);
			const wrong = [];
			for (const card of cards) {
				const variant = CARD_VARIANTS.find((v) => v.name === card.variant);
				const expected = {
					fill: tokens[variant.surface].rgb,
					text: tokens['--ergo-on-surface'].rgb
				};
				for (const [part, rgb] of Object.entries(expected)) {
					if (String(card[part]) !== String(rgb)) {
						wrong.push(`${card.variant} ${part} on ${card.surface}: ${card[part]}, not ${rgb}`);
					}
				}
			}
			expect(wrong, `In the ${scheme} scheme these card parts are not their tokens`).toEqual([]);
		});

		/*
		 * The edge is what makes the card a region (in light, raised on the page is
		 * about 1.05:1, and raised on raised is nothing). A grouping cue has no WCAG
		 * floor; the library holds it at 1.5:1 against both sides, chosen, not cited.
		 */
		test('its edge is the divider colour, and visible against both sides', async ({ page }) => {
			const { cards } = await measure(page);
			const short = [];
			for (const card of cards) {
				const where = `${card.variant} on ${card.surface}`;
				if (card.edgeStyle !== 'solid' || card.edgeWidth < 1) short.push(`${where}: no edge`);
				if (card.edge !== card.token) short.push(`${where}: edge ${card.edge}, not ${card.token}`);
				// The edge is drawn inside the card, over its fill; the line is seen against
				// the fill on one side and the surface outside on the other.
				for (const [side, under] of [
					['its own surface', card.fill],
					['the surface outside it', card.ground]
				]) {
					const ratio = contrastRgb(card.edgeOnFill, under);
					if (ratio < 1.5) short.push(`${where}, against ${side}: ${ratio.toFixed(2)}:1`);
				}
			}
			expect(short, `In the ${scheme} scheme`).toEqual([]);
		});
	});
}

test.describe('Contract: ergo-card', () => {
	test.beforeEach(async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.desktop);
		await page.goto('/', { waitUntil: 'networkidle' });
		await waitForStyleSettle(page);
		await unpinDocsTheme(page);
	});

	test('empty, it is one line: half a line of padding on every side, one line below', async ({
		page
	}) => {
		const host = await layIn(page, '<article class="ergo-card"></article>');
		const measured = await host.evaluate((root) => {
			const card = root.firstElementChild;
			const cs = getComputedStyle(card);
			return {
				line: parseFloat(getComputedStyle(document.body).lineHeight),
				height: card.getBoundingClientRect().height,
				padding: [cs.paddingTop, cs.paddingRight, cs.paddingBottom, cs.paddingLeft].map(parseFloat),
				margin: [cs.marginTop, cs.marginBottom].map(parseFloat)
			};
		});
		const half = measured.line / 2;
		expect(measured.height, 'one line tall').toBeCloseTo(measured.line, 2);
		expect(measured.padding, 'half a line on every side').toEqual([half, half, half, half]);
		expect(measured.margin, 'none above, one line below').toEqual([0, measured.line]);
	});

	/*
	 * The padding is the whole inset, so the first child's top margin and the
	 * last child's bottom margin are zero. Between them the children keep the
	 * margins and the trim they have outside a card.
	 */
	test('its padding is the whole inset, and its children are spaced as outside it', async ({
		page
	}) => {
		const host = await layIn(
			page,
			'<p>Outside.</p>' + CARD_HTML('', '<h2>Title</h2><p>One.</p><p>Two.</p>')
		);
		const measured = await host.evaluate((root) => {
			const outside = getComputedStyle(root.firstElementChild);
			const children = [...root.querySelector('.ergo-card').children].map((el) =>
				getComputedStyle(el)
			);
			return {
				firstTop: parseFloat(children[0].marginTop),
				lastBottom: parseFloat(children.at(-1).marginBottom),
				middleBottom: parseFloat(children[1].marginBottom),
				outsideBottom: parseFloat(outside.marginBottom),
				outsideTrim: outside.textBoxTrim,
				trims: children.slice(1).map((cs) => cs.textBoxTrim)
			};
		});
		expect(measured.firstTop, 'the first child adds nothing above').toBe(0);
		expect(measured.lastBottom, 'the last child adds nothing below').toBe(0);
		expect(measured.outsideBottom, 'precondition: a paragraph has a bottom margin').toBeGreaterThan(
			0
		);
		expect(measured.middleBottom, 'a paragraph inside keeps its own margin').toBe(
			measured.outsideBottom
		);
		expect(measured.trims, 'a paragraph inside keeps its own trim').toEqual([
			measured.outsideTrim,
			measured.outsideTrim
		]);
	});

	test('a card of whole lines of text is whole lines tall', async ({ page, browserName }) => {
		const host = await layIn(
			page,
			CARD_HTML(
				'',
				'<p>A paragraph long enough to wrap onto a second line in a narrow card, with <code>code</code> in it.</p><p class="ergo-trim-off">An untrimmed one.</p><p>Two.</p>'
			),
			{ width: '20rem' }
		);
		const measured = await host.evaluate((root) => ({
			line: parseFloat(getComputedStyle(document.body).lineHeight),
			height: root.firstElementChild.getBoundingClientRect().height
		}));
		expect(
			offTheLines(
				[{ name: 'card', y: measured.height }],
				measured.line,
				lineTolerance(browserName, 3)
			)
		).toEqual([]);
	});

	/*
	 * The card's half-line padding puts a compact-trimmed paragraph, whose
	 * baselines sit half a line below its top, on the lines.
	 */
	test('a compact-trimmed paragraph in it has its baselines on the lines', async ({
		page,
		browserName
	}) => {
		const words =
			'A compact-trimmed paragraph long enough to wrap onto a second line in a narrow card.';
		// Probes in the markup, not added after layout: Chromium lays out a trimmed block wrongly after an edit.
		const probed = words
			.split(' ')
			.map((word) => `${word}<i data-probe style="display: inline-block; width: 0; height: 0"></i>`)
			.join(' ');
		const host = await layIn(page, CARD_HTML('', `<p class="ergo-trim-ex-compact">${probed}</p>`), {
			width: '20rem'
		});
		const measured = await host.evaluate((root) => {
			const card = root.firstElementChild.getBoundingClientRect().top;
			const ys = [...root.querySelectorAll('[data-probe]')].map(
				(probe) => probe.getBoundingClientRect().bottom - card
			);
			return { line: parseFloat(getComputedStyle(document.body).lineHeight), ys };
		});
		expect(new Set(measured.ys.map(Math.round)).size, 'precondition: it wraps').toBeGreaterThan(1);
		expect(
			offTheLines(
				measured.ys.map((y) => ({ name: 'baseline', y })),
				measured.line,
				lineTolerance(browserName, 1)
			)
		).toEqual([]);
	});

	/* Each compact block gives back below what it saves above, or every second one is half a line off. */
	test('a compact card is whole lines, however many blocks it holds', async ({
		page,
		browserName
	}) => {
		for (const blocks of [
			'<p>One</p>',
			'<p>One</p><p>Two</p>',
			'<p>One</p><p>Two</p><p>Three</p>'
		]) {
			const host = await layIn(
				page,
				`<article class="ergo-card ergo-trim-ex-compact">${blocks}</article>`,
				{ width: '20rem' }
			);
			const measured = await host.evaluate((root) => {
				const card = root.firstElementChild.getBoundingClientRect();
				return {
					line: parseFloat(getComputedStyle(document.body).lineHeight),
					out: [
						{ name: 'card height', y: card.height },
						...[...root.querySelectorAll('p')].map((p) => ({
							name: `${p.textContent} baseline`,
							y:
								p.getBoundingClientRect().bottom -
								parseFloat(getComputedStyle(p).paddingBottom) -
								card.top
						}))
					]
				};
			});
			expect(
				offTheLines(measured.out, measured.line, lineTolerance(browserName, 4)),
				blocks
			).toEqual([]);
		}
	});

	test('under forced colours the edge is still drawn', async ({ page, browserName }) => {
		test.skip(
			browserName !== 'chromium',
			'WebKit matches the media query without forcing colours; see the focus contract'
		);
		await page.emulateMedia({ forcedColors: 'active' });
		await waitForStyleSettle(page);
		expect(
			await page.evaluate(() => matchMedia('(forced-colors: active)').matches),
			'precondition: forced colours must be active'
		).toBe(true);

		const host = await layIn(page, CARD_HTML());
		const measured = await host.evaluate(
			new Function(
				'root',
				`${RESOLVE_FN}
				const edge = getComputedStyle(root.firstElementChild, '::after');
				return {
					style: edge.borderTopStyle,
					width: parseFloat(edge.borderTopWidth),
					colour: toRgb(edge.borderTopColor),
					page: toRgb(getComputedStyle(root).backgroundColor)
				};`
			)
		);
		expect(measured.style).toBe('solid');
		expect(measured.width).toBeGreaterThanOrEqual(1);
		expect(contrastRgb(measured.colour, measured.page)).toBeGreaterThanOrEqual(3);
	});
});

test.describe('Contract: ergo-breadcrumb', () => {
	/*
	 * Generated content is announced in every current engine, so a separator of
	 * `content: "/"` alone reads "Docs slash Components slash Breadcrumb". The
	 * alt-text form `content: "/" / ""` draws the glyph and adds nothing to the
	 * name. A snapshot cannot see this: both spellings render identically.
	 */
	test('separators are drawn without being announced', async ({ page }) => {
		await page.goto('/docs/extra/components/breadcrumb');
		await waitForStyleSettle(page);

		const separators = await page.evaluate(() => {
			const items = [...document.querySelectorAll('[data-testid="breadcrumb"] li')];
			return items.map((li) => getComputedStyle(li, '::before').content);
		});

		// First item has no separator; the rest draw one with empty alt text.
		expect(separators.length).toBeGreaterThan(1);
		expect(separators[0], 'the first item must not be preceded by a separator').toBe('none');
		for (const content of separators.slice(1)) {
			expect(content, 'separator must use the alt-text form: content: "/" / ""').toMatch(
				/\/\s*""$/
			);
		}
	});

	test('a single-item trail draws no separator', async ({ page }) => {
		await page.goto('/docs/extra/components/breadcrumb');
		await waitForStyleSettle(page);

		/*
		 * Asserted beside a trail that does draw one: on its own, "no ::before"
		 * is satisfied by no stylesheet at all.
		 */
		const contents = await page.evaluate(() => ({
			lone: getComputedStyle(
				document.querySelector('[data-testid="breadcrumb-short"] li'),
				'::before'
			).content,
			second: getComputedStyle(
				document.querySelectorAll('[data-testid="breadcrumb"] li')[1],
				'::before'
			).content
		}));

		expect(contents.second, 'precondition: a multi-item trail must draw separators').not.toBe(
			'none'
		);
		expect(contents.lone).toBe('none');
	});

	test('the current page is distinguished visually, not only by aria-current', async ({ page }) => {
		await page.goto('/docs/extra/components/breadcrumb');
		await waitForStyleSettle(page);

		const compared = await page.evaluate(() => {
			const root = document.querySelector('[data-testid="breadcrumb"]');
			const current = root.querySelector('[aria-current="page"]');
			const other = root.querySelector('a:not([aria-current])');
			const read = (el) => {
				const s = getComputedStyle(el);
				return { weight: s.fontWeight, decoration: s.textDecorationLine };
			};
			return { current: read(current), other: read(other) };
		});

		expect(
			compared.current.weight !== compared.other.weight ||
				compared.current.decoration !== compared.other.decoration,
			'the trail ends on something that looks like every other link'
		).toBe(true);
	});
});

test.describe('Contract: ergo-pagination', () => {
	/*
	 * The densest row of small targets in a typical interface, and a mis-tap
	 * costs a page load. WCAG 2.5.5 (AAA) asks 44px.
	 */
	test('every page target meets --ergo-touch-min', async ({ page }) => {
		await page.goto('/docs/extra/components/pagination');
		await waitForStyleSettle(page);

		const measured = await page.evaluate(() => {
			/*
			 * Resolved by laying the token on an element, not by parsing it:
			 * parseFloat() of a rem value compares pixels against a bare number,
			 * and passed before the component existed.
			 */
			const probe = document.createElement('div');
			probe.style.cssText = 'position:absolute;visibility:hidden;height:var(--ergo-touch-min)';
			document.body.appendChild(probe);
			const min = probe.getBoundingClientRect().height;
			probe.remove();

			const links = [...document.querySelectorAll('[data-testid="pagination"] a')];
			return {
				min,
				targets: links.map((a) => {
					const r = a.getBoundingClientRect();
					return { label: a.textContent.trim(), width: r.width, height: r.height };
				})
			};
		});

		// 24 is the WCAG 2.5.8 AA floor. A token resolving below that is a unit
		// mistake, not a design decision, and would make the loop meaningless.
		expect(
			measured.min,
			'precondition: --ergo-touch-min must resolve to a plausible pixel size'
		).toBeGreaterThanOrEqual(24);
		expect(measured.targets.length).toBeGreaterThan(0);
		for (const t of measured.targets) {
			expect(t.height, `"${t.label}" is ${t.height}px tall`).toBeGreaterThanOrEqual(measured.min);
			expect(t.width, `"${t.label}" is ${t.width}px wide`).toBeGreaterThanOrEqual(measured.min);
		}
	});

	test('the truncation ellipsis is neither focusable nor announced', async ({ page }) => {
		await page.goto('/docs/extra/components/pagination');
		await waitForStyleSettle(page);

		const gaps = await page.evaluate(() =>
			[
				...document.querySelectorAll('[data-testid="pagination-truncated"] .ergo-pagination-gap')
			].map((el) => ({
				tag: el.tagName.toLowerCase(),
				hidden: el.getAttribute('aria-hidden'),
				tabindex: el.getAttribute('tabindex')
			}))
		);

		expect(gaps.length).toBeGreaterThan(0);
		for (const gap of gaps) {
			expect(gap.tag, 'an ellipsis is not a destination, so it must not be a link').not.toBe('a');
			expect(gap.hidden).toBe('true');
			expect(gap.tabindex, 'nothing should put the gap in the tab order').toBeNull();
		}
	});
});
