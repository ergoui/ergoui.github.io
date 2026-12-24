/**
 * The element units apply on the element defaults page:
 * rhythm, heading order, list markers, link underlines, tables, code, the
 * summary's target, the dialog.
 */

import { expect, test } from '@playwright/test';
import { VIEWPORTS, waitForStyleSettle } from './fixtures.js';

const URL = '/docs/more/elements';

test.describe('Element Defaults', () => {
	test('a block keeps a line above it, and none below', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.mobile);
		await page.goto(URL, { waitUntil: 'networkidle' });

		const margins = await page.evaluate(() => {
			// Scoped to the page body: the docs breadcrumb and pager are <ol>s too.
			const body = document.querySelector('.docs-shell-body');
			const elements = {
				blockquote: body.querySelector('blockquote'),
				pre: body.querySelector('pre'),
				ul: body.querySelector('ul'),
				ol: body.querySelector('ol'),
				dl: body.querySelector('dl'),
				// A probe, not the page's table, whose docs scroll region takes its margin.
				table: body.appendChild(document.createElement('table')),
				details: body.querySelector('details'),
				address: document.querySelector('address')
			};
			const result = {};
			for (const [name, el] of Object.entries(elements)) {
				const computed = getComputedStyle(el);
				result[name] = [parseFloat(computed.marginTop), parseFloat(computed.marginBottom)];
			}
			result.line = parseFloat(getComputedStyle(document.body).lineHeight);
			return result;
		});

		const { line, ...blocks } = margins;
		for (const [element, margin] of Object.entries(blocks)) {
			expect(margin, `${element}: one line above, none below`).toEqual([line, 0]);
		}
	});

	/*
	 * Text trims by default and is spaced in whole lines: a paragraph has no
	 * margin and a first line indented by one line; a heading keeps a line above.
	 */
	test('text trims by default and is spaced in whole lines', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.mobile);
		await page.goto(URL, { waitUntil: 'networkidle' });

		const measured = await page.evaluate(() => {
			const host = document.createElement('div');
			host.innerHTML = '<p>One</p><h2>Two</h2><p>Three</p>';
			document.querySelector('.docs-shell-body').append(host);
			const [p, h2] = [...host.children].map((el) => getComputedStyle(el));
			const out = {
				line: parseFloat(getComputedStyle(document.body).lineHeight),
				trimmed: p.textBoxTrim,
				p: [parseFloat(p.marginTop), parseFloat(p.marginBottom)],
				indent: parseFloat(p.textIndent),
				h2: [parseFloat(h2.marginTop), parseFloat(h2.marginBottom)]
			};
			host.remove();
			return out;
		});

		expect(measured.trimmed, 'text trims by default').toBe('trim-both');
		expect(measured.p, 'a paragraph: no margin').toEqual([0, 0]);
		expect(measured.indent, 'its first line indented by one line').toBe(measured.line);
		expect(measured.h2, 'an h2: one line above, none below').toEqual([measured.line, 0]);
	});

	test('each term after the first is a line below the pair before it', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.mobile);
		await page.goto(URL, { waitUntil: 'networkidle' });

		const measured = await page.evaluate(() => {
			const dts = [...document.querySelectorAll('dl')]
				.find((dl) => dl.querySelectorAll('dt').length > 1)
				.querySelectorAll('dt');
			return {
				line: parseFloat(getComputedStyle(document.body).lineHeight),
				first: parseFloat(getComputedStyle(dts[0]).marginTop),
				second: parseFloat(getComputedStyle(dts[1]).marginTop),
				dd: parseFloat(getComputedStyle(document.querySelector('dd')).marginBottom)
			};
		});

		expect(measured.first, 'the first term adds nothing above').toBe(0);
		expect(measured.second).toBe(measured.line);
		expect(measured.dd, 'the line is the term’s, not the description’s').toBe(0);
	});

	test('headings maintain size hierarchy h1 > h2 > h3 > h4', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.mobile);
		await page.goto(URL, { waitUntil: 'networkidle' });

		const sizes = await page.evaluate(() => {
			const headings = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'];
			return headings.map((tag) => {
				const els = document.querySelectorAll(`section ${tag}`);
				for (const el of els) {
					if (el.textContent.includes('Heading Level')) {
						return parseFloat(getComputedStyle(el).fontSize);
					}
				}
				return 0;
			});
		});

		expect(sizes[0]).toBeGreaterThan(sizes[1]);
		expect(sizes[1]).toBeGreaterThan(sizes[2]);
		expect(sizes[2]).toBeGreaterThan(sizes[3]);

		// h5 and h6 are the base step, one below h4.
		expect(sizes[3]).toBeGreaterThanOrEqual(sizes[4]);
	});

	test('headings have bold font-weight', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.mobile);
		await page.goto(URL, { waitUntil: 'networkidle' });

		const weights = await page.evaluate(() => {
			return ['h1', 'h2', 'h3'].map((tag) => {
				const el = document.querySelector(`section ${tag}`);
				return parseInt(getComputedStyle(el).fontWeight, 10);
			});
		});

		for (const weight of weights) {
			expect(weight).toBeGreaterThanOrEqual(600);
		}
	});

	test('unordered list has disc markers and padding', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.mobile);
		await page.goto(URL, { waitUntil: 'networkidle' });

		const styles = await page.evaluate(() => {
			const ul = document.querySelector('ul');
			const computed = getComputedStyle(ul);
			return {
				listStyleType: computed.listStyleType,
				paddingLeft: parseFloat(computed.paddingLeft)
			};
		});

		expect(styles.listStyleType).toBe('disc');
		expect(styles.paddingLeft).toBeGreaterThan(0);
	});

	test('ordered list has decimal markers and padding', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.mobile);
		await page.goto(URL, { waitUntil: 'networkidle' });

		const styles = await page.evaluate(() => {
			// The breadcrumb is an <ol> too, so scope to the body.
			const ol = document.querySelector('.docs-shell-body ol');
			const computed = getComputedStyle(ol);
			return {
				listStyleType: computed.listStyleType,
				paddingLeft: parseFloat(computed.paddingLeft)
			};
		});

		expect(styles.listStyleType).toBe('decimal');
		expect(styles.paddingLeft).toBeGreaterThan(0);
	});

	test('links have underline for WCAG 1.4.1 compliance', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.mobile);
		await page.goto(URL, { waitUntil: 'networkidle' });

		const textDecoration = await page.evaluate(() => {
			const link = document.querySelector('a[href]');
			return getComputedStyle(link).textDecorationLine;
		});

		expect(textDecoration).toBe('underline');
	});

	test('table cells have padding and bottom borders', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.mobile);
		await page.goto(URL, { waitUntil: 'networkidle' });

		const styles = await page.evaluate(() => {
			const th = document.querySelector('thead th');
			const td = document.querySelector('tbody td');
			const thComputed = getComputedStyle(th);
			const tdComputed = getComputedStyle(td);
			return {
				thPadding: parseFloat(thComputed.paddingTop) + parseFloat(thComputed.paddingLeft),
				tdPadding: parseFloat(tdComputed.paddingTop) + parseFloat(tdComputed.paddingLeft),
				thFontWeight: parseInt(thComputed.fontWeight, 10),
				tdBorderBottom: tdComputed.borderBottomStyle
			};
		});

		expect(styles.thPadding).toBeGreaterThan(0);
		expect(styles.tdPadding).toBeGreaterThan(0);
		expect(styles.thFontWeight).toBeGreaterThanOrEqual(700);
		expect(styles.tdBorderBottom).toBe('solid');
	});

	test('blockquote has left border', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.mobile);
		await page.goto(URL, { waitUntil: 'networkidle' });

		const borderLeft = await page.evaluate(() => {
			const bq = document.querySelector('blockquote');
			return parseFloat(getComputedStyle(bq).borderLeftWidth);
		});

		expect(borderLeft).toBeGreaterThan(0);
	});

	test('pre element has background differentiation', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.mobile);
		await page.goto(URL, { waitUntil: 'networkidle' });

		const styles = await page.evaluate(() => {
			const pre = document.querySelector('pre');
			const computed = getComputedStyle(pre);
			return {
				background: computed.backgroundColor,
				padding: parseFloat(computed.paddingTop),
				overflowX: computed.overflowX
			};
		});

		expect(styles.background).not.toBe('rgba(0, 0, 0, 0)');
		expect(styles.padding).toBeGreaterThan(0);
		expect(styles.overflowX).toBe('auto');
	});

	test('inline code has background differentiation', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.mobile);
		await page.goto(URL, { waitUntil: 'networkidle' });

		const background = await page.evaluate(() => {
			const codes = document.querySelectorAll('p code');
			if (codes.length === 0) return 'rgba(0, 0, 0, 0)';
			return getComputedStyle(codes[0]).backgroundColor;
		});

		expect(background).not.toBe('rgba(0, 0, 0, 0)');
	});

	test('summary has minimum touch target height', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.mobile);
		await page.goto(URL, { waitUntil: 'networkidle' });

		const height = await page.evaluate(() => {
			const summary = document.querySelector('summary');
			return summary.getBoundingClientRect().height;
		});

		// WCAG 2.5.5's 44px, which --ergo-touch-min (3.5rem) clears at every tier.
		expect(height).toBeGreaterThanOrEqual(44);
	});

	test('summary has pointer cursor', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.mobile);
		await page.goto(URL, { waitUntil: 'networkidle' });

		const cursor = await page.evaluate(() => {
			const summary = document.querySelector('summary');
			return getComputedStyle(summary).cursor;
		});

		expect(cursor).toBe('pointer');
	});

	test('strong and b elements are bold', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.mobile);
		await page.goto(URL, { waitUntil: 'networkidle' });

		const weights = await page.evaluate(() => {
			const strong = document.querySelector('strong');
			const b = document.querySelector('b');
			return {
				strong: parseInt(getComputedStyle(strong).fontWeight, 10),
				b: parseInt(getComputedStyle(b).fontWeight, 10)
			};
		});

		expect(weights.strong).toBeGreaterThanOrEqual(700);
		expect(weights.b).toBeGreaterThanOrEqual(700);
	});

	test('abbr with title has dotted underline and help cursor', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.mobile);
		await page.goto(URL, { waitUntil: 'networkidle' });

		const styles = await page.evaluate(() => {
			const abbr = document.querySelector('abbr[title]');
			const computed = getComputedStyle(abbr);
			return {
				textDecorationStyle: computed.textDecorationStyle,
				cursor: computed.cursor
			};
		});

		expect(styles.textDecorationStyle).toBe('dotted');
		expect(styles.cursor).toBe('help');
	});

	test('description list terms are bold', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.mobile);
		await page.goto(URL, { waitUntil: 'networkidle' });

		const dtWeight = await page.evaluate(() => {
			const dt = document.querySelector('dt');
			return parseInt(getComputedStyle(dt).fontWeight, 10);
		});

		expect(dtWeight).toBeGreaterThanOrEqual(700);
	});

	test('dd elements are indented', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.mobile);
		await page.goto(URL, { waitUntil: 'networkidle' });

		const marginLeft = await page.evaluate(() => {
			const dd = document.querySelector('dd');
			return parseFloat(getComputedStyle(dd).marginLeft);
		});

		expect(marginLeft).toBeGreaterThan(0);
	});

	test('dialog has expected styling when open', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.mobile);
		await page.goto(URL, { waitUntil: 'networkidle' });

		await page.click('button:has-text("Open Dialog")');
		await waitForStyleSettle(page);

		const styles = await page.evaluate(() => {
			const dialog = document.querySelector('dialog[open]');
			if (!dialog) return null;
			const computed = getComputedStyle(dialog);
			return {
				padding: parseFloat(computed.paddingTop),
				borderRadius: computed.borderRadius,
				borderColor: computed.borderTopColor
			};
		});

		expect(styles).not.toBeNull();
		expect(styles.padding).toBeGreaterThan(0);
		// Transparent, for forced colours to repaint (ergo-dialog-surface, overlays-utilities.css).
		expect(styles.borderColor).toMatch(/rgba\(0, 0, 0, 0\)|transparent/);
	});

	test('fieldset has visible border', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.mobile);
		await page.goto(URL, { waitUntil: 'networkidle' });

		const styles = await page.evaluate(() => {
			const fieldset = document.querySelector('fieldset');
			const computed = getComputedStyle(fieldset);
			return {
				borderStyle: computed.borderTopStyle,
				borderWidth: parseFloat(computed.borderTopWidth),
				padding: parseFloat(computed.paddingTop)
			};
		});

		expect(styles.borderStyle).toBe('solid');
		expect(styles.borderWidth).toBeGreaterThan(0);
		expect(styles.padding).toBeGreaterThan(0);
	});

	test('legend is bold', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.mobile);
		await page.goto(URL, { waitUntil: 'networkidle' });

		const weight = await page.evaluate(() => {
			const legend = document.querySelector('legend');
			return parseInt(getComputedStyle(legend).fontWeight, 10);
		});

		expect(weight).toBeGreaterThanOrEqual(700);
	});

	// One line: a line of padding less the rule, then the rule. No margin.
	test('hr is one line, its rule at the foot of it', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.mobile);
		await page.goto(URL, { waitUntil: 'networkidle' });

		const styles = await page.evaluate(() => {
			const hr = document.querySelector('hr');
			const computed = getComputedStyle(hr);
			return {
				line: parseFloat(getComputedStyle(document.body).lineHeight),
				rule: parseFloat(computed.borderBottomWidth),
				ruleStyle: computed.borderBottomStyle,
				ruleAbove: parseFloat(computed.borderTopWidth),
				paddingTop: parseFloat(computed.paddingTop),
				paddingBottom: parseFloat(computed.paddingBottom),
				marginTop: parseFloat(computed.marginTop),
				marginBottom: parseFloat(computed.marginBottom)
			};
		});

		expect(styles.rule).toBeGreaterThan(0);
		expect(styles.ruleStyle).toBe('solid');
		expect(styles.ruleAbove).toBe(0);
		expect(styles.paddingBottom, 'nothing below the rule').toBe(0);
		expect(styles.paddingTop + styles.rule, 'the rule is paid from the padding').toBe(styles.line);
		expect([styles.marginTop, styles.marginBottom], 'no margin').toEqual([0, 0]);
	});

	test('address has normal font-style (not italic)', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.mobile);
		await page.goto(URL, { waitUntil: 'networkidle' });

		const fontStyle = await page.evaluate(() => {
			const address = document.querySelector('address');
			return getComputedStyle(address).fontStyle;
		});

		expect(fontStyle).toBe('normal');
	});

	test('mark element has visible highlight', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.mobile);
		await page.goto(URL, { waitUntil: 'networkidle' });

		const background = await page.evaluate(() => {
			const mark = document.querySelector('mark');
			return getComputedStyle(mark).backgroundColor;
		});

		expect(background).not.toBe('rgba(0, 0, 0, 0)');
	});

	test('kbd has border styling', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.mobile);
		await page.goto(URL, { waitUntil: 'networkidle' });

		const styles = await page.evaluate(() => {
			const kbd = document.querySelector('kbd');
			const computed = getComputedStyle(kbd);
			return {
				borderWidth: parseFloat(computed.borderTopWidth),
				borderStyle: computed.borderTopStyle,
				padding: parseFloat(computed.paddingLeft)
			};
		});

		expect(styles.borderWidth).toBeGreaterThan(0);
		expect(styles.borderStyle).toBe('solid');
		expect(styles.padding).toBeGreaterThan(0);
	});
});
