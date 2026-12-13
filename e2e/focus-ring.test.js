/**
 * Keyboard focus draws the ergo-ring box-shadow (an offset layer and a ring
 * layer) on each form control, and the range input an outline instead. The
 * other focusables and forced colours are asserted in contracts.test.js.
 */

import { expect, test } from '@playwright/test';
import { VIEWPORTS, waitForStyleSettle } from './fixtures.js';

const URL = '/docs/defaults/forms';

/**
 * Focus an element by keyboard and return its computed box-shadow. Programmatic
 * focus() does not match :focus-visible, so it focuses, tabs away and back.
 */
async function getKeyboardFocusBoxShadow(page, selector) {
	await page.evaluate((sel) => {
		const el = document.querySelector(sel);
		if (el) el.focus();
	}, selector);

	await page.keyboard.press('Tab');
	await page.keyboard.press('Shift+Tab');

	return page.evaluate((sel) => {
		const el = document.querySelector(sel);
		if (!el || document.activeElement !== el) return null;
		return getComputedStyle(el).boxShadow;
	}, selector);
}

test.describe('Focus Ring', () => {
	test.beforeEach(async ({ page }) => {
		await page.setViewportSize(VIEWPORTS.mobile);
		await page.goto(URL, { waitUntil: 'networkidle' });
		await waitForStyleSettle(page);
	});

	test('text input shows focus ring on keyboard focus', async ({ page }) => {
		const boxShadow = await getKeyboardFocusBoxShadow(page, '#text-input');
		expect(boxShadow).not.toBeNull();
		expect(boxShadow).not.toBe('none');
		expect(boxShadow).toContain('rgb');
	});

	test('textarea shows focus ring on keyboard focus', async ({ page }) => {
		const boxShadow = await getKeyboardFocusBoxShadow(page, '#textarea-default');
		expect(boxShadow).not.toBeNull();
		expect(boxShadow).not.toBe('none');
	});

	test('select shows focus ring on keyboard focus', async ({ page }) => {
		const boxShadow = await getKeyboardFocusBoxShadow(page, '#select-single');
		expect(boxShadow).not.toBeNull();
		expect(boxShadow).not.toBe('none');
	});

	test('button shows focus ring on keyboard focus', async ({ page }) => {
		const boxShadow = await getKeyboardFocusBoxShadow(page, 'section button[type="button"]');
		expect(boxShadow).not.toBeNull();
		expect(boxShadow).not.toBe('none');
	});

	test('checkbox shows focus ring on keyboard focus', async ({ page }) => {
		const boxShadow = await getKeyboardFocusBoxShadow(
			page,
			'input[type="checkbox"][name="principles"]'
		);
		expect(boxShadow).not.toBeNull();
		expect(boxShadow).not.toBe('none');
	});

	test('radio shows focus ring on keyboard focus', async ({ page }) => {
		// The checked one: Tab enters a radio group at its checked radio.
		const boxShadow = await getKeyboardFocusBoxShadow(
			page,
			'input[type="radio"][name="priority"][checked]'
		);
		expect(boxShadow).not.toBeNull();
		expect(boxShadow).not.toBe('none');
	});

	test('color input shows focus ring on keyboard focus', async ({ page }) => {
		const boxShadow = await getKeyboardFocusBoxShadow(page, '#color-input');
		expect(boxShadow).not.toBeNull();
		expect(boxShadow).not.toBe('none');
	});

	test('file input shows focus ring on keyboard focus', async ({ page }) => {
		const boxShadow = await getKeyboardFocusBoxShadow(page, '#file-input');
		expect(boxShadow).not.toBeNull();
		expect(boxShadow).not.toBe('none');
	});

	test('range input has outline focus indicator (not box-shadow)', async ({ page }) => {
		await page.evaluate(() => {
			const el = document.querySelector('#range-input');
			if (el) el.focus();
		});
		await page.keyboard.press('Tab');
		await page.keyboard.press('Shift+Tab');

		const styles = await page.evaluate(() => {
			const el = document.querySelector('#range-input');
			if (!el || document.activeElement !== el) return null;
			const computed = getComputedStyle(el);
			return {
				boxShadow: computed.boxShadow,
				outlineStyle: computed.outlineStyle,
				outlineWidth: parseFloat(computed.outlineWidth)
			};
		});

		expect(styles).not.toBeNull();
		expect(styles.boxShadow).toBe('none');
		expect(styles.outlineStyle).toBe('solid');
		expect(styles.outlineWidth).toBeGreaterThan(0);
	});

	test('focus ring has two layers (offset + ring)', async ({ page }) => {
		const boxShadow = await getKeyboardFocusBoxShadow(page, '#text-input');
		expect(boxShadow).not.toBeNull();
		expect(boxShadow).not.toBe('none');
		// Each layer is "<color> 0px 0px 0px <spread>": count the offsets, so the
		// colour's serialization does not matter.
		const layers = boxShadow.match(/0px 0px 0px/g) || [];
		expect(layers.length).toBe(2);
	});

	test('focus ring disappears on blur', async ({ page }) => {
		await getKeyboardFocusBoxShadow(page, '#text-input');

		await page.click('h1');
		await waitForStyleSettle(page);

		const boxShadow = await page.evaluate(() => {
			const input = document.querySelector('#text-input');
			return getComputedStyle(input).boxShadow;
		});

		expect(boxShadow).toBe('none');
	});
});
