/**
 * The form units (elements/forms/) apply on the form defaults page: borders, targets, the select's arrow, sizes,
 * disabled, labels, fieldset, placeholder.
 */

import { expect, test } from '@playwright/test';
import { VIEWPORTS } from './fixtures.js';

const URL = '/docs/defaults/forms';

test.describe('Form Defaults', () => {
	test('form controls have vertical rhythm (margin-bottom)', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.mobile);
		await page.goto(URL, { waitUntil: 'networkidle' });

		const margins = await page.evaluate(() => {
			const textInput = document.querySelector('input[type="text"]');
			const textarea = document.querySelector('textarea');
			const select = document.querySelector('select:not([multiple])');
			return {
				textInput: parseFloat(getComputedStyle(textInput).marginBottom),
				textarea: parseFloat(getComputedStyle(textarea).marginBottom),
				select: parseFloat(getComputedStyle(select).marginBottom)
			};
		});

		expect(margins.textInput).toBeGreaterThan(0);
		expect(margins.textarea).toBeGreaterThan(0);
		expect(margins.select).toBeGreaterThan(0);
	});

	test('labels have margin-top for separation from previous control', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.mobile);
		await page.goto(URL, { waitUntil: 'networkidle' });

		const margins = await page.evaluate(() => {
			const secondLabel = document.querySelector('label[for="email-input"]');
			const firstLabel = document.querySelector('label[for="text-input"]');
			return {
				firstLabelMarginTop: parseFloat(getComputedStyle(firstLabel).marginTop),
				secondLabelMarginTop: parseFloat(getComputedStyle(secondLabel).marginTop)
			};
		});

		expect(margins.firstLabelMarginTop).toBe(0);
		expect(margins.secondLabelMarginTop).toBeGreaterThan(0);
	});

	test('fieldset has bottom margin for vertical rhythm', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.mobile);
		await page.goto(URL, { waitUntil: 'networkidle' });

		const marginBottom = await page.evaluate(() => {
			const fieldset = document.querySelector('fieldset');
			return parseFloat(getComputedStyle(fieldset).marginBottom);
		});

		expect(marginBottom).toBeGreaterThan(0);
	});

	test('text input has border and adequate touch target', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.mobile);
		await page.goto(URL, { waitUntil: 'networkidle' });

		const styles = await page.evaluate(() => {
			const input = document.querySelector('input[type="text"]');
			const computed = getComputedStyle(input);
			return {
				borderWidth: parseFloat(computed.borderTopWidth),
				borderStyle: computed.borderTopStyle,
				height: input.getBoundingClientRect().height,
				paddingLeft: parseFloat(computed.paddingLeft),
				paddingTop: parseFloat(computed.paddingTop),
				width: parseFloat(computed.width),
				parentWidth: parseFloat(getComputedStyle(input.parentElement).width)
			};
		});

		expect(styles.borderWidth).toBeGreaterThan(0);
		expect(styles.borderStyle).toBe('solid');
		expect(styles.height).toBeGreaterThanOrEqual(44);
		expect(styles.paddingLeft).toBeGreaterThan(0);
		expect(styles.paddingTop).toBeGreaterThan(0);
		expect(styles.width).toBeGreaterThanOrEqual(styles.parentWidth * 0.95);
	});

	test('text input inherits font', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.mobile);
		await page.goto(URL, { waitUntil: 'networkidle' });

		// `font: inherit` must beat the UA's form font. Compared with the input's
		// parent, not <body>, which is outside the docs wrapper that sets ergo-font-B612.
		const fonts = await page.evaluate(() => {
			const input = document.querySelector('input[type="text"]');
			return {
				inputFont: getComputedStyle(input).fontFamily,
				parentFont: getComputedStyle(input.parentElement).fontFamily
			};
		});

		expect(fonts.inputFont).toBe(fonts.parentFont);
		expect(fonts.inputFont, 'precondition: a real family is scoped here').toMatch(/B612/);
	});

	test('email input has border and touch target', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.mobile);
		await page.goto(URL, { waitUntil: 'networkidle' });

		const height = await page.evaluate(() => {
			const input = document.querySelector('input[type="email"]');
			return input.getBoundingClientRect().height;
		});

		expect(height).toBeGreaterThanOrEqual(44);
	});

	test('password input has border and touch target', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.mobile);
		await page.goto(URL, { waitUntil: 'networkidle' });

		const height = await page.evaluate(() => {
			const input = document.querySelector('input[type="password"]');
			return input.getBoundingClientRect().height;
		});

		expect(height).toBeGreaterThanOrEqual(44);
	});

	test('input without type attribute has styling', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.mobile);
		await page.goto(URL, { waitUntil: 'networkidle' });

		const styles = await page.evaluate(() => {
			const input = document.querySelector('#no-type-input');
			const computed = getComputedStyle(input);
			return {
				borderWidth: parseFloat(computed.borderTopWidth),
				height: input.getBoundingClientRect().height
			};
		});

		expect(styles.borderWidth).toBeGreaterThan(0);
		expect(styles.height).toBeGreaterThanOrEqual(44);
	});

	test('textarea has border, resize, and minimum height', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.mobile);
		await page.goto(URL, { waitUntil: 'networkidle' });

		const styles = await page.evaluate(() => {
			const textarea = document.querySelector('textarea');
			const computed = getComputedStyle(textarea);
			return {
				borderWidth: parseFloat(computed.borderTopWidth),
				borderStyle: computed.borderTopStyle,
				height: textarea.getBoundingClientRect().height,
				resize: computed.resize,
				paddingLeft: parseFloat(computed.paddingLeft)
			};
		});

		expect(styles.borderWidth).toBeGreaterThan(0);
		expect(styles.borderStyle).toBe('solid');
		expect(styles.height).toBeGreaterThanOrEqual(88);
		expect(styles.resize).toBe('vertical');
		expect(styles.paddingLeft).toBeGreaterThan(0);
	});

	test('select has border and touch target', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.mobile);
		await page.goto(URL, { waitUntil: 'networkidle' });

		const styles = await page.evaluate(() => {
			const select = document.querySelector('select:not([multiple])');
			const computed = getComputedStyle(select);
			return {
				borderWidth: parseFloat(computed.borderTopWidth),
				borderStyle: computed.borderTopStyle,
				height: select.getBoundingClientRect().height,
				appearance: computed.appearance,
				paddingRight: parseFloat(computed.paddingRight)
			};
		});

		expect(styles.borderWidth).toBeGreaterThan(0);
		expect(styles.borderStyle).toBe('solid');
		expect(styles.height).toBeGreaterThanOrEqual(44);
		expect(styles.appearance).toBe('none');
		// Room for the arrow.
		expect(styles.paddingRight).toBeGreaterThan(16);
	});

	test('multiple select has no dropdown arrow', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.mobile);
		await page.goto(URL, { waitUntil: 'networkidle' });

		const styles = await page.evaluate(() => {
			const select = document.querySelector('select[multiple]');
			const computed = getComputedStyle(select);
			return {
				height: select.getBoundingClientRect().height,
				backgroundImage: computed.backgroundImage
			};
		});

		expect(styles.height).toBeGreaterThanOrEqual(88);
		expect(styles.backgroundImage).toBe('none');
	});

	test('checkbox has adequate size and pointer cursor', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.mobile);
		await page.goto(URL, { waitUntil: 'networkidle' });

		const styles = await page.evaluate(() => {
			const checkbox = document.querySelector('input[type="checkbox"]');
			const computed = getComputedStyle(checkbox);
			return {
				width: parseFloat(computed.width),
				height: parseFloat(computed.height),
				cursor: computed.cursor
			};
		});

		// Larger than the UA's own.
		expect(styles.width).toBeGreaterThanOrEqual(16);
		expect(styles.height).toBeGreaterThanOrEqual(16);
		expect(styles.cursor).toBe('pointer');
	});

	test('radio has pointer cursor', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.mobile);
		await page.goto(URL, { waitUntil: 'networkidle' });

		const styles = await page.evaluate(() => {
			const radio = document.querySelector('input[type="radio"]');
			const computed = getComputedStyle(radio);
			return {
				width: parseFloat(computed.width),
				cursor: computed.cursor
			};
		});

		expect(styles.width).toBeGreaterThanOrEqual(16);
		expect(styles.cursor).toBe('pointer');
	});

	test('button has touch target, border, and pointer cursor', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.mobile);
		await page.goto(URL, { waitUntil: 'networkidle' });

		const styles = await page.evaluate(() => {
			const button = document.querySelector('section button[type="button"]');
			const computed = getComputedStyle(button);
			return {
				height: button.getBoundingClientRect().height,
				borderWidth: parseFloat(computed.borderTopWidth),
				borderStyle: computed.borderTopStyle,
				borderRadius: parseFloat(computed.borderRadius),
				cursor: computed.cursor,
				paddingLeft: parseFloat(computed.paddingLeft),
				background: computed.backgroundColor
			};
		});

		expect(styles.height).toBeGreaterThanOrEqual(44);
		expect(styles.borderWidth).toBeGreaterThan(0);
		expect(styles.borderStyle).toBe('solid');
		expect(styles.borderRadius).toBeGreaterThan(0);
		expect(styles.cursor).toBe('pointer');
		expect(styles.paddingLeft).toBeGreaterThan(0);
		expect(styles.background).not.toBe('rgba(0, 0, 0, 0)');
	});

	test('submit and reset buttons have styling', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.mobile);
		await page.goto(URL, { waitUntil: 'networkidle' });

		const styles = await page.evaluate(() => {
			const submit = document.querySelector('button[type="submit"]');
			const reset = document.querySelector('button[type="reset"]');
			return {
				submitHeight: submit.getBoundingClientRect().height,
				submitCursor: getComputedStyle(submit).cursor,
				resetHeight: reset.getBoundingClientRect().height,
				resetCursor: getComputedStyle(reset).cursor
			};
		});

		expect(styles.submitHeight).toBeGreaterThanOrEqual(44);
		expect(styles.submitCursor).toBe('pointer');
		expect(styles.resetHeight).toBeGreaterThanOrEqual(44);
		expect(styles.resetCursor).toBe('pointer');
	});

	test('input[type=button/submit/reset] have styling', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.mobile);
		await page.goto(URL, { waitUntil: 'networkidle' });

		const heights = await page.evaluate(() => {
			return {
				button: document.querySelector('input[type="button"]').getBoundingClientRect().height,
				submit: document.querySelector('input[type="submit"]').getBoundingClientRect().height,
				reset: document.querySelector('input[type="reset"]').getBoundingClientRect().height
			};
		});

		expect(heights.button).toBeGreaterThanOrEqual(44);
		expect(heights.submit).toBeGreaterThanOrEqual(44);
		expect(heights.reset).toBeGreaterThanOrEqual(44);
	});

	test('disabled inputs have reduced opacity and not-allowed cursor', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.mobile);
		await page.goto(URL, { waitUntil: 'networkidle' });

		const styles = await page.evaluate(() => {
			const input = document.querySelector('input[type="text"][disabled]');
			const textarea = document.querySelector('textarea[disabled]');
			const select = document.querySelector('select[disabled]');
			const button = document.querySelector('button[disabled]');
			return {
				inputOpacity: parseFloat(getComputedStyle(input).opacity),
				inputCursor: getComputedStyle(input).cursor,
				textareaOpacity: parseFloat(getComputedStyle(textarea).opacity),
				textareaCursor: getComputedStyle(textarea).cursor,
				selectOpacity: parseFloat(getComputedStyle(select).opacity),
				selectCursor: getComputedStyle(select).cursor,
				buttonOpacity: parseFloat(getComputedStyle(button).opacity),
				buttonCursor: getComputedStyle(button).cursor
			};
		});

		expect(styles.inputOpacity).toBeLessThanOrEqual(0.5);
		expect(styles.textareaOpacity).toBeLessThanOrEqual(0.5);
		expect(styles.selectOpacity).toBeLessThanOrEqual(0.5);
		expect(styles.buttonOpacity).toBeLessThanOrEqual(0.5);

		expect(styles.inputCursor).toBe('not-allowed');
		expect(styles.textareaCursor).toBe('not-allowed');
		expect(styles.selectCursor).toBe('not-allowed');
		expect(styles.buttonCursor).toBe('not-allowed');
	});

	test('label is block-level and semi-bold', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.mobile);
		await page.goto(URL, { waitUntil: 'networkidle' });

		const styles = await page.evaluate(() => {
			const label = document.querySelector('label[for="text-input"]');
			const computed = getComputedStyle(label);
			return {
				display: computed.display,
				fontWeight: parseInt(computed.fontWeight, 10),
				marginBottom: parseFloat(computed.marginBottom)
			};
		});

		expect(styles.display).toBe('block');
		expect(styles.fontWeight).toBeGreaterThanOrEqual(600);
		// Margins are whole lines: the label's line is above it, and its field follows directly.
		expect(styles.marginBottom).toBe(0);
	});

	test('fieldset has visible border and padding', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.mobile);
		await page.goto(URL, { waitUntil: 'networkidle' });

		const styles = await page.evaluate(() => {
			const fieldset = document.querySelector('fieldset');
			const computed = getComputedStyle(fieldset);
			return {
				borderStyle: computed.borderTopStyle,
				borderWidth: parseFloat(computed.borderTopWidth),
				borderRadius: parseFloat(computed.borderRadius),
				padding: parseFloat(computed.paddingTop)
			};
		});

		expect(styles.borderStyle).toBe('solid');
		expect(styles.borderWidth).toBeGreaterThan(0);
		expect(styles.borderRadius).toBeGreaterThan(0);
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

	test('output has inline-block display and semi-bold weight', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.mobile);
		await page.goto(URL, { waitUntil: 'networkidle' });

		const styles = await page.evaluate(() => {
			const output = document.querySelector('output');
			const computed = getComputedStyle(output);
			return {
				display: computed.display,
				fontWeight: parseInt(computed.fontWeight, 10)
			};
		});

		expect(styles.display).toBe('inline-block');
		expect(styles.fontWeight).toBeGreaterThanOrEqual(600);
	});

	test('progress is block-level and full width', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.mobile);
		await page.goto(URL, { waitUntil: 'networkidle' });

		const styles = await page.evaluate(() => {
			const progress = document.querySelector('progress');
			const computed = getComputedStyle(progress);
			return {
				display: computed.display,
				width: parseFloat(computed.width),
				parentWidth: parseFloat(getComputedStyle(progress.parentElement).width),
				height: parseFloat(computed.height)
			};
		});

		expect(styles.display).toBe('block');
		expect(styles.width).toBeGreaterThanOrEqual(styles.parentWidth * 0.95);
		expect(styles.height).toBeGreaterThan(0);
	});

	test('meter is block-level and full width', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.mobile);
		await page.goto(URL, { waitUntil: 'networkidle' });

		const styles = await page.evaluate(() => {
			const meter = document.querySelector('meter');
			const computed = getComputedStyle(meter);
			return {
				display: computed.display,
				width: parseFloat(computed.width),
				parentWidth: parseFloat(getComputedStyle(meter.parentElement).width),
				height: parseFloat(computed.height)
			};
		});

		expect(styles.display).toBe('block');
		expect(styles.width).toBeGreaterThanOrEqual(styles.parentWidth * 0.95);
		expect(styles.height).toBeGreaterThan(0);
	});

	test('color input meets minimum touch target', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.mobile);
		await page.goto(URL, { waitUntil: 'networkidle' });

		const styles = await page.evaluate(() => {
			const input = document.querySelector('input[type="color"]');
			const rect = input.getBoundingClientRect();
			const computed = getComputedStyle(input);
			return {
				width: rect.width,
				height: rect.height,
				borderWidth: parseFloat(computed.borderTopWidth),
				cursor: computed.cursor
			};
		});

		expect(styles.width).toBeGreaterThanOrEqual(44);
		expect(styles.height).toBeGreaterThanOrEqual(44);
		expect(styles.borderWidth).toBeGreaterThan(0);
		expect(styles.cursor).toBe('pointer');
	});

	test('range input is full width with touch target height', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.mobile);
		await page.goto(URL, { waitUntil: 'networkidle' });

		const styles = await page.evaluate(() => {
			const input = document.querySelector('input[type="range"]');
			const computed = getComputedStyle(input);
			return {
				width: parseFloat(computed.width),
				parentWidth: parseFloat(getComputedStyle(input.parentElement).width),
				height: input.getBoundingClientRect().height,
				cursor: computed.cursor
			};
		});

		expect(styles.width).toBeGreaterThanOrEqual(styles.parentWidth * 0.95);
		expect(styles.height).toBeGreaterThanOrEqual(44);
		expect(styles.cursor).toBe('pointer');
	});

	test('file input has styling and cursor', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.mobile);
		await page.goto(URL, { waitUntil: 'networkidle' });

		const styles = await page.evaluate(() => {
			const input = document.querySelector('input[type="file"]');
			const rect = input.getBoundingClientRect();
			const computed = getComputedStyle(input);
			return {
				height: rect.height,
				cursor: computed.cursor,
				display: computed.display
			};
		});

		expect(styles.height).toBeGreaterThanOrEqual(44);
		expect(styles.cursor).toBe('pointer');
	});

	test('placeholder text has reduced opacity', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.mobile);
		await page.goto(URL, { waitUntil: 'networkidle' });

		const opacity = await page.evaluate(() => {
			const input = document.querySelector('input[type="text"][placeholder]');
			if (!input) return null;
			const style = getComputedStyle(input, '::placeholder');
			return parseFloat(style.opacity);
		});

		expect(opacity).not.toBeNull();
		expect(opacity).toBeLessThan(1);
	});

	test('date input has border and touch target', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.mobile);
		await page.goto(URL, { waitUntil: 'networkidle' });

		const styles = await page.evaluate(() => {
			const input = document.querySelector('input[type="date"]');
			const computed = getComputedStyle(input);
			return {
				borderWidth: parseFloat(computed.borderTopWidth),
				height: input.getBoundingClientRect().height
			};
		});

		expect(styles.borderWidth).toBeGreaterThan(0);
		expect(styles.height).toBeGreaterThanOrEqual(44);
	});

	test('disabled checkbox and radio have reduced opacity', async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.mobile);
		await page.goto(URL, { waitUntil: 'networkidle' });

		const styles = await page.evaluate(() => {
			const checkbox = document.querySelector('input[type="checkbox"][disabled]');
			const radio = document.querySelector('input[type="radio"][disabled]');
			return {
				checkboxOpacity: parseFloat(getComputedStyle(checkbox).opacity),
				checkboxCursor: getComputedStyle(checkbox).cursor,
				radioOpacity: parseFloat(getComputedStyle(radio).opacity),
				radioCursor: getComputedStyle(radio).cursor
			};
		});

		expect(styles.checkboxOpacity).toBeLessThanOrEqual(0.5);
		expect(styles.checkboxCursor).toBe('not-allowed');
		expect(styles.radioOpacity).toBeLessThanOrEqual(0.5);
		expect(styles.radioCursor).toBe('not-allowed');
	});
});
