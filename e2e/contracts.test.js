/**
 * Contract tests: computed values against the claims the library makes. Not
 * snapshots, because a snapshot ratifies whatever rendered when it was
 * captured: the select snapshots encoded a control with no arrow, and the
 * typography ones the wrong font. Each test names the claim it enforces.
 * See docs/decisions/2026-08-09-contract-tests-over-snapshots.md.
 */

import { expect, test } from '@playwright/test';
import { rgb as contrastRgb } from 'wcag-contrast';
import {
	CURRENTCOLOR_TINT_CEILING,
	VIEWPORTS,
	installUsedFontSize,
	waitForStyleSettle
} from './fixtures.js';
import { compileImports } from './compile.js';

/** The whole library, compiled once, for a page with none of the docs' CSS. */
let compiledLibrary;
const libraryCss = async () => (compiledLibrary ??= await compileImports(['@ergoui/ergoui']));

/**
 * The type scale in x-height units (1u = 1/12 rem), written out here rather
 * than read from the CSS, so the test holds the spec instead of mirroring it.
 * Octaves: 2u per step to 16u, 4u per step above.
 */
const TYPE_SCALE_UNITS = {
	xs: 8,
	sm: 10,
	base: 12,
	lg: 14,
	xl: 16,
	'2xl': 20,
	'3xl': 24,
	'4xl': 28,
	'5xl': 32
};

/** Fonts declared on the typography spec page, with the family each must resolve to. */
const FONTS = [
	{ utility: 'ergo-font-B612', expect: /B612/i },
	{ utility: 'ergo-font-Roboto', expect: /Roboto/i },
	{ utility: 'ergo-font-Inter', expect: /Inter/i },
	{ utility: 'ergo-font-EB_Garamond', expect: /EB Garamond/i }
];

/** Tolerance for rendered x-height vs. target. Hinting and rounding cost ~1%. */
const X_HEIGHT_TOLERANCE = 0.02;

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

test.describe('Contract: typography', () => {
	test.beforeEach(async ({ page }) => {
		await installUsedFontSize(page);
		await page.setViewportSize(VIEWPORTS.desktop);
		await page.goto('/docs/typography', { waitUntil: 'networkidle' });
		await page.evaluate(() => document.fonts.ready);
		await waitForStyleSettle(page);
	});

	// CLAIM: ergo-font-* sets font-family.
	for (const { utility, expect: expected } of FONTS) {
		test(`${utility} applies its font-family`, async ({ page }) => {
			const family = await page
				.locator(`.${utility}`)
				.first()
				.evaluate((el) => getComputedStyle(el).fontFamily);

			expect(
				family,
				`${utility} must resolve to ${expected}, got "${family}". ` +
					`A bare \`*\` in a declaration value is not substituted by Tailwind — ` +
					`\`font-family: *, sans-serif\` ships literally and is dropped as invalid.`
			).toMatch(expected);
		});
	}

	// CLAIM: each step's x-height is its units, in every face. One test per face:
	// every step is measured in one load, and the failure lists every miss.
	for (const { utility } of FONTS) {
		test(`${utility} renders every step at its target x-height`, async ({ page }) => {
			// Probes, not the spec page: it renders only three steps, and the
			// contract belongs to the utilities.
			const measured = await page.evaluate(
				({ utility, scale }) => {
					const rootPx = parseFloat(getComputedStyle(document.documentElement).fontSize);
					const canvas = document.createElement('canvas').getContext('2d');
					const host = document.createElement('div');
					document.body.appendChild(host);

					const out = Object.entries(scale).map(([size, units]) => {
						const probe = document.createElement('span');
						probe.className = `${utility} ergo-text-${size}`;
						probe.textContent = 'x';
						host.appendChild(probe);
						const cs = getComputedStyle(probe);
						// At the size the face is drawn, not the nominal size: see
						// installUsedFontSize.
						canvas.font = `${cs.fontWeight} ${window.ergoUsedFontSize(probe)}px ${cs.fontFamily}`;
						return {
							size,
							fontSize: cs.fontSize,
							targetPx: (units / 12) * rootPx,
							xHeightPx: canvas.measureText('x').actualBoundingBoxAscent
						};
					});

					host.remove();
					return out;
				},
				{ utility, scale: TYPE_SCALE_UNITS }
			);

			const off = measured
				.map((m) => ({ ...m, error: m.xHeightPx / m.targetPx - 1 }))
				.filter((m) => Math.abs(m.error) >= X_HEIGHT_TOLERANCE);

			expect(
				off.map((m) => m.size),
				`x-height missed target on ${off.length}/${measured.length} steps:\n` +
					off
						.map(
							(m) =>
								`    ergo-text-${m.size}: ${m.xHeightPx.toFixed(2)}px vs ` +
								`${m.targetPx.toFixed(2)}px target (${(m.error * 100).toFixed(1)}%)`
						)
						.join('\n') +
					`\n  Two causes produce this: font-size-adjust is not reaching the probe ` +
					`(overridden, or unsupported by this engine), or the font-size is not ` +
					`twice the step's target.`
			).toEqual([]);
		});
	}

	// CLAIM: ergo-text-* needs nothing but itself: a font-size and an adjust give
	// the step in whatever face the page is in, with no ergo-font-* or metrics.
	test('ergo-text-* needs no ergo-font-* and no metrics', async ({ page }) => {
		const result = await page.evaluate(() => {
			// Mounted on <body>, outside the wrapper the docs layout puts
			// ergo-font-B612 on, under a size no step would produce.
			const host = document.createElement('div');
			host.style.fontSize = '100px';
			document.body.appendChild(host);
			const probe = document.createElement('span');
			probe.className = 'ergo-text-base';
			probe.textContent = 'x';
			host.appendChild(probe);
			const style = getComputedStyle(probe);
			const out = {
				root: parseFloat(getComputedStyle(document.documentElement).fontSize),
				fontSize: parseFloat(style.fontSize),
				adjust: style.fontSizeAdjust
			};
			host.remove();
			return out;
		});

		expect(result.fontSize, 'the base step is a nominal 2rem').toBeCloseTo(2 * result.root, 2);
		expect(result.adjust, 'and the adjust draws its face at half of it').toBe('0.5');
	});
});

test.describe('Contract: select affordance', () => {
	// CLAIM: the select has an arrow. It sets appearance: none, so without the
	// replacement arrow it reads as a text input.
	test('select renders a dropdown arrow', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.desktop);
		await page.goto('/docs/defaults/forms/select', { waitUntil: 'networkidle' });
		await waitForStyleSettle(page);

		const { backgroundImage, appearance } = await page
			.locator('select:not([multiple])')
			.first()
			.evaluate((el) => {
				const cs = getComputedStyle(el);
				return { backgroundImage: cs.backgroundImage, appearance: cs.appearance };
			});

		expect(appearance, 'precondition: select suppresses the native arrow').toBe('none');
		expect(
			backgroundImage,
			`background-image is "${backgroundImage}". The arrow is the --ergo-select-arrow ` +
				`token; it was light-dark(), which the build lowers to custom properties that ` +
				`exist only beside a color-scheme declaration.`
		).not.toBe('none');
	});
});

test.describe('Contract: form control contrast', () => {
	// CLAIM: control borders meet WCAG 1.4.11's 3:1, which axe cannot check.
	// Controls only: a fieldset border is a grouping affordance (the legend
	// carries the semantics), so it uses the lighter --ergo-border-subtle-color.
	const CONTROLS = [
		{ label: 'text input', selector: 'input[type="text"]' },
		{ label: 'textarea', selector: 'textarea' },
		{ label: 'select', selector: 'select:not([multiple])' },
		{ label: 'button', selector: 'button' },
		{ label: 'color input', selector: 'input[type="color"]' }
	];

	for (const { label, selector } of CONTROLS) {
		test(`${label} border meets 3:1 (WCAG 1.4.11)`, async ({ page }) => {
			await page.setViewportSize(VIEWPORTS.desktop);
			await page.goto('/docs/defaults/forms', { waitUntil: 'networkidle' });
			await waitForStyleSettle(page);

			const target = page.locator(selector).first();
			await expect(target, `precondition: ${label} exists on the forms page`).toBeAttached();

			const { border, backdrop, width } = await target.evaluate(
				new Function(
					'el',
					`${COMPOSITE_FN}
					const cs = getComputedStyle(el);
					const bg = backdropOf(el);
					return {
						width: parseFloat(cs.borderTopWidth),
						border: composite(cs.borderTopColor, bg),
						backdrop: composite(bg, 'rgb(255,255,255)')
					};`
				)
			);

			expect(width, `${label} must have a rendered border to meet 1.4.11`).toBeGreaterThan(0);

			const ratio = contrastRgb(border, backdrop);
			expect(
				ratio,
				`${label} border is ${ratio.toFixed(2)}:1 against its background, below the 3:1 ` +
					`required by WCAG 1.4.11. Raise the color-mix percentage.`
			).toBeGreaterThanOrEqual(3);
		});
	}
	// The placeholder's 4.5:1 is held in both schemes by 'opacity-muted text
	// keeps 4.5:1' below.
});

test.describe('Contract: touch targets', () => {
	// CLAIM: checkbox and radio targets meet --ergo-touch-min.
	for (const type of ['checkbox', 'radio']) {
		test(`${type} target meets --ergo-touch-min`, async ({ page }) => {
			await page.setViewportSize(VIEWPORTS.mobile);
			await page.goto('/docs/defaults/forms/checkbox-radio', { waitUntil: 'networkidle' });
			await waitForStyleSettle(page);

			const { target, touchMin, controlSize } = await page
				.locator(`input[type="${type}"]`)
				.first()
				.evaluate((el) => {
					const control = el.getBoundingClientRect();
					// A wrapping label is a legitimate way to reach the size:
					// measure the hit area, not the control.
					const hit = el.closest('label')?.getBoundingClientRect() ?? control;
					const rootPx = parseFloat(getComputedStyle(document.documentElement).fontSize);
					const min = getComputedStyle(document.documentElement)
						.getPropertyValue('--ergo-touch-min')
						.trim();
					return {
						target: { width: hit.width, height: hit.height },
						controlSize: { width: control.width, height: control.height },
						touchMin: parseFloat(min) * (min.endsWith('rem') ? rootPx : 1)
					};
				});

			expect(
				target.height,
				`effective ${type} target is ${target.width.toFixed(0)}×${target.height.toFixed(0)}px ` +
					`(control itself ${controlSize.width.toFixed(0)}×${controlSize.height.toFixed(0)}px), ` +
					`below --ergo-touch-min of ${touchMin}px.`
			).toBeGreaterThanOrEqual(touchMin);
		});
	}

	// UAs ignore a border on a native-appearance checkbox, so a declared border
	// must compute to more than zero, or not be declared (nor described in the docs).
	test('checkbox border declaration is not inert', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.desktop);
		await page.goto('/docs/defaults/forms/checkbox-radio', { waitUntil: 'networkidle' });
		await waitForStyleSettle(page);

		const { declared, computed } = await page
			.locator('input[type="checkbox"]')
			.first()
			.evaluate((el) => {
				// Rules are nested in @layer base, so keep each rule and descend.
				// CSSStyleRule exposes an empty cssRules for CSS nesting, so a
				// `r.cssRules ? recurse : [r]` ternary drops every style rule.
				const flatten = (rules) =>
					[...rules].flatMap((r) => [r, ...(r.cssRules ? flatten(r.cssRules) : [])]);
				const all = [...document.styleSheets].flatMap((s) => {
					try {
						return flatten(s.cssRules);
					} catch {
						return []; // cross-origin sheet
					}
				});
				return {
					// Minified output drops the quotes: input[type=checkbox]
					declared: all.some(
						(r) =>
							/\[type=['"]?checkbox['"]?\]/.test(r.selectorText ?? '') && r.style?.borderTopWidth
					),
					computed: parseFloat(getComputedStyle(el).borderTopWidth)
				};
			});

		expect(
			!declared || computed > 0,
			`a border is declared on input[type=checkbox] but computes to ${computed}px — ` +
				`UAs ignore border on native-appearance checkboxes. Remove the declaration ` +
				`and the docs copy describing it.`
		).toBe(true);
	});
});

test.describe('Contract: screen-reader-only content', () => {
	// Asserts that the class does the right thing, not that it exists: a class
	// that generates nothing would pass an existence check.
	test('ergo-sr-only clips content without removing it from the a11y tree', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.desktop);
		await page.goto('/docs/utils/accessibility', { waitUntil: 'networkidle' });
		await waitForStyleSettle(page);

		const target = page.locator('.ergo-sr-only').first();
		await expect(target).toHaveCount(1);

		const measured = await target.evaluate((el) => {
			const s = getComputedStyle(el);
			const r = el.getBoundingClientRect();
			return {
				position: s.position,
				display: s.display,
				visibility: s.visibility,
				overflow: s.overflow,
				clipPath: s.clipPath,
				width: r.width,
				height: r.height,
				text: el.textContent?.trim() ?? ''
			};
		});

		// Painted away.
		expect(measured.position).toBe('absolute');
		expect(measured.overflow).toBe('hidden');
		expect(measured.width).toBeLessThanOrEqual(1.5);
		expect(measured.height).toBeLessThanOrEqual(1.5);
		expect(
			measured.clipPath,
			'clip-path must actually resolve — the predecessor used clip-[rect(0,0,0,0)], ' +
				'which Tailwind 4 does not recognise and silently emitted nothing'
		).not.toBe('none');

		// Still announced: display: none or visibility: hidden would drop it from
		// the accessibility tree.
		expect(measured.display).not.toBe('none');
		expect(measured.visibility).not.toBe('hidden');
		expect(measured.text.length).toBeGreaterThan(0);
	});
});

test.describe('Contract: embedded content', () => {
	test('a wide image is contained by its box rather than overflowing it', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.laptop);
		await page.goto('/docs/defaults/embedded');
		await waitForStyleSettle(page);

		const measured = await page.evaluate(() => {
			const img = document.querySelector('[data-testid="wide-image"]');
			return {
				intrinsic: img.naturalWidth,
				rendered: img.getBoundingClientRect().width,
				container: img.parentElement.getBoundingClientRect().width,
				documentScrollsSideways: document.documentElement.scrollWidth > window.innerWidth
			};
		});

		// Precondition: an image that already fits proves nothing about max-width.
		expect(
			measured.intrinsic,
			'precondition: the demo image must be wider than its container'
		).toBeGreaterThan(measured.container);

		expect(measured.rendered).toBeLessThanOrEqual(measured.container + 1);
		expect(
			measured.documentScrollsSideways,
			'the page scrolls horizontally — the containment rule is not doing its job'
		).toBe(false);
	});

	test('a constrained image keeps its aspect ratio', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.laptop);
		await page.goto('/docs/defaults/embedded');
		await waitForStyleSettle(page);

		/*
		 * The image with width/height attributes. Without `height: auto` the
		 * attribute stays authoritative while max-width shrinks the width, and the
		 * image is stretched.
		 */
		const measured = await page.evaluate(() => {
			const img = document.querySelector('[data-testid="attributed-image"]');
			const rect = img.getBoundingClientRect();
			return { ratio: rect.width / rect.height, intrinsic: img.naturalWidth / img.naturalHeight };
		});

		expect(measured.ratio).toBeCloseTo(measured.intrinsic, 1);
	});

	/*
	 * Preflight caps only `img` and `video`, so this is the part of embedded.css
	 * that is not duplication, and the part that would regress if the file were
	 * deleted as "preflight already does this". They stay `display: block`:
	 * preflight sets it, and the library does not override the reset.
	 */
	test('containment covers the elements preflight leaves uncapped', async ({ page }) => {
		await page.goto('/docs/defaults/embedded');
		await waitForStyleSettle(page);

		const capped = await page.evaluate(() =>
			['svg', 'canvas', 'iframe', 'audio', 'object'].map((tag) => {
				const el = document.querySelector(tag);
				return { tag, present: Boolean(el), maxWidth: el && getComputedStyle(el).maxWidth };
			})
		);

		for (const { tag, present, maxWidth } of capped) {
			expect(present, `precondition: the spec page must render a <${tag}>`).toBe(true);
			expect(maxWidth, `<${tag}> has no containment — preflight does not cap it either`).toBe(
				'100%'
			);
		}
	});
});

test.describe('Contract: edits and annotation', () => {
	/*
	 * With --ergo-link-color `inherit` by default, the underline is the only
	 * thing marking a link, so another element wearing it is a false affordance.
	 */
	test('no annotated element shares the link underline style', async ({ page }) => {
		await page.goto('/docs/defaults/edits');
		await waitForStyleSettle(page);

		const styles = await page.evaluate(() => {
			const read = (selector) => {
				const el = document.querySelector(`[data-testid="underline-demo"] ${selector}`);
				const s = getComputedStyle(el);
				return { line: s.textDecorationLine, style: s.textDecorationStyle };
			};
			return { link: read('a'), ins: read('ins'), abbr: read('abbr'), u: read('u') };
		});

		expect(styles.link.line).toContain('underline');
		for (const name of ['ins', 'abbr', 'u']) {
			expect(styles[name].line, `${name} should still be underlined`).toContain('underline');
			expect(
				styles[name].style,
				`${name} has the same underline style as a link (${styles.link.style}) — ` +
					`with --ergo-link-color at its default, that is indistinguishable from one`
			).not.toBe(styles.link.style);
		}
	});

	test('strike-through survives the small end of the type scale', async ({ page }) => {
		await page.goto('/docs/defaults/edits');
		await waitForStyleSettle(page);

		const thickness = await page.evaluate(() => {
			const el = document.querySelector('[data-testid="strike-demo-xs"] del');
			return parseFloat(getComputedStyle(el).textDecorationThickness);
		});
		// A deletion nobody sees reverses the meaning rather than softening it.
		expect(thickness).toBeGreaterThanOrEqual(1);
	});

	test('emphasis nested in emphasis stays visible', async ({ page }) => {
		await page.goto('/docs/defaults/edits');
		await waitForStyleSettle(page);

		const styles = await page.evaluate(() => {
			const outer = document.querySelector('[data-testid="italic-nesting"] em');
			const inner = outer.querySelector('em');
			return { outer: getComputedStyle(outer).fontStyle, inner: getComputedStyle(inner).fontStyle };
		});

		expect(styles.outer).toBe('italic');
		expect(styles.inner, 'italic inside italic renders identically to its surroundings').toBe(
			'normal'
		);
	});
});

test.describe('Contract: table footers', () => {
	test('tfoot is separated from the rows it summarises', async ({ page }) => {
		await page.goto('/docs/defaults/tables');
		await waitForStyleSettle(page);

		const widths = await page.evaluate(() => {
			const table = document.querySelector('[data-testid="footer-table"]');
			const px = (el, prop) => parseFloat(getComputedStyle(el)[prop]);
			const rows = table.querySelectorAll('tbody tr');
			return {
				head: px(table.querySelector('thead th'), 'borderBottomWidth'),
				body: px(table.querySelector('tbody td'), 'borderBottomWidth'),
				lastRow: px(rows[rows.length - 1].querySelector('td, th'), 'borderBottomWidth'),
				foot: px(table.querySelector('tfoot th'), 'borderTopWidth')
			};
		});

		// Doubled, mirroring thead on the other edge of the data: with separate
		// borders, the footer's top sits under the last row's bottom.
		expect(widths.head, 'thead doubles the row border').toBe(2 * widths.body);
		expect(widths.foot + widths.lastRow, 'tfoot and the last row double it too').toBe(widths.head);
	});
});

/*
 * Navigation components. Each assertion is a claim their spec pages make.
 */

/**
 * The spacing scale in x-height units (1u = 1/12 rem), written out rather than
 * read from core/spacing-scale.css. Tailwind's quantum (0.25rem) is exactly 3u, which lets
 * one rem scale serve the type scale, the tiers and Tailwind at once.
 */
const SPACE_SCALE_UNITS = {
	'0-5': 1.5,
	1: 3,
	2: 6,
	3: 9,
	4: 12,
	6: 18,
	7: 21,
	8: 24,
	9: 27,
	10: 30,
	12: 36,
	14: 42,
	16: 48,
	20: 60,
	24: 72,
	32: 96
};

test.describe('Contract: spacing scale', () => {
	test.beforeEach(async ({ page }) => {
		await page.goto('/docs/breakpoints');
		await waitForStyleSettle(page);
	});

	/*
	 * Every step is a multiple of 1/12rem, the type scale's unit, so spacing and
	 * type stay one grid.
	 */
	test('every step is an exact multiple of the 1/12rem x-height unit', async ({ page }) => {
		const measured = await page.evaluate((names) => {
			const rootPx = parseFloat(getComputedStyle(document.documentElement).fontSize);
			const probe = document.createElement('div');
			probe.style.cssText = 'position:absolute;visibility:hidden;';
			document.body.appendChild(probe);
			const out = {};
			for (const name of names) {
				probe.style.height = `var(--ergo-space-${name})`;
				out[name] = probe.getBoundingClientRect().height / rootPx; // in rem
			}
			probe.remove();
			return out;
		}, Object.keys(SPACE_SCALE_UNITS));

		for (const [name, units] of Object.entries(SPACE_SCALE_UNITS)) {
			expect(measured[name], `--ergo-space-${name} should be ${units}u`).toBeCloseTo(units / 12, 4);
		}
	});

	/*
	 * Why the scale is in rem: core/responsive-rem.css scales the root per tier, and
	 * spacing must ride it. An em scale would pass the test above and fail this.
	 */
	test('spacing scales with the device tier, like every other rem token', async ({ page }) => {
		const read = async () =>
			page.evaluate(() => {
				const probe = document.createElement('div');
				probe.style.cssText = 'position:absolute;visibility:hidden;height:var(--ergo-space-4)';
				document.body.appendChild(probe);
				const px = probe.getBoundingClientRect().height;
				const rootPx = parseFloat(getComputedStyle(document.documentElement).fontSize);
				probe.remove();
				return { px, rootPx };
			});

		await page.setViewportSize(VIEWPORTS.mobile);
		await waitForStyleSettle(page);
		const mobile = await read();

		await page.setViewportSize(VIEWPORTS.desktop);
		await waitForStyleSettle(page);
		const desktop = await read();

		expect(desktop.rootPx, 'the tier must actually change the root').toBeGreaterThan(mobile.rootPx);
		// space-4 is 1rem at every tier, so it must grow in the same proportion.
		expect(desktop.px / mobile.px).toBeCloseTo(desktop.rootPx / mobile.rootPx, 3);
	});

	/*
	 * The Tailwind bridge: every Tailwind spacing utility is
	 * calc(var(--spacing) * n), so deriving from the same variable makes `gap-4`
	 * and `ergo-lt-stack` agree by construction.
	 */
	test('retuning Tailwind --spacing at the root retunes the ErgoUI scale', async ({ page }) => {
		const measured = await page.evaluate(() => {
			const probe = document.createElement('div');
			probe.style.cssText = 'position:absolute;visibility:hidden;height:var(--ergo-space-4)';
			document.body.appendChild(probe);

			const before = probe.getBoundingClientRect().height;
			// Where Tailwind's @theme puts it, and the only place that works: see below.
			document.documentElement.style.setProperty('--spacing', '0.5rem');
			const after = probe.getBoundingClientRect().height;

			document.documentElement.style.removeProperty('--spacing');
			probe.remove();
			return { before, after };
		});

		expect(measured.after / measured.before).toBeCloseTo(2, 2);
	});

	/*
	 * The bridge is root-scoped: --ergo-space-* is declared on :root, so its
	 * var(--spacing) substitutes there, and a --spacing set lower down cannot
	 * reach it. A consumer cannot retune ErgoUI spacing for one subtree, and
	 * should find that out here rather than by debugging.
	 */
	test('a subtree --spacing does NOT retune the scale', async ({ page }) => {
		const measured = await page.evaluate(() => {
			const host = document.createElement('div');
			host.style.setProperty('--spacing', '0.5rem');
			const probe = document.createElement('div');
			probe.style.cssText = 'position:absolute;visibility:hidden;height:var(--ergo-space-4)';
			host.appendChild(probe);
			document.body.appendChild(host);

			const inSubtree = probe.getBoundingClientRect().height;
			const rootPx = parseFloat(getComputedStyle(document.documentElement).fontSize);
			host.remove();
			return { inSubtree, rootPx };
		});

		// Still 1rem, not the 2rem a naive reading of the calc() would predict.
		expect(measured.inSubtree).toBeCloseTo(measured.rootPx, 1);
	});

	/*
	 * The fallback in each token carries the scale where --spacing is undefined,
	 * and a fallback nothing exercises quietly rots.
	 */
	test('the scale still resolves when --spacing is absent', async ({ page }) => {
		const px = await page.evaluate(() => {
			const frame = document.createElement('iframe');
			frame.style.cssText = 'position:absolute;visibility:hidden;width:400px;height:400px';
			document.body.appendChild(frame);
			const doc = frame.contentDocument;
			// A document with none of the library's CSS: --spacing is undefined here.
			doc.documentElement.style.fontSize = '16px';
			const probe = doc.createElement('div');
			probe.style.cssText =
				'height:calc(var(--spacing, 0.25rem) * 4);position:absolute;visibility:hidden';
			doc.body.appendChild(probe);
			const height = probe.getBoundingClientRect().height;
			frame.remove();
			return height;
		});

		expect(px, 'the 0.25rem fallback must carry the scale on its own').toBeCloseTo(16, 1);
	});
});

/**
 * Heading sizes in x-height units against the 12u base step, written out
 * rather than read from headings.css.
 */
const HEADING_UNITS = { h1: 24, h2: 20, h3: 16, h4: 14, h5: 12, h6: 12 };
const BASE_UNITS = 12;

test.describe('Contract: element defaults use the type scale', () => {
	test.beforeEach(async ({ page }) => {
		await installUsedFontSize(page);
		await page.goto('/docs/defaults/headings');
		await waitForStyleSettle(page);
	});

	/*
	 * Headings are the scale's units, written as ratios to the base step.
	 */
	test('every heading is its documented unit ratio to body text', async ({ page }) => {
		const measured = await page.evaluate((units) => {
			const host = document.createElement('div');
			document.body.appendChild(host);
			const size = (tag) => {
				const el = document.createElement(tag);
				el.textContent = 'x';
				host.appendChild(el);
				return parseFloat(getComputedStyle(el).fontSize);
			};
			const out = { p: size('p') };
			for (const tag of Object.keys(units)) out[tag] = size(tag);
			host.remove();
			return out;
		}, HEADING_UNITS);

		for (const [tag, u] of Object.entries(HEADING_UNITS)) {
			expect(
				measured[tag] / measured.p,
				`${tag} should be ${u}u against ${BASE_UNITS}u`
			).toBeCloseTo(u / BASE_UNITS, 2);
		}
	});

	/*
	 * A face changed without a step keeps the step. The heading ratios are em
	 * ratios, and the inherited font-size-adjust draws each face with its
	 * x-height at half its font-size, so the hierarchy is the same x-heights in
	 * any face. Measured in Georgia and Times New Roman, whose x-heights are the
	 * furthest from half their font-size of the faces to hand.
	 */
	for (const face of ['ergo-font-Georgia', 'ergo-font-Times_New_Roman']) {
		test(`${face} without a step keeps the x-heights of the scale`, async ({ page }) => {
			const measured = await page.evaluate((face) => {
				const ctx = document.createElement('canvas').getContext('2d');
				const read = (className) => {
					const host = document.createElement('div');
					if (className) host.className = className;
					document.body.appendChild(host);
					const xHeight = (tag) => {
						const el = document.createElement(tag);
						el.textContent = 'x';
						host.appendChild(el);
						const cs = getComputedStyle(el);
						ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${window.ergoUsedFontSize(el)}px ${cs.fontFamily}`;
						return ctx.measureText('x').actualBoundingBoxAscent;
					};
					const out = { p: xHeight('p'), h1: xHeight('h1'), h3: xHeight('h3') };
					host.remove();
					return out;
				};
				return { base: read(null), face: read(face) };
			}, face);

			expect(measured.face.p / measured.base.p, 'body text keeps its x-height').toBeCloseTo(1, 1);
			expect(measured.face.h1 / measured.face.p, 'h1 is 24u against 12u').toBeCloseTo(2, 1);
			expect(measured.face.h3 / measured.face.p, 'h3 is 16u against 12u').toBeCloseTo(16 / 12, 1);
		});
	}

	/*
	 * A heading stays proportional to the text it heads, wherever that text is
	 * sized from: ratios do that, absolute sizes cannot. Not because body is the
	 * reader's preference: the root is px per tier, because rem here means
	 * degrees. See docs/decisions/2026-02-22-root-font-scaling.md.
	 */
	test('headings follow the surrounding text size', async ({ page }) => {
		const measured = await page.evaluate(() => {
			const make = (containerFontSize) => {
				const host = document.createElement('div');
				host.style.fontSize = containerFontSize;
				const h = document.createElement('h3');
				h.textContent = 'x';
				host.appendChild(h);
				document.body.appendChild(host);
				const px = parseFloat(getComputedStyle(h).fontSize);
				host.remove();
				return px;
			};
			return { normal: make('16px'), large: make('32px') };
		});

		expect(measured.large / measured.normal).toBeCloseTo(2, 1);
	});

	/*
	 * What makes a heading a heading. Contracts comparing headings to the scale
	 * all passed while h5 rendered smaller than its paragraph; only a comparison
	 * with the text around it catches that.
	 */
	test('no heading is smaller than the body text it heads', async ({ page }) => {
		const measured = await page.evaluate(() => {
			const host = document.createElement('div');
			document.body.appendChild(host);
			const size = (tag) => {
				const el = document.createElement(tag);
				el.textContent = 'x';
				host.appendChild(el);
				return parseFloat(getComputedStyle(el).fontSize);
			};
			const out = {
				p: size('p'),
				headings: ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'].map((t) => [t, size(t)])
			};
			host.remove();
			return out;
		});

		for (const [tag, px] of measured.headings) {
			expect(px, `${tag} must not be smaller than body text`).toBeGreaterThanOrEqual(measured.p);
		}
	});

	/* Non-strict: h5 and h6 are deliberately equal and separate by style. */
	test('heading sizes never increase down the levels', async ({ page }) => {
		const sizes = await page.evaluate(() => {
			const host = document.createElement('div');
			document.body.appendChild(host);
			const out = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'].map((tag) => {
				const el = document.createElement(tag);
				el.textContent = 'x';
				host.appendChild(el);
				return parseFloat(getComputedStyle(el).fontSize);
			});
			host.remove();
			return out;
		});

		for (let i = 1; i < sizes.length; i += 1) {
			expect(sizes[i], `h${i + 1} must not exceed h${i}`).toBeLessThanOrEqual(sizes[i - 1]);
		}
	});

	/*
	 * `small` means smaller than the text around it, which an absolute size
	 * cannot express inside a heading; sub and sup likewise. Inline code is the
	 * size of its context: relative too, but not smaller.
	 */
	test('relative elements stay relative to their surroundings', async ({ page }) => {
		const measured = await page.evaluate(() => {
			const host = document.createElement('div');
			host.innerHTML = '<h1>H<small id="s">s</small><code id="c">c</code><sup id="u">u</sup></h1>';
			document.body.appendChild(host);
			const px = (sel) => parseFloat(getComputedStyle(host.querySelector(sel)).fontSize);
			const out = { heading: px('h1'), small: px('#s'), code: px('#c'), sup: px('#u') };
			host.remove();
			return out;
		});

		for (const key of ['small', 'sup']) {
			expect(measured[key], `${key} must shrink against its own context`).toBeLessThan(
				measured.heading
			);
		}
		expect(measured.code, 'inline code is the size of its context').toBeCloseTo(
			measured.heading,
			1
		);
		// Shrunk from the heading, not from body size.
		expect(measured.small).toBeGreaterThan(16);
	});

	/*
	 * Relative sizes multiply: a reduced `pre` with a reduced `code` inside it
	 * gives a size nothing chose.
	 */
	test('code inside pre does not reduce twice', async ({ page }) => {
		const measured = await page.evaluate(() => {
			const host = document.createElement('div');
			host.innerHTML = '<pre id="p"><code id="c">x</code></pre>';
			document.body.appendChild(host);
			const out = {
				pre: parseFloat(getComputedStyle(host.querySelector('#p')).fontSize),
				code: parseFloat(getComputedStyle(host.querySelector('#c')).fontSize)
			};
			host.remove();
			return out;
		});

		expect(measured.code).toBeCloseTo(measured.pre, 1);
	});
});

/**
 * Elements whose line-height is a baseline-to-baseline distance, with the grid
 * step each is documented at, written out rather than read from the CSS. Each
 * is a whole number of body lines (12 steps), so a wrapped line stays on them.
 */
const LEADING_STEPS = { p: 12, h1: 24, h2: 24, h3: 12, h4: 12, h5: 12, h6: 12, pre: 12 };
const GRID_QUANTUM_REM = 0.25;

test.describe('Contract: leading is on the spacing grid', () => {
	test.beforeEach(async ({ page }) => {
		await installUsedFontSize(page);
		await page.goto('/docs/defaults/headings');
		await waitForStyleSettle(page);
	});

	/*
	 * Leading is a length on the grid, not a multiple of font-size: a ratio
	 * renders a different gap in every face and reaches the tier calibration
	 * only by accident.
	 */
	test('every leading element sits on a documented grid step', async ({ page }) => {
		const measured = await page.evaluate((tags) => {
			const host = document.createElement('div');
			document.body.appendChild(host);
			const out = { root: parseFloat(getComputedStyle(document.documentElement).fontSize) };
			for (const tag of tags) {
				const el = document.createElement(tag);
				el.textContent = 'x';
				host.appendChild(el);
				out[tag] = parseFloat(getComputedStyle(el).lineHeight);
			}
			host.remove();
			return out;
		}, Object.keys(LEADING_STEPS));

		for (const [tag, step] of Object.entries(LEADING_STEPS)) {
			expect(
				measured[tag] / measured.root / GRID_QUANTUM_REM,
				`${tag} should be ${step} grid steps (${step * GRID_QUANTUM_REM}rem)`
			).toBeCloseTo(step, 2);
		}
	});

	/*
	 * The collision guard is a test, not a max() in the CSS: a runtime guard needs
	 * per-face metrics, which the library does not configure, or a magic
	 * constant, and would engage silently. So it is asserted against the ink the
	 * canvas reports, at the size the face is drawn (see installUsedFontSize).
	 * What collides is cap-height + descender, roughly 0.88-1.04em across common
	 * families; ascent + descent (~0.9-1.5em) is mostly empty padding.
	 */
	test('leading clears the ink the browser actually renders', async ({ page }) => {
		const measured = await page.evaluate((tags) => {
			const host = document.createElement('div');
			document.body.appendChild(host);
			const ctx = document.createElement('canvas').getContext('2d');
			const out = [];
			for (const tag of tags) {
				const el = document.createElement(tag);
				el.textContent = 'x';
				host.appendChild(el);
				const cs = getComputedStyle(el);
				ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${window.ergoUsedFontSize(el)}px ${cs.fontFamily}`;
				// Ascenders, descenders and capitals: the tallest and deepest ink
				// a line of this text can contain.
				const m = ctx.measureText('Hxpqjgfl');
				out.push({
					tag,
					lineHeight: parseFloat(cs.lineHeight),
					ink: m.actualBoundingBoxAscent + m.actualBoundingBoxDescent
				});
			}
			host.remove();
			return out;
		}, Object.keys(LEADING_STEPS));

		for (const { tag, lineHeight, ink } of measured) {
			expect(ink, `canvas reported no ink for ${tag}, so this proves nothing`).toBeGreaterThan(0);
			expect(
				lineHeight,
				`${tag} leading ${lineHeight}px does not clear its ${ink.toFixed(1)}px of ink`
			).toBeGreaterThan(ink);
		}
	});

	/*
	 * rem is the angular unit, so a rem leading is on the tier calibration by
	 * construction: the same ratio to the root at both ends of the tier range.
	 */
	test('leading tracks the device tier, because rem does', async ({ page }) => {
		const read = async (viewport) => {
			await page.setViewportSize(viewport);
			await waitForStyleSettle(page);
			return page.evaluate(() => {
				const host = document.createElement('div');
				host.innerHTML = '<p id="p">x</p><h2 id="h">x</h2>';
				document.body.appendChild(host);
				const root = parseFloat(getComputedStyle(document.documentElement).fontSize);
				const lh = (sel) => parseFloat(getComputedStyle(host.querySelector(sel)).lineHeight);
				const out = { root, p: lh('#p') / root, h2: lh('#h') / root };
				host.remove();
				return out;
			});
		};

		const mobile = await read(VIEWPORTS.mobile);
		const desktop = await read(VIEWPORTS.desktop);

		expect(desktop.root, 'the tiers should not resolve to the same root size').toBeGreaterThan(
			mobile.root
		);
		expect(desktop.p).toBeCloseTo(mobile.p, 3);
		expect(desktop.h2).toBeCloseTo(mobile.h2, 3);
	});

	/*
	 * Pinned so it is not "fixed" by accident: heading font-size is em and
	 * leading is rem, so a container that scales its font-size scales the type
	 * and not the leading. Accepted, as for the heading margins: rem carries the
	 * angular calibration, which arrives through the root and so moves leading
	 * with the tier and with zoom. An author scaling a subtree sets its leading.
	 */
	test('leading is absolute, so a scaled container does not carry it', async ({ page }) => {
		const measured = await page.evaluate(() => {
			const make = (containerFontSize) => {
				const host = document.createElement('div');
				host.style.fontSize = containerFontSize;
				host.innerHTML = '<h3>x</h3>';
				document.body.appendChild(host);
				const cs = getComputedStyle(host.querySelector('h3'));
				const out = { size: parseFloat(cs.fontSize), leading: parseFloat(cs.lineHeight) };
				host.remove();
				return out;
			};
			return { normal: make('16px'), large: make('32px') };
		});

		expect(measured.large.size / measured.normal.size, 'type follows the container').toBeCloseTo(
			2,
			1
		);
		expect(measured.large.leading, 'leading does not').toBeCloseTo(measured.normal.leading, 1);
	});
});

/**
 * One of each element that can put a box off the grid, as rendered rather than
 * as declared. Keyed by the name a failure should report.
 */
const RHYTHM_SPECIMENS = {
	'p with inline code': '<p>Text with <code>code</code> inline.</p>',
	'p with kbd': '<p>Press <kbd>Esc</kbd> to close.</p>',
	'p with samp': '<p>It printed <samp>ok</samp> and exited.</p>',
	'p with small': '<p>Text with <small>small print</small> inline.</p>',
	'p with sub and sup': '<p>H<sub>2</sub>O and E = mc<sup>2</sup>.</p>',
	'h1 with inline code': '<h1>Heading with <code>code</code></h1>',
	hr: '<hr>',
	'fieldset with legend':
		'<fieldset><legend>Legend</legend><label for="rhythm-i">Label</label><input id="rhythm-i" type="text"></fieldset>',
	'fieldset without legend': '<fieldset><p>Grouped content.</p></fieldset>',
	table:
		'<table><thead><tr><th>Head</th><th>Head</th></tr></thead>' +
		'<tbody><tr><td>Cell</td><td>Cell</td></tr><tr><td>Cell</td><td>Cell</td></tr></tbody>' +
		'<tfoot><tr><th>Foot</th><td>Cell</td></tr></tfoot></table>',
	'table without thead or tfoot':
		'<table><tr><td>Cell</td></tr><tr><td>Cell</td></tr><tr><td>Cell</td></tr></table>',
	textarea: '<textarea rows="4">Text</textarea>',
	'text input': '<input type="text" value="Text">',
	'ergo-tabs':
		'<div class="ergo-tabs"><ul class="ergo-tabs-list"><li><a href="#rhythm-a">One</a></li>' +
		'<li><a href="#rhythm-b">Two</a></li></ul>' +
		'<section class="ergo-tabs-panel" id="rhythm-a"><p>Panel.</p></section></div>',
	pre: '<pre><code>line one\nline two</code></pre>',
	blockquote: '<blockquote><p>Quoted.</p></blockquote>',
	'h1–h6':
		'<div><h1>One</h1><h2>Two</h2><h3>Three</h3><h4>Four</h4><h5>Five</h5><h6>Six</h6></div>',
	'ergo-divider': '<p class="ergo-divider">or</p>',
	'ergo-divider on a heading': '<h2 class="ergo-divider">Archived</h2>',
	'p with ergo-badge':
		'<p>Status <span class="ergo-badge ergo-badge--success">Paid</span> today.</p>',
	'h2 with ergo-badge': '<h2>Pricing <span class="ergo-badge">New</span></h2>',
	'ergo-card':
		'<article class="ergo-card"><h3>Title</h3><p>Body with <code>code</code>.</p>' +
		'<p>Updated today <span class="ergo-badge">New</span></p></article>'
};

/**
 * Text that wraps, and every inline run a line box has to absorb, in sections,
 * so a section's last paragraph meets the heading that opens the next. It
 * trims by default; the untrimmed flow is the same text under ergo-trim-off.
 */
const FLOW_ON_THE_LINES =
	'<section><h1>A first-level heading long enough to wrap on a phone</h1>' +
	'<p>Body text that runs to several lines, with <code>code</code>, <kbd>Esc</kbd>, ' +
	'<samp>ok</samp>, <small>small print</small>, H<sub>2</sub>O, E = mc<sup>2</sup>, ' +
	'<strong>bold</strong>, <em>italic</em> and a <span class="ergo-badge">badge</span> inline, ' +
	'so that each of them sits on some line of it, and the lines go on long enough to wrap.</p>' +
	'<p>A second paragraph, a blank line below the first.</p></section>' +
	'<section><h2>A second-level heading with a <span class="ergo-badge">New</span> badge, ' +
	'long enough to wrap on a phone</h2>' +
	'<p>Text under it.</p>' +
	'<section><h3>Third level</h3><p>A paragraph long enough to wrap onto a second line at every tier, ' +
	'so that its first line has a line after it, which a taller line box would push off.</p></section>' +
	'<h4>Fourth level</h4><p>Text.</p>' +
	'<h5>Fifth level</h5><p>Text.</p>' +
	'<h6>Sixth level</h6><p>Text.</p></section>';

const UNTRIMMED_FLOW = `<div class="ergo-trim-off">${FLOW_ON_THE_LINES}</div>`;

/**
 * Lays out a flow in a host at the top of the page and reads every block's
 * edges and every word's baseline, in px below the host's top. Each word gets
 * a zero-size probe whose bottom is its baseline; sub and sup are skipped,
 * being off the baseline on purpose. The probes go in before the flow is
 * attached: Chromium lays out a trimmed block wrongly after an edit inside it.
 */
const MEASURE_FLOW_FN = `
	function measureFlow(flow, display) {
		const host = document.createElement('div');
		host.style.cssText = display + '; position: absolute; top: 0; left: 0; width: min(100%, 54rem)';
		host.innerHTML = flow;
		const blocks = [...host.querySelectorAll('p, h1, h2, h3, h4, h5, h6')];
		for (const block of blocks) {
			const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
			const texts = [];
			for (let node; (node = walker.nextNode());) {
				if (!node.parentElement.closest('sub, sup')) texts.push(node);
			}
			for (const text of texts) {
				const fragment = document.createDocumentFragment();
				for (const part of text.data.split(/(\\s+)/)) {
					if (/\\S/.test(part)) {
						const probe = document.createElement('span');
						probe.dataset.probe = block.localName;
						probe.style.cssText = 'display: inline-block; width: 0; height: 0; vertical-align: baseline';
						fragment.append(probe);
					}
					fragment.append(part);
				}
				text.replaceWith(fragment);
			}
		}
		document.body.append(host);
		const top = host.getBoundingClientRect().top;
		const out = {
			line: parseFloat(getComputedStyle(document.body).lineHeight),
			blocks: blocks.map((block) => {
				const r = block.getBoundingClientRect();
				return { block: block.localName, top: r.top - top, bottom: r.bottom - top };
			}),
			baselines: [...host.querySelectorAll('[data-probe]')].map((probe) => ({
				block: probe.dataset.probe,
				y: probe.getBoundingClientRect().bottom - top
			}))
		};
		out.wrapped = blocks.filter((block) => {
			const ys = [...block.querySelectorAll('[data-probe]')].map((p) => p.getBoundingClientRect().bottom);
			return new Set(ys.map(Math.round)).size > 1;
		}).length;
		host.remove();
		return out;
	}`;

/** The px a whole-line position may miss by: WebKit lays out in 1/64px, per block. */
const lineTolerance = (browserName, blocks) => 0.125 + (browserName === 'webkit' ? blocks / 64 : 0);

/** Each of `ys` that is not a whole number of `line`s, described for a failure. */
const offTheLines = (ys, line, tolerance) =>
	ys
		.filter(({ y }) => Math.abs(y / line - Math.round(y / line)) * line > tolerance)
		.map(({ name, y }) => `${name}: ${y.toFixed(3)}px is ${(y / line).toFixed(3)} lines`);

test.describe('Contract: whole lines', () => {
	test.beforeEach(async ({ page }) => {
		await page.goto('/docs/defaults/headings');
		await waitForStyleSettle(page);
	});

	test('text elements trim by default, and ergo-trim-off stops it', async ({ page }) => {
		const tags = [
			'p',
			'h1',
			'h2',
			'h3',
			'h4',
			'h5',
			'h6',
			'li',
			'dt',
			'dd',
			'figcaption',
			'address'
		];
		const trims = await page.evaluate((tags) => {
			const read = (className) => {
				const host = document.createElement('div');
				host.className = className;
				host.innerHTML =
					'<p>P</p><h1>1</h1><h2>2</h2><h3>3</h3><h4>4</h4><h5>5</h5><h6>6</h6>' +
					'<ul><li>Li</li></ul><dl><dt>Dt</dt><dd>Dd</dd></dl>' +
					'<figure><figcaption>F</figcaption></figure><address>A</address>';
				document.body.append(host);
				const out = tags.map((t) => `${t}: ${getComputedStyle(host.querySelector(t)).textBoxTrim}`);
				host.remove();
				return out;
			};
			return {
				supported: CSS.supports('text-box', 'trim-both ex alphabetic'),
				on: read(''),
				off: read('ergo-trim-off')
			};
		}, tags);
		expect(trims.supported, 'precondition: this engine trims text boxes').toBe(true);
		expect(trims.on).toEqual(tags.map((t) => `${t}: trim-both`));
		expect(trims.off, 'under ergo-trim-off').toEqual(tags.map((t) => `${t}: none`));
	});

	/*
	 * Leading is whole lines, so untrimmed text is whole lines tall, and a
	 * trimmed block pads itself to whole lines. Margins are whole lines but a
	 * heading's half line below, so every block starts and ends on a line or a
	 * mid-line, and so does every trimmed baseline. A flex column adds margins
	 * where block flow collapses them; the same either way.
	 */
	for (const [layout, display] of [
		['block flow', 'display: flow-root'],
		['a flex column', 'display: flex; flex-direction: column']
	])
		for (const tier of ['mobile', 'tablet', 'laptop', 'desktop']) {
			test(`every block is whole lines, its edges and baselines on a line or mid-line, in ${layout} at ${tier}`, async ({
				page,
				browserName
			}) => {
				await page.setViewportSize(VIEWPORTS[tier]);
				await waitForStyleSettle(page);
				const [trimmed, untrimmed] = await page.evaluate(
					new Function(
						'args',
						`${MEASURE_FLOW_FN}
						return [measureFlow(args.trimmed, args.display), measureFlow(args.untrimmed, args.display)];`
					),
					{ trimmed: FLOW_ON_THE_LINES, untrimmed: UNTRIMMED_FLOW, display }
				);

				expect(trimmed.wrapped, 'precondition: some blocks wrap').toBeGreaterThan(0);
				for (const [name, flow] of [
					['trimmed', trimmed],
					['untrimmed', untrimmed]
				]) {
					const tolerance = lineTolerance(browserName, flow.blocks.length);
					expect(
						offTheLines(
							flow.blocks.map(({ block, top, bottom }) => ({
								name: `${block} height`,
								y: bottom - top
							})),
							flow.line,
							tolerance
						),
						`${name} blocks not whole ${flow.line}px lines tall`
					).toEqual([]);
					const edges = flow.blocks.flatMap(({ block, top, bottom }) => [
						{ name: `${block} top`, y: top },
						{ name: `${block} bottom`, y: bottom }
					]);
					expect(
						offTheLines(edges, flow.line / 2, tolerance),
						`${name} block edges off the ${flow.line}px lines and mid-lines`
					).toEqual([]);
				}
				expect(
					offTheLines(
						trimmed.baselines.map(({ block, y }) => ({ name: block, y })),
						trimmed.line / 2,
						lineTolerance(browserName, trimmed.blocks.length)
					),
					`trimmed baselines off the ${trimmed.line}px lines and mid-lines`
				).toEqual([]);
			});
		}

	/*
	 * ergo-trim puts all its padding on top: the whole lines that hold the
	 * capitals, less 1ex, and none below. ergo-trim-compact rounds to half lines.
	 * 1cap is read by a probe in the element's own face.
	 */
	for (const [utility, unit] of [
		['ergo-trim', 1],
		['ergo-trim-compact', 0.5]
	])
		test(`${utility} is the fewest ${unit === 1 ? 'whole' : 'half'} lines that hold its capitals, padded above`, async ({
			page
		}) => {
			await page.setViewportSize(VIEWPORTS.desktop);
			await waitForStyleSettle(page);
			const measured = await page.evaluate((utility) => {
				const host = document.createElement('div');
				host.style.cssText = 'display: flow-root; width: 54rem';
				host.innerHTML = ['p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6']
					.map((tag) => `<${tag} class="${utility}">Hx</${tag}>`)
					.join('');
				document.body.append(host);
				const out = [...host.children].map((el) => {
					const probe = document.createElement('i');
					probe.style.cssText = 'position: absolute; width: 0; height: 1cap';
					el.append(probe);
					const cs = getComputedStyle(el);
					const row = {
						tag: el.localName,
						height: el.getBoundingClientRect().height,
						cap: probe.getBoundingClientRect().height,
						paddingBottom: parseFloat(cs.paddingBottom)
					};
					probe.remove();
					return row;
				});
				host.remove();
				return { line: parseFloat(getComputedStyle(document.body).lineHeight), out };
			}, utility);

			const step = measured.line * unit;
			const wrong = [];
			for (const { tag, height, cap, paddingBottom } of measured.out) {
				const steps = height / step;
				if (Math.abs(steps - Math.round(steps)) * step > 0.125)
					wrong.push(`${tag}: ${height}px is ${steps.toFixed(3)} steps`);
				if (height < cap - 0.125)
					wrong.push(`${tag}: ${height}px does not hold its ${cap}px capitals`);
				if (height - step >= cap)
					wrong.push(`${tag}: ${height}px is a step more than its ${cap}px capitals need`);
				if (paddingBottom !== 0) wrong.push(`${tag}: ${paddingBottom}px of padding below`);
			}
			expect(wrong, `${utility} at the ${measured.line}px line`).toEqual([]);
		});

	/*
	 * Chromium 160 drops the start trim of a block whose content changes after
	 * layout, unless it wraps pretty (ergo-trim sets text-wrap-style for this).
	 * An edited block must be as tall as the same block laid out afresh.
	 */
	test('a block edited after layout keeps its trim', async ({ page, browserName }) => {
		await page.setViewportSize(VIEWPORTS.desktop);
		await waitForStyleSettle(page);

		const results = await page.evaluate(async () => {
			const out = [];
			for (const tag of ['p', 'h2']) {
				const host = document.createElement('div');
				host.style.cssText =
					'display: flow-root; position: absolute; top: 0; left: 0; width: 30rem';
				host.innerHTML = `<p class="ergo-trim">Text.</p><${tag} class="ergo-trim">A block that wraps onto a second line, with <strong>bold</strong> in it.</${tag}>`;
				document.body.append(host);
				const block = host.lastElementChild;
				block.getBoundingClientRect();
				// As a framework's {#if}: nodes appended to a block already laid out.
				block.append(
					' Then ',
					Object.assign(document.createElement('strong'), { textContent: 'more' }),
					'.'
				);
				await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
				const edited = block.getBoundingClientRect().height;
				host.style.display = 'none';
				host.offsetHeight;
				host.style.display = 'flow-root';
				out.push({ tag, edited, fresh: block.getBoundingClientRect().height });
				host.remove();
			}
			return out;
		});

		// WebKit lays out in 1/64px and may come up that much short.
		const tolerance = browserName === 'webkit' ? 1 / 64 + 0.001 : 0.001;
		for (const { tag, edited, fresh } of results) {
			expect(
				Math.abs(edited - fresh),
				`${tag}: ${edited}px edited, ${fresh}px fresh`
			).toBeLessThanOrEqual(tolerance);
		}
	});

	/*
	 * Every block margin the element units set is none, one line or two, so a
	 * box keeps the lines whether margins collapse or add, but a heading's half
	 * line below, which puts the text after it on the mid-lines. The hr is
	 * whole lines with its margins, padding and pixel together.
	 */
	test('every element margin is whole lines', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.desktop);
		await waitForStyleSettle(page);
		const measured = await page.evaluate(() => {
			const host = document.createElement('div');
			host.style.cssText = 'display: flow-root; width: 54rem';
			host.innerHTML =
				'<p>P</p><h1>1</h1><h2>2</h2><h3>3</h3><h4>4</h4><h5>5</h5><h6>6</h6>' +
				'<ul><li>Li<ul><li>Nested</li></ul></li></ul><ol><li>Li</li></ol><menu><li>Li</li></menu>' +
				'<dl><dt>Dt</dt><dd>Dd</dd><dt>Dt</dt><dd>Dd</dd></dl>' +
				'<blockquote><p>Q</p></blockquote><figure>F</figure><pre>Pre</pre><address>A</address>' +
				'<table><tr><td>T</td></tr></table><details open><summary>S</summary><p>D</p></details>' +
				'<form><fieldset><label for="m-i">L</label><input id="m-i" type="text">' +
				'<label for="m-t">L</label><textarea id="m-t"></textarea>' +
				'<select><option>O</option></select><input type="color"><input type="file">' +
				'<input type="range"><meter value="0.5"></meter><progress value="0.5"></progress></fieldset></form>' +
				'<p>Before</p><hr><p>After</p>';
			document.body.append(host);
			const line = parseFloat(getComputedStyle(document.body).lineHeight);
			const out = [];
			for (const el of host.querySelectorAll('*:not(option, hr)')) {
				const cs = getComputedStyle(el);
				for (const side of ['Top', 'Bottom']) {
					const px = parseFloat(cs['margin' + side]);
					const heading = side === 'Bottom' && /^h[1-6]$/.test(el.localName);
					out.push({
						name: `${el.localName} margin-${side.toLowerCase()}${heading ? ', less half a line' : ''}`,
						y: heading ? px - line / 2 : px
					});
				}
			}
			const hr = getComputedStyle(host.querySelector('hr'));
			out.push({
				name: 'hr, margins and box',
				y:
					parseFloat(hr.marginTop) +
					host.querySelector('hr').getBoundingClientRect().height +
					parseFloat(hr.marginBottom)
			});
			host.remove();
			return { line, out };
		});
		expect(offTheLines(measured.out, measured.line, 0.01)).toEqual([]);
	});
});

test.describe('Contract: vertical rhythm survives rendering', () => {
	test.beforeEach(async ({ page }) => {
		await page.goto('/docs/defaults/headings');
		await waitForStyleSettle(page);
	});

	/*
	 * The leading contract reads declarations, and layout adds pixels none of
	 * them contain: a border the box's height includes, or an inline run whose
	 * own metrics push its line box past the leading. So this measures rendered
	 * boxes, at every tier, since the drift grows with the root. The two repairs:
	 * a smaller inline run takes less leading than its line (text-level.css), and
	 * a hairline is paid out of the padding beside it.
	 *
	 * WebKit lays out in 1/64px units, and with a fractional font-size (the norm
	 * under font-size-adjust) a line box can come out 1/64px short of its leading
	 * (measured at the laptop tier: a paragraph 59.984375px for 60). So WebKit is
	 * allowed 1/64px per line the specimen could hold (no element leads at less
	 * than 2rem) on top of 0.05px. Chromium is exact. Whole lines, and trimmed
	 * text, are held by 'Contract: whole lines'.
	 */
	test('every element renders a whole number of grid steps tall', async ({ page, browserName }) => {
		const offenders = [];
		for (const tier of ['mobile', 'tablet', 'laptop', 'desktop']) {
			await page.setViewportSize(VIEWPORTS[tier]);
			await waitForStyleSettle(page);
			const measured = await page.evaluate((specimens) => {
				const host = document.createElement('div');
				host.style.cssText = 'display: flow-root; width: 60rem';
				document.body.appendChild(host);
				const quantum = parseFloat(getComputedStyle(document.documentElement).fontSize) / 4;
				const out = [];
				for (const [name, html] of Object.entries(specimens)) {
					host.innerHTML = html;
					out.push({ name, height: host.firstElementChild.getBoundingClientRect().height });
				}
				host.remove();
				return { quantum, out };
			}, RHYTHM_SPECIMENS);

			for (const { name, height } of measured.out) {
				const steps = height / measured.quantum;
				const lines = Math.ceil(height / (8 * measured.quantum));
				const tolerance = 0.05 + (browserName === 'webkit' ? lines / 64 : 0);
				if (Math.abs(steps - Math.round(steps)) * measured.quantum > tolerance) {
					offenders.push(`${name} at ${tier}: ${height}px is ${steps.toFixed(3)} grid steps`);
				}
			}
		}

		expect(offenders, 'each of these puts everything after it off the grid').toEqual([]);
	});
});

/**
 * The type scale's steps. Leading is a length and inherits as one, so a
 * utility that enlarges text without restating leading lays big type on a
 * line box sized for body text.
 */
const TEXT_STEPS = ['xs', 'sm', 'base', 'lg', 'xl', '2xl', '3xl', '4xl', '5xl'];

test.describe('Contract: the type scale utilities carry their own leading', () => {
	test.beforeEach(async ({ page }) => {
		await installUsedFontSize(page);
		await page.goto('/docs/typography');
		await waitForStyleSettle(page);
	});

	/*
	 * The cost of an absolute body leading. A unitless line-height inherits as a
	 * ratio and is recomputed per element; a length inherits as a length, so
	 * body's 3rem would reach ergo-text-5xl unchanged. Every absolute font-size
	 * must state its own leading, an obligation invisible in source and visible
	 * only as overlapping lines, so it is asserted against the ink at every step.
	 */
	test('every step clears its ink in the system face', async ({ page }) => {
		const measured = await page.evaluate((steps) => {
			const host = document.createElement('div');
			document.body.appendChild(host);
			const ctx = document.createElement('canvas').getContext('2d');
			const out = [];
			for (const step of steps) {
				const el = document.createElement('p');
				el.className = `ergo-text-${step}`;
				el.textContent = 'Hxpqjgfl';
				host.appendChild(el);
				const cs = getComputedStyle(el);
				const drawn = window.ergoUsedFontSize(el);
				ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${drawn}px ${cs.fontFamily}`;
				const m = ctx.measureText('Hxpqjgfl');
				out.push({
					step,
					fontSize: drawn,
					lineHeight: parseFloat(cs.lineHeight),
					ink: m.actualBoundingBoxAscent + m.actualBoundingBoxDescent
				});
			}
			host.remove();
			return out;
		}, TEXT_STEPS);

		for (const { step, fontSize, lineHeight, ink } of measured) {
			expect(ink, `canvas reported no ink for ${step}`).toBeGreaterThan(0);
			expect(
				lineHeight,
				`ergo-text-${step} (${fontSize.toFixed(1)}px) has ${lineHeight}px of leading ` +
					`against ${ink.toFixed(1)}px of ink`
			).toBeGreaterThan(ink);
		}
	});

	/*
	 * The identity --ergo-leading-x-heights: 3 rests on, measured: a step's
	 * target is n/12 rem, so three of them is n/4 rem, exactly n grid steps. It
	 * lets spacing-scale.test.js treat the constant as an alias for the grid
	 * rather than an exemption from it. At 4, xs and lg leave the grid.
	 */
	test('leading in grid steps equals size in x-height units', async ({ page }) => {
		const measured = await page.evaluate((units) => {
			const host = document.createElement('div');
			document.body.appendChild(host);
			const root = parseFloat(getComputedStyle(document.documentElement).fontSize);
			const out = {
				body: parseFloat(getComputedStyle(document.body).lineHeight) / root,
				steps: []
			};
			for (const [step, u] of Object.entries(units)) {
				const el = document.createElement('p');
				el.className = `ergo-text-${step}`;
				host.appendChild(el);
				out.steps.push([step, u, parseFloat(getComputedStyle(el).lineHeight) / root]);
			}
			host.remove();
			return out;
		}, TYPE_SCALE_UNITS);

		for (const [step, u, rem] of measured.steps) {
			expect(
				rem / 0.25,
				`ergo-text-${step} is ${u}u, so its leading should be ${u} grid steps`
			).toBeCloseTo(u, 2);
		}

		// The two routes to a leading agree where they meet: body is the base
		// step, 12u, so both are 12 steps.
		const base = measured.steps.find(([step]) => step === 'base');
		expect(measured.body, 'body and ergo-text-base must land on the same leading').toBeCloseTo(
			base[2],
			3
		);
	});

	/*
	 * And in the faces drawn largest for their step: the adjust draws a face with
	 * a small x-height for its size larger than nominal (Georgia 4%, Times New
	 * Roman 12%, measured), capitals and descenders with it, while the leading
	 * does not move.
	 */
	for (const face of ['ergo-font-Georgia', 'ergo-font-Times_New_Roman']) {
		test(`every step clears its ink in ${face}`, async ({ page }) => {
			const measured = await page.evaluate(
				({ steps, face }) => {
					const host = document.createElement('div');
					host.className = face;
					document.body.appendChild(host);
					const ctx = document.createElement('canvas').getContext('2d');
					const out = [];
					for (const step of steps) {
						const el = document.createElement('p');
						el.className = `ergo-text-${step}`;
						el.textContent = 'Hxpqjgfl';
						host.appendChild(el);
						const cs = getComputedStyle(el);
						ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${window.ergoUsedFontSize(el)}px ${cs.fontFamily}`;
						const m = ctx.measureText('Hxpqjgfl');
						out.push({
							step,
							lineHeight: parseFloat(cs.lineHeight),
							ink: m.actualBoundingBoxAscent + m.actualBoundingBoxDescent
						});
					}
					host.remove();
					return out;
				},
				{ steps: TEXT_STEPS, face }
			);

			for (const { step, lineHeight, ink } of measured) {
				expect(
					lineHeight,
					`ergo-text-${step} in ${face} has ${lineHeight}px of leading against ${ink.toFixed(1)}px of ink`
				).toBeGreaterThan(ink);
			}
		});
	}
});

test.describe('Contract: the root font-size belongs to the calibration', () => {
	/*
	 * A deliberate accessibility trade, asserted so it is not reversed as a bug.
	 * core/responsive-rem.css sets the root in px per tier, discarding the reader's
	 * font-size preference: rem here means degrees and the root is the channel
	 * the calibration travels on, so deferring to the preference would remove
	 * the calibration, not fix it. The reader's lever is zoom.
	 *
	 * Chromium only: the preference is simulated over CDP (`Page.setFontSizes`),
	 * and Playwright exposes no WebKit equivalent.
	 *
	 * See docs/decisions/2026-02-22-root-font-scaling.md.
	 */
	test('a reader font-size preference does not reach the root', async ({
		page,
		context,
		browserName
	}) => {
		test.skip(browserName !== 'chromium', 'Page.setFontSizes is a CDP method');

		const rootAt = async (standard) => {
			const client = await context.newCDPSession(page);
			await client.send('Page.setFontSizes', { fontSizes: { standard, fixed: standard } });
			await page.setViewportSize(VIEWPORTS.mobile);
			await page.goto('/docs/defaults/headings');
			await waitForStyleSettle(page);
			return page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).fontSize));
		};

		const atDefault = await rootAt(16);
		const atRaised = await rootAt(24);

		expect(atDefault, 'the mobile tier is 14px').toBeCloseTo(14, 1);
		expect(
			atRaised,
			'The root font-size must stay on the tier value. If this now tracks the ' +
				'reader preference, someone has changed core/responsive-rem.css to a relative unit — ' +
				'which removes the angular calibration rather than fixing it. Read the ' +
				'2026-08-14 addendum on docs/decisions/2026-02-22-root-font-scaling.md ' +
				'before changing this test.'
		).toBeCloseTo(14, 1);
	});

	/*
	 * The root is `--ergo-responsive-rem-unit` (2px) times the tier's multiplier, 7
	 * to 10 (4K keeps the desktop multiplier). A landscape phone is wider than the
	 * tablet threshold but not taller, and stays on the mobile root.
	 */
	test("each tier's root is the x-height of its multiplier", async ({ page }) => {
		const tiers = [
			['mobile', VIEWPORTS.mobile, 14],
			['mobile-landscape', VIEWPORTS['mobile-landscape'], 14],
			['tablet', VIEWPORTS.tablet, 16],
			['laptop', VIEWPORTS.laptop, 18],
			['desktop', VIEWPORTS.desktop, 20],
			['desktop-4k', { width: 2560, height: 1440 }, 20]
		];
		await page.goto('/docs/defaults/headings');
		for (const [name, viewport, expected] of tiers) {
			await page.setViewportSize(viewport);
			await waitForStyleSettle(page);
			const root = await page.evaluate(() =>
				parseFloat(getComputedStyle(document.documentElement).fontSize)
			);
			expect(root, `the ${name} root`).toBeCloseTo(expected, 2);
		}
	});

	test('the calibration unit moves every tier together', async ({ page }) => {
		await page.goto('/docs/defaults/headings');
		await page.evaluate(() =>
			document.documentElement.style.setProperty('--ergo-responsive-rem-unit', '2.5px')
		);
		for (const [viewport, multiplier] of [
			[VIEWPORTS.mobile, 7],
			[VIEWPORTS.laptop, 9],
			[{ width: 2560, height: 1440 }, 10]
		]) {
			await page.setViewportSize(viewport);
			await waitForStyleSettle(page);
			const root = await page.evaluate(() =>
				parseFloat(getComputedStyle(document.documentElement).fontSize)
			);
			expect(root, `${multiplier} × 2.5px`).toBeCloseTo(2.5 * multiplier, 2);
		}
	});
});

/*
 * The body unit gives the root the body line as its leading, so 1rlh is one
 * line of text. In em, the root's own font-size: rem on the root resolves
 * against 16px in WebKit. An opted-in root keeps preflight's ratio. See the
 * 2026-12-12 addendum on docs/decisions/2026-08-10-element-defaults-on-the-type-scale.md.
 */
test.describe('Contract: 1rlh is one body line', () => {
	const measure = (page) =>
		page.evaluate(() => {
			const probe = document.createElement('div');
			probe.style.cssText = 'position: absolute; width: 1rlh; height: 0';
			document.body.append(probe);
			const rlh = parseFloat(getComputedStyle(probe).width);
			probe.remove();
			return {
				root: parseFloat(getComputedStyle(document.documentElement).fontSize),
				body: parseFloat(getComputedStyle(document.body).lineHeight),
				rlh
			};
		});

	test('at every tier, 1rlh is the body leading, three times the root', async ({ page }) => {
		await page.goto('/docs/defaults/headings');
		for (const tier of ['mobile', 'tablet', 'laptop', 'desktop']) {
			await page.setViewportSize(VIEWPORTS[tier]);
			await waitForStyleSettle(page);
			const m = await measure(page);
			expect(m.rlh, `${tier}: 1rlh against body's leading`).toBeCloseTo(m.body, 1);
			expect(m.rlh, `${tier}: 1rlh against three times the root`).toBeCloseTo(3 * m.root, 1);
		}
	});

	test("an opted-in root keeps preflight's ratio", async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.desktop);
		await page.goto('/docs/defaults/headings');
		await page.evaluate(() => document.documentElement.setAttribute('data-ergo-defaults', 'off'));
		await waitForStyleSettle(page);
		const m = await measure(page);
		expect(m.rlh, '1rlh against 1.5 times the root').toBeCloseTo(1.5 * m.root, 1);
	});
});

/*
 * A WebKit bug, held fixed. Playwright's WebKit 26.5, on a full load of a page
 * whose markup holds a <select> that was not the tab's first page, resolved
 * every rem length but font sizes against 16px; 27.2 is correct (measured).
 * See the root-font-scaling ADR.
 */
test.describe('Contract: rem under a <select>, on a repeat load', () => {
	const leadingAgainstRoot = (page) =>
		page.evaluate(() => ({
			root: parseFloat(getComputedStyle(document.documentElement).fontSize),
			leading: parseFloat(getComputedStyle(document.body).lineHeight)
		}));

	test('the first load of a page with a select resolves rem against the root', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.laptop);
		await page.goto('/docs/defaults/forms/select', { waitUntil: 'networkidle' });
		await waitForStyleSettle(page);
		const r = await leadingAgainstRoot(page);
		expect(r.leading, 'body leading against the root').toBeCloseTo(3 * r.root, 1);
	});

	test('a repeat load of a page with a select resolves rem against the root', async ({ page }) => {
		for (const tier of ['laptop', 'mobile']) {
			await page.setViewportSize(VIEWPORTS[tier]);
			await page.goto('/docs/typography', { waitUntil: 'networkidle' });
			await page.goto('/docs/defaults/forms/select', { waitUntil: 'networkidle' });
			await waitForStyleSettle(page);
			const r = await leadingAgainstRoot(page);
			expect(r.leading, `${tier}: body leading against the root`).toBeCloseTo(3 * r.root, 1);
		}
	});
});

/*
 * The semantic colour tokens, measured on a probe element rather than on a
 * spec page: the contract belongs to the tokens, not to a page that uses them.
 */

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

/** Surface / on-surface pairs that must hold in BOTH schemes. */
const SURFACE_PAIRS = [
	{ surface: '--ergo-surface', on: '--ergo-on-surface' },
	{ surface: '--ergo-surface-raised', on: '--ergo-on-surface' },
	{ surface: '--ergo-surface-sunken', on: '--ergo-on-surface' },
	// Muted is still body text: 1.4.3 applies to it exactly as it does to primary.
	{ surface: '--ergo-surface', on: '--ergo-on-surface-muted' },
	{ surface: '--ergo-surface-raised', on: '--ergo-on-surface-muted' },
	{ surface: '--ergo-surface-sunken', on: '--ergo-on-surface-muted' }
];

const SURFACES = ['--ergo-surface', '--ergo-surface-raised', '--ergo-surface-sunken'];

/** The five roles, each a hue family. */
const ROLES = ['accent', 'danger', 'warning', 'success', 'info'];
const ROLE_TOKENS = ROLES.flatMap((role) => [
	`--ergo-${role}`,
	`--ergo-on-${role}`,
	`--ergo-${role}-surface`
]);

const SEMANTIC_TOKENS = [
	'--ergo-surface',
	'--ergo-surface-raised',
	'--ergo-surface-sunken',
	'--ergo-on-surface',
	'--ergo-on-surface-muted',
	'--ergo-border',
	...ROLE_TOKENS
];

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

for (const scheme of ['light', 'dark']) {
	test.describe(`Contract: semantic tokens (${scheme})`, () => {
		test.beforeEach(async ({ page }) => {
			await page.setViewportSize(VIEWPORTS.desktop);
			await page.goto('/', { waitUntil: 'networkidle' });
			await waitForStyleSettle(page);
			await unpinDocsTheme(page);
		});

		// A var() naming a missing property resolves empty and the declaration is
		// dropped, with nothing visibly wrong: the layer could ship half-wired.
		test('every token resolves to a parseable color', async ({ page }) => {
			const resolved = await page.evaluate(
				new Function('args', `${RESOLVE_FN} return resolveTokens(args.names, args.theme);`),
				{ names: SEMANTIC_TOKENS, theme: scheme }
			);

			const broken = Object.entries(resolved)
				.filter(([, v]) => !v.raw || !v.rgb)
				.map(([name, v]) => `${name}: ${v.raw ? `unparseable "${v.raw}"` : 'empty'}`);

			expect(
				broken,
				`tokens that do not resolve in the ${scheme} scheme:\n  ` + broken.join('\n  ')
			).toEqual([]);
		});

		for (const { surface, on } of SURFACE_PAIRS) {
			test(`${on} on ${surface} meets 4.5:1`, async ({ page }) => {
				const resolved = await page.evaluate(
					new Function('args', `${RESOLVE_FN} return resolveTokens(args.names, args.theme);`),
					{ names: [surface, on], theme: scheme }
				);

				expect(resolved[surface].rgb, `precondition: ${surface} resolves`).not.toBeNull();
				expect(resolved[on].rgb, `precondition: ${on} resolves`).not.toBeNull();

				const ratio = contrastRgb(resolved[on].rgb, resolved[surface].rgb);
				expect(
					ratio,
					`${on} on ${surface} is ${ratio.toFixed(2)}:1 in the ${scheme} scheme — ` +
						`WCAG 1.4.3 requires 4.5:1 for body text. Muted text is still text.`
				).toBeGreaterThanOrEqual(4.5);
			});
		}

		for (const surface of SURFACES) {
			test(`--ergo-border on ${surface} meets 3:1`, async ({ page }) => {
				const resolved = await page.evaluate(
					new Function('args', `${RESOLVE_FN} return resolveTokens(args.names, args.theme);`),
					{ names: [surface, '--ergo-border'], theme: scheme }
				);

				expect(resolved[surface].rgb, `precondition: ${surface} resolves`).not.toBeNull();
				expect(
					resolved['--ergo-border'].rgb,
					'precondition: --ergo-border resolves'
				).not.toBeNull();

				const ratio = contrastRgb(resolved['--ergo-border'].rgb, resolved[surface].rgb);
				expect(
					ratio,
					`--ergo-border on ${surface} is ${ratio.toFixed(2)}:1 in the ${scheme} scheme, ` +
						`against the 3:1 of WCAG 1.4.11. This is the guarantee the currentColor mix ` +
						`in tokens.css explicitly could not make — if it does not hold here, the ` +
						`token layer has not bought anything.`
				).toBeGreaterThanOrEqual(3);
			});
		}
	});
}

/*
 * Each role is used three ways, each a contrast claim: as text (or a border or
 * fill) on any surface, as a fill under --ergo-on-<role>, and as a tinted
 * panel under body text and its own text. All are held to 4.5:1, which covers
 * the 3:1 a fill or border needs (WCAG 1.4.11).
 */
const rolePairs = (role) => [
	...SURFACES.map((surface) => ({ on: `--ergo-${role}`, under: surface })),
	{ on: `--ergo-on-${role}`, under: `--ergo-${role}` },
	{ on: '--ergo-on-surface', under: `--ergo-${role}-surface` },
	{ on: `--ergo-${role}`, under: `--ergo-${role}-surface` }
];

for (const scheme of ['light', 'dark']) {
	test.describe(`Contract: role colours (${scheme})`, () => {
		test.beforeEach(async ({ page }) => {
			await page.setViewportSize(VIEWPORTS.desktop);
			await page.goto('/', { waitUntil: 'networkidle' });
			await waitForStyleSettle(page);
			await unpinDocsTheme(page);
		});

		for (const role of ROLES) {
			test(`${role} reads as text, as a fill and as a panel`, async ({ page }) => {
				const pairs = rolePairs(role);
				const names = [...new Set(pairs.flatMap((pair) => [pair.on, pair.under]))];
				const resolved = await page.evaluate(
					new Function('args', `${RESOLVE_FN} return resolveTokens(args.names, args.theme);`),
					{ names, theme: scheme }
				);
				for (const name of names) {
					expect(resolved[name].rgb, `precondition: ${name} resolves`).not.toBeNull();
				}

				const short = pairs
					.map((pair) => ({
						...pair,
						ratio: contrastRgb(resolved[pair.on].rgb, resolved[pair.under].rgb)
					}))
					.filter((pair) => pair.ratio < 4.5)
					.map((pair) => `${pair.on} on ${pair.under}: ${pair.ratio.toFixed(2)}:1`);
				expect(
					short,
					`In the ${scheme} scheme these ${role} pairings fall below 4.5:1 (WCAG 1.4.3). ` +
						`Every role stop has the luminance of an eigengrau stop, so a failure here ` +
						`means a role was mapped to the wrong stop:\n  ` +
						short.join('\n  ')
				).toEqual([]);
			});
		}
	});
}

/*
 * ergo-drawer: a modal <dialog> against an edge. Three edges in both writing
 * directions make six cases, and the right-to-left ones are the ones nobody
 * looks at: a drawer that rests on the correct side but slides in from the
 * wrong one looks fine in every still frame.
 * See docs/decisions/2026-10-11-ergo-drawer.md.
 */

/*
 * Surfaces and adornments. Specimens are laid into a light region at the top
 * of the page rather than read off the spec pages, so the contracts hold the
 * library whatever the pages show.
 */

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

/*
 * hr: the thematic break draws its rule in --ergo-border-subtle-color, the
 * colour tokens.css names for dividers, at full opacity.
 */
test.describe('Contract: hr', () => {
	test.beforeEach(async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.desktop);
		await page.goto('/', { waitUntil: 'networkidle' });
		await waitForStyleSettle(page);
		await unpinDocsTheme(page);
	});

	/*
	 * One grey for dividers: the hr draws the token itself, not a fade of
	 * currentColor. Its rule is its bottom border.
	 */
	test('hr draws the divider colour, at full opacity', async ({ page }) => {
		const host = await layIn(
			page,
			'<hr><div style="border-top: 1px solid var(--ergo-border-subtle-color)"></div>'
		);
		const rules = await host.evaluate((root) => {
			const [hr, token] = root.children;
			const read = (cs, side) => ({
				style: cs.getPropertyValue(`border-${side}-style`),
				width: cs.getPropertyValue(`border-${side}-width`),
				color: cs.getPropertyValue(`border-${side}-color`)
			});
			return {
				hr: read(getComputedStyle(hr), 'bottom'),
				opacity: getComputedStyle(hr).opacity,
				token: read(getComputedStyle(token), 'top')
			};
		});
		expect(rules.opacity, 'the colour carries the weight, not a fade').toBe('1');
		expect(rules.hr).toEqual(rules.token);
	});

	/*
	 * Opacity survives forced colours, which repaints the colour and keeps the
	 * fade, so a faded rule loses contrast in the mode a reader picks for more.
	 */
	test('under forced colours the rule is drawn at full strength', async ({ page, browserName }) => {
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

		const host = await layIn(page, '<hr>');
		const measured = await host.evaluate(
			new Function(
				'root',
				`${RESOLVE_FN}
				const hr = root.firstElementChild;
				return {
					opacity: getComputedStyle(hr).opacity,
					rule: toRgb(getComputedStyle(hr).borderTopColor),
					page: toRgb(getComputedStyle(root).backgroundColor)
				};`
			)
		);
		expect(measured.opacity, 'opacity survives forced colours, so the hr must not use it').toBe(
			'1'
		);
		expect(contrastRgb(measured.rule, measured.page)).toBeGreaterThanOrEqual(3);
	});
});

/*
 * The reduced-motion stop is a blanket on purpose: it reaches every transition
 * and animation, the consumer's included. Motion that carries information (a
 * progress spinner) needs a way back, which is the consumer's own
 * `!important`. So the stop is unlayered: an `!important` inside a layer
 * reverses the layer order and outranks everything but an inline style.
 */
test.describe('Contract: reduced motion', () => {
	const PROBES = `
		<style>
			@layer components { .probe-component { transition: opacity 300ms; animation: probe-spin 300ms infinite; } }
			@layer utilities { .probe-utility-important { transition-duration: 300ms !important; animation-duration: 300ms !important; animation-iteration-count: infinite !important; } }
			.probe-unlayered { transition: opacity 300ms; }
			.probe-unlayered-important { transition-duration: 300ms !important; }
			@keyframes probe-spin { to { rotate: 1turn; } }
		</style>
		<div class="probe-component"></div>
		<div class="probe-component probe-utility-important"></div>
		<div class="probe-unlayered"></div>
		<div class="probe-unlayered-important"></div>`;

	const durations = (page) =>
		page.evaluate((html) => {
			const host = document.createElement('div');
			host.innerHTML = html;
			document.body.append(host);
			const out = Object.fromEntries(
				[...host.querySelectorAll('div')].map((el) => {
					const cs = getComputedStyle(el);
					return [
						el.className,
						{
							transition: parseFloat(cs.transitionDuration) * 1000,
							animation: parseFloat(cs.animationDuration) * 1000,
							iterations: cs.animationIterationCount
						}
					];
				})
			);
			host.remove();
			return out;
		}, PROBES);

	test.beforeEach(async ({ page }) => {
		await page.goto('/', { waitUntil: 'networkidle' });
		await waitForStyleSettle(page);
	});

	test('without the preference, nothing is stopped', async ({ page }) => {
		await page.emulateMedia({ reducedMotion: 'no-preference' });
		const d = await durations(page);
		for (const [probe, values] of Object.entries(d)) {
			expect(values.transition, `${probe} transition`).toBe(300);
		}
	});

	test('it stops every ordinary transition and animation, in any layer or none', async ({
		page
	}) => {
		await page.emulateMedia({ reducedMotion: 'reduce' });
		const d = await durations(page);
		expect(d['probe-component'].transition).toBeLessThan(1);
		expect(d['probe-component'].animation).toBeLessThan(1);
		expect(d['probe-component'].iterations).toBe('1');
		expect(d['probe-unlayered'].transition).toBeLessThan(1);
	});

	test("the consumer's own !important brings motion back, in a layer or out of one", async ({
		page
	}) => {
		await page.emulateMedia({ reducedMotion: 'reduce' });
		const d = await durations(page);
		const spinner = d['probe-component probe-utility-important'];
		expect(spinner.transition, 'a Tailwind utility with !').toBe(300);
		expect(spinner.animation).toBe(300);
		expect(spinner.iterations).toBe('infinite');
		expect(d['probe-unlayered-important'].transition, 'an unlayered !important').toBe(300);
	});
});

test.describe('Contract: scheme switching', () => {
	test.beforeEach(async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.desktop);
		await page.goto('/', { waitUntil: 'networkidle' });
		await waitForStyleSettle(page);
		await unpinDocsTheme(page);
	});

	// The dark values are written three times: on the root under
	// prefers-color-scheme: dark (page/scheme.css), on [data-theme="system"]
	// under the same query, and on [data-theme="dark"]. A media query and a
	// selector cannot share a body, and the root's copy is a page unit of its
	// own. Drift between the copies is this design's failure mode.
	test('OS dark, [data-theme=system] under OS dark, and [data-theme=dark] resolve identically', async ({
		page
	}) => {
		await page.emulateMedia({ colorScheme: 'dark' });
		const names = [...SEMANTIC_TOKENS, '--ergo-select-arrow'];
		const viaOs = await page.evaluate(
			new Function('args', `${RESOLVE_FN} return resolveTokens(args.names, null);`),
			{ names }
		);
		const viaSystem = await page.evaluate(
			new Function('args', `${RESOLVE_FN} return resolveTokens(args.names, 'system');`),
			{ names }
		);

		await page.emulateMedia({ colorScheme: 'light' });
		const viaAttribute = await page.evaluate(
			new Function('args', `${RESOLVE_FN} return resolveTokens(args.names, 'dark');`),
			{ names }
		);

		// Precondition: if OS-dark yields the light values, the media query is not
		// wired at all and the comparison below would pass by matching nothing.
		await page.emulateMedia({ colorScheme: 'light' });
		const light = await page.evaluate(
			new Function('args', `${RESOLVE_FN} return resolveTokens(args.names, null);`),
			{ names }
		);
		expect(
			viaOs['--ergo-surface'].raw,
			'precondition: OS dark must differ from light, or nothing is being tested'
		).not.toBe(light['--ergo-surface'].raw);

		const drift = names
			.filter((t) => viaOs[t].raw !== viaAttribute[t].raw)
			.map((t) => `${t}: OS-dark "${viaOs[t].raw}" vs [data-theme=dark] "${viaAttribute[t].raw}"`);

		expect(drift, `the dark declarations have drifted:\n  ` + drift.join('\n  ')).toEqual([]);

		const systemDrift = names
			.filter((t) => viaSystem[t].raw !== viaAttribute[t].raw)
			.map(
				(t) =>
					`${t}: [data-theme=system] "${viaSystem[t].raw}" vs [data-theme=dark] "${viaAttribute[t].raw}"`
			);
		expect(
			systemDrift,
			`the dark declarations have drifted:\n  ` + systemDrift.join('\n  ')
		).toEqual([]);
	});

	test('[data-theme=light] restores light values inside a dark subtree', async ({ page }) => {
		await page.emulateMedia({ colorScheme: 'dark' });

		const result = await page.evaluate(
			new Function(
				'args',
				`${RESOLVE_FN}
				const names = args.names;
				const outer = document.createElement('div');
				outer.setAttribute('data-theme', 'dark');
				document.body.appendChild(outer);
				const inner = document.createElement('div');
				inner.setAttribute('data-theme', 'light');
				outer.appendChild(inner);
				const probe = document.createElement('div');
				inner.appendChild(probe);
				const cs = getComputedStyle(probe);
				const out = {};
				for (const n of names) out[n] = cs.getPropertyValue(n).trim();
				const scheme = cs.colorScheme;
				outer.remove();
				return { out, scheme };`
			),
			{ names: SEMANTIC_TOKENS }
		);

		await page.emulateMedia({ colorScheme: 'light' });
		const light = await page.evaluate(
			new Function('args', `${RESOLVE_FN} return resolveTokens(args.names, null);`),
			{ names: SEMANTIC_TOKENS }
		);

		// Precondition: with no tokens defined, every value is empty in both
		// places, and the comparison below passes having compared nothing.
		const unset = SEMANTIC_TOKENS.filter((t) => !light[t].raw);
		expect(unset, 'precondition: the light scheme must define these tokens').toEqual([]);

		expect(
			result.scheme,
			'a [data-theme=light] subtree must also re-declare color-scheme, or system ' +
				'colors and UA controls inside it stay dark while the tokens go light'
		).toContain('light');

		const wrong = SEMANTIC_TOKENS.filter((t) => result.out[t] !== light[t].raw);
		expect(
			wrong,
			`nesting light inside dark did not restore these:\n  ` +
				wrong.map((t) => `${t}: got "${result.out[t]}", expected "${light[t].raw}"`).join('\n  ')
		).toEqual([]);
	});

	/*
	 * data-theme="system" re-enters the OS preference inside a pinned subtree;
	 * without it, once an ancestor pins a scheme there is no way back. The
	 * ancestor is pinned to the opposite of the OS, so following the OS is
	 * observable: an unimplemented `system` inherits the pin and fails.
	 */
	for (const os of ['light', 'dark']) {
		test(`[data-theme=system] inside a pinned subtree follows an OS ${os} preference`, async ({
			page
		}) => {
			await page.emulateMedia({ colorScheme: os });
			await waitForStyleSettle(page);

			const r = await page.evaluate(
				new Function(
					'args',
					`${RESOLVE_FN}
					function canvasIn(parent) {
						const probe = document.createElement('div');
						probe.style.color = 'Canvas';
						parent.appendChild(probe);
						const value = getComputedStyle(probe).color;
						probe.remove();
						return value;
					}
					const outer = document.createElement('div');
					outer.setAttribute('data-theme', args.pinned);
					const inner = document.createElement('div');
					inner.setAttribute('data-theme', 'system');
					const probe = document.createElement('div');
					inner.appendChild(probe);
					outer.appendChild(inner);
					document.body.appendChild(outer);
					const cs = getComputedStyle(probe);
					const nested = {};
					for (const n of args.names) nested[n] = cs.getPropertyValue(n).trim();
					const nestedCanvas = canvasIn(inner);
					const pinnedCanvas = canvasIn(outer);
					outer.remove();
					const root = resolveTokens(args.names, null);
					return {
						nested,
						root: Object.fromEntries(args.names.map((n) => [n, root[n].raw])),
						nestedCanvas,
						pinnedCanvas,
						rootCanvas: canvasIn(document.body)
					};`
				),
				{ names: SEMANTIC_TOKENS, pinned: os === 'dark' ? 'light' : 'dark' }
			);

			expect(
				r.pinnedCanvas,
				'precondition: the pinned ancestor must resolve the opposite scheme to the OS'
			).not.toBe(r.rootCanvas);

			const wrong = SEMANTIC_TOKENS.filter((t) => r.nested[t] !== r.root[t]);
			expect(
				wrong,
				`[data-theme=system] did not follow the OS ${os} preference:\n  ` +
					wrong.map((t) => `${t}: got "${r.nested[t]}", expected "${r.root[t]}"`).join('\n  ')
			).toEqual([]);
			expect(
				r.nestedCanvas,
				'system colours inside [data-theme=system] must follow the OS too, or native ' +
					'controls stay in the pinned scheme while the tokens move: color-scheme'
			).toBe(r.rootCanvas);
		});
	}
});

/*
 * The tokens as Tailwind utilities. They must resolve at the element that uses
 * them: a utility reading a variable Tailwind declared once on :root would
 * carry the root's scheme into every themed region, and `@theme inline` is what
 * prevents it. Tailwind generates only the utilities a source file uses, so
 * every class here must appear on a docs page (the semantic tokens page uses
 * them all); the precondition says so when one does not.
 */
const TOKEN_UTILITIES = [
	{ cls: 'bg-ergo-surface', prop: 'backgroundColor', token: '--ergo-surface' },
	{ cls: 'bg-ergo-surface-raised', prop: 'backgroundColor', token: '--ergo-surface-raised' },
	{ cls: 'bg-ergo-surface-sunken', prop: 'backgroundColor', token: '--ergo-surface-sunken' },
	{ cls: 'text-ergo-on-surface', prop: 'color', token: '--ergo-on-surface' },
	{ cls: 'text-ergo-on-surface-muted', prop: 'color', token: '--ergo-on-surface-muted' },
	{ cls: 'border-ergo-border', prop: 'borderTopColor', token: '--ergo-border' },
	...ROLES.flatMap((role) => [
		{ cls: `text-ergo-${role}`, prop: 'color', token: `--ergo-${role}` },
		{ cls: `bg-ergo-${role}`, prop: 'backgroundColor', token: `--ergo-${role}` },
		{ cls: `text-ergo-on-${role}`, prop: 'color', token: `--ergo-on-${role}` },
		{ cls: `bg-ergo-${role}-surface`, prop: 'backgroundColor', token: `--ergo-${role}-surface` }
	])
];

test.describe('Contract: token utilities', () => {
	test.beforeEach(async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.desktop);
		await page.goto('/', { waitUntil: 'networkidle' });
		await waitForStyleSettle(page);
		await unpinDocsTheme(page);
	});

	for (const scheme of ['light', 'dark']) {
		test(`utilities resolve inside a [data-theme=${scheme}] region`, async ({ page }) => {
			// The page in the other scheme, so a root-resolved value would show.
			await page.emulateMedia({ colorScheme: scheme === 'dark' ? 'light' : 'dark' });
			await waitForStyleSettle(page);

			const r = await page.evaluate(
				new Function(
					'args',
					`${RESOLVE_FN}
					const generated = new Set();
					(function walk(rules) {
						for (const rule of rules) {
							if (rule.selectorText) generated.add(rule.selectorText);
							if (rule.cssRules) walk(rule.cssRules);
						}
					})([...document.styleSheets].flatMap((sheet) => {
						try { return [...sheet.cssRules]; } catch { return []; }
					}));
					const tokens = resolveTokens(args.utilities.map((u) => u.token), args.scheme);
					const host = document.createElement('div');
					host.setAttribute('data-theme', args.scheme);
					document.body.appendChild(host);
					const out = [];
					for (const { cls, prop, token } of args.utilities) {
						const el = document.createElement('div');
						el.className = cls;
						host.appendChild(el);
						out.push({
							cls,
							generated: generated.has('.' + cls),
							actual: toRgb(getComputedStyle(el)[prop]),
							expected: tokens[token].rgb
						});
					}
					host.remove();
					return out;`
				),
				{ scheme, utilities: TOKEN_UTILITIES }
			);

			const missing = r.filter((u) => !u.generated).map((u) => u.cls);
			expect(
				missing,
				'precondition: these utilities are not in the built CSS. Tailwind only generates ' +
					'classes a source file uses — add them to the semantic tokens spec page.'
			).toEqual([]);

			const wrong = r
				.filter((u) => JSON.stringify(u.actual) !== JSON.stringify(u.expected))
				.map((u) => `${u.cls}: rgb(${u.actual}) instead of rgb(${u.expected})`);
			expect(
				wrong,
				`inside a ${scheme} region, these resolved another scheme's token:\n  ` + wrong.join('\n  ')
			).toEqual([]);
		});
	}
});

/*
 * The library draws from the token layer: the page, a themed section, every
 * bordered form control and the selection highlight, in both schemes. A token
 * nothing reads proves nothing.
 */

const BORDERED_CONTROLS = [
	{ label: 'text input', html: '<input type="text">' },
	{ label: 'textarea', html: '<textarea></textarea>' },
	{ label: 'select', html: '<select><option>One</option></select>' },
	{ label: 'button', html: '<button type="button">Button</button>' },
	{ label: 'color input', html: '<input type="color">' }
];

test.describe('Contract: the tokens are consumed', () => {
	test.beforeEach(async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.desktop);
		await page.goto('/', { waitUntil: 'networkidle' });
		await waitForStyleSettle(page);
		await unpinDocsTheme(page);
	});

	for (const scheme of ['light', 'dark']) {
		/*
		 * Under an OS preference, with no data-theme anywhere: the page itself is
		 * the surface. `color-scheme` must have widened too, or native controls and
		 * system colours stay light on a dark page.
		 */
		test(`the page paints from the tokens under an OS ${scheme} preference`, async ({ page }) => {
			// The library alone: the docs paint their root in the cover's colour.
			await page.setContent(`<style>${await libraryCss()}</style>`);
			await page.emulateMedia({ colorScheme: scheme });
			await waitForStyleSettle(page);

			const r = await page.evaluate(
				new Function(
					`${RESOLVE_FN}
					const t = resolveTokens(['--ergo-surface', '--ergo-on-surface'], null);
					const cs = getComputedStyle(document.documentElement);
					return {
						surface: t['--ergo-surface'].rgb,
						on: t['--ergo-on-surface'].rgb,
						background: toRgb(cs.backgroundColor),
						color: toRgb(cs.color),
						colorScheme: cs.colorScheme
					};`
				)
			);

			expect(r.colorScheme, 'html must declare color-scheme: light dark').toBe('light dark');
			expect(r.surface, 'precondition: --ergo-surface resolves').not.toBeNull();
			expect(r.background, 'html background is not --ergo-surface').toEqual(r.surface);
			expect(r.color, 'html text colour is not --ergo-on-surface').toEqual(r.on);
		});

		/*
		 * A themed section in the opposite scheme to the page. Its tokens switch by
		 * construction; unless something paints them, the section shows the page
		 * through it: dark tokens, light pixels.
		 */
		test(`a [data-theme="${scheme}"] section paints its own surface`, async ({ page }) => {
			await page.emulateMedia({ colorScheme: scheme === 'dark' ? 'light' : 'dark' });
			await waitForStyleSettle(page);

			const r = await page.evaluate(
				new Function(
					'scheme',
					`${RESOLVE_FN}
					const t = resolveTokens(['--ergo-surface', '--ergo-on-surface'], scheme);
					const host = document.createElement('section');
					host.setAttribute('data-theme', scheme);
					host.textContent = 'Section';
					document.body.appendChild(host);
					const cs = getComputedStyle(host);
					const out = {
						surface: t['--ergo-surface'].rgb,
						on: t['--ergo-on-surface'].rgb,
						background: toRgb(cs.backgroundColor),
						color: toRgb(cs.color)
					};
					host.remove();
					return out;`
				),
				scheme
			);

			expect(r.background, `the ${scheme} section does not paint --ergo-surface`).toEqual(
				r.surface
			);
			expect(r.color, `the ${scheme} section's text is not --ergo-on-surface`).toEqual(r.on);
		});

		/*
		 * Not a currentColor mix, whose ratio moves with the text colour and cannot
		 * guarantee 3:1. The token can, and form controls are the UI components WCAG
		 * 1.4.11 is about.
		 */
		test(`bordered form controls use --ergo-border (${scheme})`, async ({ page }) => {
			const r = await page.evaluate(
				new Function(
					'args',
					`${RESOLVE_FN}
					const border = resolveTokens(['--ergo-border'], args.scheme)['--ergo-border'].rgb;
					const host = document.createElement('div');
					host.setAttribute('data-theme', args.scheme);
					document.body.appendChild(host);
					const out = {};
					for (const { label, html } of args.controls) {
						host.innerHTML = html;
						out[label] = toRgb(getComputedStyle(host.firstElementChild).borderTopColor);
					}
					host.remove();
					return { border, out };`
				),
				{ scheme, controls: BORDERED_CONTROLS }
			);

			expect(r.border, 'precondition: --ergo-border resolves').not.toBeNull();
			const wrong = Object.entries(r.out)
				.filter(([, rgb]) => JSON.stringify(rgb) !== JSON.stringify(r.border))
				.map(([label, rgb]) => `${label}: rgb(${rgb}) instead of rgb(${r.border})`);
			expect(
				wrong,
				`controls not drawing their border from --ergo-border:\n  ` + wrong.join('\n  ')
			).toEqual([]);
		});

		/*
		 * Both halves matter: the highlight must stand off the surface (3:1, a state
		 * indicator under 1.4.11), and the selected text must read on it (4.5:1). A
		 * highlight fixed to one stop disappears into the page in the other scheme.
		 */
		test(`::selection is readable (${scheme})`, async ({ page }) => {
			const r = await page.evaluate(
				new Function(
					'scheme',
					`${RESOLVE_FN}
					const surface = resolveTokens(['--ergo-surface'], scheme)['--ergo-surface'].rgb;
					const host = document.createElement('div');
					host.setAttribute('data-theme', scheme);
					host.innerHTML = '<p>Selected text</p>';
					document.body.appendChild(host);
					const sel = getComputedStyle(host.firstElementChild, '::selection');
					const out = {
						surface,
						rawBackground: sel.backgroundColor,
						background: toRgb(sel.backgroundColor),
						color: toRgb(sel.color)
					};
					host.remove();
					return out;`
				),
				scheme
			);

			expect(
				r.rawBackground,
				'precondition: ::selection must declare a background, or this measures nothing'
			).not.toMatch(/rgba\(0, 0, 0, 0\)|transparent/);

			const offSurface = contrastRgb(r.background, r.surface);
			const text = contrastRgb(r.color, r.background);
			expect(
				offSurface,
				`the ${scheme} selection highlight is ${offSurface.toFixed(2)}:1 against the surface`
			).toBeGreaterThanOrEqual(3);
			expect(text, `selected text is ${text.toFixed(2)}:1 on its highlight`).toBeGreaterThanOrEqual(
				4.5
			);
		});
	}
});

/*
 * Dark is not an inversion. Every token pair can pass in dark while the library
 * still reads wrongly there; the failures are where the pairs do not look: the
 * tints the library paints behind its own text, the dialog (the UA's dark
 * Canvas is the engine's colour, darker than the page in Chromium), and
 * opacity-muted text, whose contrast moves with the scheme because opacity
 * composites in sRGB.
 */

/** WCAG relative luminance of an sRGB triple, 0–255. */
function relativeLuminance(rgb) {
	const [r, g, b] = rgb.map((v) => {
		const c = v / 255;
		return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
	});
	return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

// A role is text too: a link in the accent, an error message in danger.
const TEXT_TOKENS = [
	'--ergo-on-surface',
	'--ergo-on-surface-muted',
	...ROLES.map((role) => `--ergo-${role}`)
];

/*
 * Each specimen's opacity is read from the computed style, not restated. Two
 * opacity rules are absent on purpose: the breadcrumb separator (decoration,
 * with empty alternative text, so 1.4.3 does not apply) and disabled controls
 * (exempt under 1.4.3 as inactive components).
 */
const OPACITY_TEXT = [
	{
		label: 'figcaption',
		html: '<figure><figcaption>Caption</figcaption></figure>',
		target: 'figcaption'
	},
	{
		label: 'table caption',
		html: '<table><caption>Caption</caption><tr><td>Cell</td></tr></table>',
		target: 'caption'
	},
	{ label: 'blockquote', html: '<blockquote>Quoted</blockquote>', target: 'blockquote' },
	{
		label: 'pagination gap',
		html: '<span class="ergo-pagination-gap">…</span>',
		target: '.ergo-pagination-gap'
	},
	// axe-core does not evaluate ::placeholder at all.
	{
		label: 'placeholder',
		html: '<input placeholder="Placeholder">',
		target: 'input',
		pseudo: '::placeholder'
	}
];

test.describe('Contract: dark is not an inversion', () => {
	test.beforeEach(async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.desktop);
		await page.goto('/', { waitUntil: 'networkidle' });
		await waitForStyleSettle(page);
		await unpinDocsTheme(page);
	});

	for (const scheme of ['light', 'dark']) {
		/*
		 * Inverting the light ramp stop for stop puts raised below the page: a card
		 * reads as a hole. Elevation is lightness in both schemes, and in dark it has
		 * to be, because a shadow does not read on a dark page.
		 */
		test(`surfaces keep their order (${scheme})`, async ({ page }) => {
			const resolved = await page.evaluate(
				new Function('args', `${RESOLVE_FN} return resolveTokens(args.names, args.theme);`),
				{ names: SURFACES, theme: scheme }
			);
			const [page_, raised, sunken] = SURFACES.map((s) => {
				expect(resolved[s].rgb, `precondition: ${s} resolves`).not.toBeNull();
				return relativeLuminance(resolved[s].rgb);
			});

			expect(
				raised,
				`--ergo-surface-raised is not lighter than --ergo-surface in the ${scheme} scheme`
			).toBeGreaterThan(page_);
			expect(
				page_,
				`--ergo-surface is not lighter than --ergo-surface-sunken in the ${scheme} scheme`
			).toBeGreaterThan(sunken);
		});

		/*
		 * The tint budget. CURRENTCOLOR_TINT_CEILING is the heaviest tint the
		 * library paints behind text, held there by palette-ledger.test.js; here,
		 * every text token must still clear 4.5:1 on it. Built with the library's
		 * own idiom, so the browser does the mixing.
		 */
		for (const text of TEXT_TOKENS) {
			test(`${text} keeps 4.5:1 on a ${CURRENTCOLOR_TINT_CEILING}% tint of itself (${scheme})`, async ({
				page
			}) => {
				const results = await page.evaluate(
					new Function(
						'args',
						`${COMPOSITE_FN}
						const out = {};
						for (const surface of args.surfaces) {
							const host = document.createElement('div');
							host.setAttribute('data-theme', args.scheme);
							host.style.background = 'var(' + surface + ')';
							const chip = document.createElement('span');
							chip.textContent = 'Tinted';
							chip.style.color = 'var(' + args.text + ')';
							chip.style.background =
								'color-mix(in srgb, currentColor ' + args.ceiling + '%, transparent)';
							host.appendChild(chip);
							document.body.appendChild(host);
							const under = getComputedStyle(host).backgroundColor;
							const cs = getComputedStyle(chip);
							out[surface] = {
								text: composite(cs.color, under),
								background: composite(cs.backgroundColor, under)
							};
							host.remove();
						}
						return out;`
					),
					{ scheme, text, surfaces: SURFACES, ceiling: CURRENTCOLOR_TINT_CEILING }
				);

				const short = Object.entries(results)
					.map(([surface, r]) => ({ surface, ratio: contrastRgb(r.text, r.background) }))
					.filter((r) => r.ratio < 4.5)
					.map(
						(r) =>
							`${text} on ${r.surface} + ${CURRENTCOLOR_TINT_CEILING}%: ${r.ratio.toFixed(2)}:1`
					);

				expect(
					short,
					`In the ${scheme} scheme the library's heaviest tint takes this text below WCAG ` +
						`1.4.3's 4.5:1. The tint is a hover or a code chip — the text on it is still ` +
						`text:\n  ` +
						short.join('\n  ')
				).toEqual([]);
			});
		}

		/*
		 * Opacity composites in sRGB, so the same opacity costs a different amount
		 * of contrast in each scheme and on each surface. Every opacity rule on text
		 * is held to 4.5:1 on all three surfaces, in both schemes.
		 */
		test(`opacity-muted text keeps 4.5:1 (${scheme})`, async ({ page }) => {
			const results = await page.evaluate(
				new Function(
					'args',
					`${RESOLVE_FN}
					const out = [];
					for (const surface of args.surfaces) {
						for (const { label, html, target, pseudo } of args.specimens) {
							const host = document.createElement('div');
							host.setAttribute('data-theme', args.scheme);
							host.style.background = 'var(' + surface + ')';
							host.innerHTML = html;
							document.body.appendChild(host);
							const el = host.querySelector(target);
							const cs = getComputedStyle(el, pseudo || null);
							const under = getComputedStyle(host).backgroundColor;
							const c = document.createElement('canvas');
							c.width = c.height = 1;
							const ctx = c.getContext('2d');
							ctx.fillStyle = under;
							ctx.fillRect(0, 0, 1, 1);
							const opacity = parseFloat(cs.opacity);
							ctx.globalAlpha = opacity;
							ctx.fillStyle = cs.color;
							ctx.fillRect(0, 0, 1, 1);
							out.push({
								label,
								surface,
								opacity,
								text: Array.from(ctx.getImageData(0, 0, 1, 1).data).slice(0, 3),
								background: toRgb(under)
							});
							host.remove();
						}
					}
					return out;`
				),
				{ scheme, surfaces: SURFACES, specimens: OPACITY_TEXT }
			);

			// Precondition: a specimen whose rule stopped matching renders at full
			// opacity and passes without testing anything.
			const unmuted = [...new Set(results.filter((r) => r.opacity >= 1).map((r) => r.label))];
			expect(unmuted, 'precondition: every specimen is muted by opacity').toEqual([]);

			const short = results
				.map((r) => ({ ...r, ratio: contrastRgb(r.text, r.background) }))
				.filter((r) => r.ratio < 4.5)
				.map((r) => `${r.label} (opacity ${r.opacity}) on ${r.surface}: ${r.ratio.toFixed(2)}:1`);

			expect(
				short,
				`opacity-muted text below WCAG 1.4.3's 4.5:1 in the ${scheme} scheme:\n  ` +
					short.join('\n  ')
			).toEqual([]);
		});

		/*
		 * A dialog is the raised surface, not the UA's Canvas / CanvasText, which
		 * equal the raised token in light and so hide the omission. In dark, Canvas
		 * is the engine's colour (#121212 in Chromium), darker than the page, and the
		 * dialog disappears into what it covers.
		 */
		test(`a modal dialog paints the raised surface (${scheme})`, async ({ page }) => {
			await page.emulateMedia({ colorScheme: scheme });
			await waitForStyleSettle(page);

			const r = await page.evaluate(
				new Function(
					`${RESOLVE_FN}
					const t = resolveTokens(['--ergo-surface', '--ergo-surface-raised', '--ergo-on-surface'], null);
					const dialog = document.createElement('dialog');
					dialog.setAttribute('aria-label', 'Probe');
					dialog.textContent = 'Dialog';
					document.body.appendChild(dialog);
					dialog.showModal();
					const cs = getComputedStyle(dialog);
					const out = {
						page: t['--ergo-surface'].rgb,
						raised: t['--ergo-surface-raised'].rgb,
						on: t['--ergo-on-surface'].rgb,
						background: toRgb(cs.backgroundColor),
						color: toRgb(cs.color)
					};
					dialog.close();
					dialog.remove();
					return out;`
				)
			);

			expect(r.raised, 'precondition: --ergo-surface-raised resolves').not.toBeNull();
			expect(r.background, `the ${scheme} dialog does not paint --ergo-surface-raised`).toEqual(
				r.raised
			);
			expect(r.color, `the ${scheme} dialog's text is not --ergo-on-surface`).toEqual(r.on);
			expect(
				relativeLuminance(r.background),
				`the ${scheme} dialog is not lighter than the page it covers`
			).toBeGreaterThan(relativeLuminance(r.page));
		});

		/*
		 * The region rule in colors/semantic.css paints every [data-theme] element
		 * with the page surface, at (0,1,0), more specific than `dialog`. A themed
		 * dialog must keep its own scheme's raised surface.
		 */
		test(`a dialog with data-theme="${scheme}" paints its scheme's raised surface`, async ({
			page
		}) => {
			await page.emulateMedia({ colorScheme: scheme === 'dark' ? 'light' : 'dark' });
			await waitForStyleSettle(page);

			const r = await page.evaluate(
				new Function(
					'scheme',
					`${RESOLVE_FN}
					const raised = resolveTokens(['--ergo-surface-raised'], scheme)['--ergo-surface-raised'].rgb;
					const dialog = document.createElement('dialog');
					dialog.setAttribute('data-theme', scheme);
					dialog.setAttribute('aria-label', 'Probe');
					dialog.textContent = 'Dialog';
					document.body.appendChild(dialog);
					dialog.showModal();
					const background = toRgb(getComputedStyle(dialog).backgroundColor);
					dialog.close();
					dialog.remove();
					return { raised, background };`
				),
				scheme
			);

			expect(r.background, `a data-theme="${scheme}" dialog paints as a page, not raised`).toEqual(
				r.raised
			);
		});
	}
});

/*
 * Focus is visible in every colour mode. The ring is a box-shadow, and forced
 * colours sets every box-shadow to none, so each ring is paired with a
 * transparent outline that forced colours repaints; with `outline: none`
 * focus vanishes there (WCAG 2.4.7). The specimens cover the controls' own
 * rings and the page/focus.css fallback, and both tests share them so the
 * modes compare like for like.
 *
 * Chromium only. WebKit's forced-colours emulation matches the media query
 * without forcing colours, so a transparent outline stays transparent, and no
 * shipping WebKit has a forced-colours mode. WebKit's Tab also skips buttons
 * and links unless an OS keyboard setting is on.
 * See docs/decisions/2026-02-22-focus-ring-box-shadow.md.
 */

const FOCUSABLES = [
	{ label: 'button', html: '<button type="button">Button</button>' },
	{ label: 'submit input', html: '<input type="submit" value="Submit">' },
	{ label: 'text input', html: '<input type="text" aria-label="Text">' },
	{ label: 'input with no type', html: '<input aria-label="Untyped">' },
	{ label: 'textarea', html: '<textarea aria-label="Area"></textarea>' },
	{ label: 'select', html: '<select aria-label="Choice"><option>One</option></select>' },
	{ label: 'checkbox', html: '<input type="checkbox" aria-label="Check">' },
	{ label: 'radio', html: '<input type="radio" aria-label="Radio">' },
	{ label: 'range', html: '<input type="range" aria-label="Range">' },
	{ label: 'color input', html: '<input type="color" aria-label="Colour">' },
	{ label: 'file input', html: '<input type="file" aria-label="File">' },
	// The rest have no rule of their own and take the page/focus.css fallback.
	{ label: 'link', html: '<a href="#focus-probe">Link</a>' },
	{ label: 'summary', html: '<details><summary>Summary</summary></details>' },
	{ label: 'tabindex element', html: '<div tabindex="0">Focusable</div>' },
	{
		label: 'ergo-nav-list link',
		html: '<nav class="ergo-nav-list" aria-label="Section"><ul><li><a href="#n">Item</a></li></ul></nav>'
	},
	{
		label: 'ergo-pagination link',
		html: '<nav class="ergo-pagination" aria-label="Pages"><ol><li><a href="#p">2</a></li></ol></nav>'
	},
	{
		label: 'ergo-dialog close',
		html: '<button class="ergo-dialog-close" aria-label="Close">&times;</button>'
	}
];

/**
 * Keyboard-focuses each specimen by Tab from an input placed before it, so
 * :focus-visible matches as it would for a keyboard user, and reads its focus
 * styles.
 */
async function focusStyles(page) {
	const out = [];
	for (const { label, html } of FOCUSABLES) {
		await page.evaluate((markup) => {
			const host = document.createElement('div');
			host.id = 'focus-probe';
			host.innerHTML = '<input id="focus-probe-before" aria-label="Before">' + markup;
			document.body.prepend(host);
			document.getElementById('focus-probe-before').focus();
		}, html);
		await page.keyboard.press('Tab');
		out.push({
			label,
			...(await page.evaluate(() => {
				const el = document.activeElement;
				const cs = getComputedStyle(el);
				const ruler = document.createElement('div');
				ruler.style.borderTop = 'var(--ergo-ring-width) solid';
				document.body.appendChild(ruler);
				const ringWidth = parseFloat(getComputedStyle(ruler).borderTopWidth);
				ruler.remove();
				const result = {
					reached: el.id !== 'focus-probe-before' && !!el.closest('#focus-probe'),
					focusVisible: el.matches(':focus-visible'),
					boxShadow: cs.boxShadow,
					forcedColorAdjust: cs.forcedColorAdjust,
					outlineStyle: cs.outlineStyle,
					outlineWidth: parseFloat(cs.outlineWidth),
					outlineColor: cs.outlineColor,
					ringWidth
				};
				document.getElementById('focus-probe').remove();
				return result;
			}))
		});
	}
	return out;
}

const transparent = (css) => /rgba\(0, 0, 0, 0\)|transparent/.test(css);

test.describe('Contract: focus is visible in every colour mode', () => {
	test.beforeEach(async ({ page, browserName }) => {
		test.skip(browserName !== 'chromium', 'forced colours and keyboard focus: see the note above');
		await page.setViewportSize(VIEWPORTS.desktop);
		await page.goto('/', { waitUntil: 'networkidle' });
		await waitForStyleSettle(page);
		await unpinDocsTheme(page);
	});

	test('every focusable shows a ring under keyboard focus', async ({ page }) => {
		const results = await focusStyles(page);

		const unreached = results.filter((r) => !r.reached || !r.focusVisible).map((r) => r.label);
		expect(unreached, 'precondition: Tab must reach each specimen with :focus-visible').toEqual([]);

		// The ring is the box-shadow everywhere except the range input, which
		// draws an outline because a box-shadow wraps its track awkwardly.
		const ringless = results
			.filter(
				(r) => r.boxShadow === 'none' && (r.outlineStyle === 'none' || transparent(r.outlineColor))
			)
			.map((r) => r.label);
		expect(ringless, 'focused with no visible ring').toEqual([]);
	});

	test('every focusable keeps an indicator under forced colours', async ({ page }) => {
		await page.emulateMedia({ forcedColors: 'active' });
		await waitForStyleSettle(page);
		expect(
			await page.evaluate(() => matchMedia('(forced-colors: active)').matches),
			'precondition: forced colours must be active'
		).toBe(true);

		const results = await focusStyles(page);

		const unreached = results.filter((r) => !r.reached || !r.focusVisible).map((r) => r.label);
		expect(unreached, 'precondition: Tab must reach each specimen with :focus-visible').toEqual([]);

		// Forced colours removes every box-shadow, so the outline is all there
		// is: drawn, at least as wide as the ring, in a colour forced colours has
		// made visible. The UA exempts the colour input (`forced-color-adjust:
		// none`, so its swatch shows the colour), whose box-shadow ring survives.
		const outlined = (r) =>
			r.outlineStyle !== 'none' && r.outlineWidth >= r.ringWidth && !transparent(r.outlineColor);
		const exempt = (r) => r.forcedColorAdjust === 'none' && r.boxShadow !== 'none';
		const missing = results
			.filter((r) => !outlined(r) && !exempt(r))
			.map(
				(r) =>
					`${r.label}: outline ${r.outlineStyle} ${r.outlineWidth}px ${r.outlineColor}, ` +
					`box-shadow ${r.boxShadow}`
			);
		expect(
			missing,
			'Under forced colours these show no focus indicator at all (WCAG 2.4.7). ' +
				'`outline: none` removes the only thing forced colours leaves standing; ' +
				'use `outline: var(--ergo-ring-width) solid transparent` instead:\n  ' +
				missing.join('\n  ')
		).toEqual([]);
	});
});
