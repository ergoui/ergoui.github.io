/**
 * trapFocus and announce in a real browser: jsdom moves no focus on Tab, computes no visibility
 * and has no modal dialogs, so the unit tests beside the scripts cannot see these. The controls
 * are inputs, because WebKit's Tab skips buttons by default.
 */

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import { ROOT } from './compile.js';

const ORIGIN = 'http://utilities.test';

test.beforeEach(async ({ page }) => {
	await page.route(`${ORIGIN}/**`, (route) => {
		const { pathname } = new URL(route.request().url());
		if (!pathname.endsWith('.js')) {
			return route.fulfill({ contentType: 'text/html', body: '<!doctype html><body>' });
		}
		const body = readFileSync(join(ROOT, 'src/lib/utils', pathname), 'utf8');
		return route.fulfill({ contentType: 'text/javascript', body });
	});
	await page.goto(ORIGIN);
	await page.evaluate(async () => {
		Object.assign(window, await import('/focus.js'), await import('/accessibility.js'));
	});
});

const focused = (page) => page.evaluate(() => document.activeElement.id);

/** Trap focus in #trap, press `key` `times` times, and return the id focused after each. */
async function walk(page, inside, { key = 'Tab', times = 3, start = null } = {}) {
	await page.evaluate(
		([inside, start]) => {
			document.body.innerHTML = `<input id="before"><div id="trap">${inside}</div><input id="after">`;
			document.getElementById('before').focus();
			window.release = window.trapFocus(document.getElementById('trap'));
			if (start) document.getElementById(start).focus();
		},
		[inside, start]
	);
	const path = [await focused(page)];
	for (let i = 0; i < times; i++) {
		await page.keyboard.press(key);
		path.push(await focused(page));
	}
	return path.join(' ');
}

test.describe('trapFocus', () => {
	const LAST = {
		'in a display: none parent': '<div style="display: none"><input id="x"></div>',
		'in a visibility: hidden parent': '<div style="visibility: hidden"><input id="x"></div>',
		'in a disabled fieldset': '<fieldset disabled><input id="x"></fieldset>',
		'in a closed details': '<details><summary tabindex="-1">S</summary><input id="x"></details>'
	};
	for (const [where, markup] of Object.entries(LAST)) {
		test(`wraps past a control ${where}`, async ({ page }) => {
			const inside = `<input id="a"><input id="b">${markup}`;
			expect(await walk(page, inside)).toBe('a b a b');
			expect(await walk(page, inside, { key: 'Shift+Tab' })).toBe('a b a b');
		});
	}

	for (const attribute of ['aria-disabled', 'aria-hidden']) {
		test(`reaches an ${attribute} control at either end, as Tab does`, async ({ page }) => {
			const control = (id) => `<input id="${id}" ${attribute}="true">`;
			expect(await walk(page, `<input id="a"><input id="b">${control('c')}`)).toBe('a b c a');
			const first = `${control('c')}<input id="a"><input id="b">`;
			expect(await walk(page, first, { key: 'Shift+Tab' })).toBe('c b a c');
		});
	}

	test('wraps where Tab skips a button at the end, as in Safari', async ({ page, browserName }) => {
		const path = await walk(page, '<input id="a"><input id="b"><button id="c">C</button>');
		expect(path).toBe(browserName === 'webkit' ? 'a b a b' : 'a b c a');
	});

	test('takes a radio group as one stop', async ({ page, browserName }) => {
		test.skip(browserName === 'webkit', "WebKit's Tab skips radios by default.");
		const radio = (id, checked = '') => `<input type="radio" name="r" id="${id}" ${checked}>`;
		const last = `<input id="a">${radio('r1', 'checked')}${radio('r2')}`;
		expect(await walk(page, last)).toBe('a r1 a r1');
		const first = `${radio('r1')}${radio('r2', 'checked')}<input id="b">`;
		expect(await walk(page, first, { key: 'Shift+Tab' })).toBe('r2 b r2 b');
		const unchecked = `<input id="a">${radio('r1')}${radio('r2')}`;
		expect(await walk(page, unchecked, { times: 2 })).toBe('a r1 a');
	});

	test('reaches an editable last element, whichever way it is written', async ({ page }) => {
		for (const value of ['', 'true', 'plaintext-only']) {
			const inside = `<input id="a"><div id="edit" contenteditable="${value}">Text</div>`;
			expect(await walk(page, inside), `contenteditable="${value}"`).toBe('a edit a edit');
		}
	});

	test('wraps backwards from a focused heading above every control', async ({ page }) => {
		const inside = '<h2 id="h" tabindex="-1">H</h2><input id="a"><input id="b">';
		expect(await walk(page, inside, { key: 'Shift+Tab', start: 'h', times: 1 })).toBe('h b');
	});

	test('holds focus on a container with nothing focusable, and leaves no mark', async ({
		page
	}) => {
		expect(await walk(page, 'Loading', { times: 2 })).toBe('trap trap trap');
		await page.evaluate(() => window.release());
		expect(await focused(page)).toBe('before');
		expect(await page.locator('#trap').getAttribute('tabindex')).toBeNull();
	});

	test('a second trap suspends the first, and releasing it gives the first back', async ({
		page
	}) => {
		const errors = [];
		page.on('pageerror', (error) => errors.push(error.message));
		await page.evaluate(() => {
			document.body.innerHTML =
				'<input id="opener"><div id="one"><input id="a"></div><div id="two"><input id="b"></div>';
			const $ = (id) => document.getElementById(id);
			$('opener').focus();
			window.one = window.trapFocus($('one'));
			window.two = window.trapFocus($('two'));
			$('a').focus();
		});
		expect(await focused(page), 'the newest trap pulls focus back').toBe('b');
		await page.evaluate(() => window.two());
		expect(await focused(page)).toBe('a');
		await page.evaluate(() => document.getElementById('b').focus());
		expect(await focused(page), 'the first trap holds again').toBe('a');
		await page.evaluate(() => window.one());
		expect(await focused(page)).toBe('opener');
		expect(errors).toEqual([]);
	});

	test('releasing the older of two traps, or one twice, moves no focus', async ({ page }) => {
		await page.evaluate(() => {
			document.body.innerHTML =
				'<input id="opener"><div id="one"><input id="a"></div><div id="two"><input id="b"></div>';
			const $ = (id) => document.getElementById(id);
			$('opener').focus();
			window.one = window.trapFocus($('one'));
			window.two = window.trapFocus($('two'));
			window.one();
		});
		expect(await focused(page)).toBe('b');
		await page.evaluate(() => {
			window.two();
			document.getElementById('opener').focus();
			window.two();
		});
		expect(await focused(page)).toBe('opener');
	});
});

test.describe('announce', () => {
	/** Which element holds the filled live region: 'body' or a dialog's id. */
	const spokenFrom = (page) =>
		page.evaluate(async () => {
			await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
			const filled = [...document.querySelectorAll('[aria-live]')].filter((el) => el.textContent);
			return filled.map((el) => el.parentElement.id || el.parentElement.localName);
		});
	const DIALOGS =
		'<dialog id="lower"><button>One</button></dialog><dialog id="upper"><button>Two</button></dialog>';

	test('speaks from the modal dialog on top, else from the page', async ({ page }) => {
		const from = async (open) => {
			await page.evaluate(
				([dialogs, open]) => {
					document.body.innerHTML = dialogs;
					for (const [id, method] of open) document.getElementById(id)[method]();
					window.announce('Saved');
				},
				[DIALOGS, open]
			);
			return spokenFrom(page);
		};
		expect(await from([])).toEqual(['body']);
		expect(await from([['lower', 'show']]), 'not modal: the page is not inert').toEqual(['body']);
		expect(await from([['lower', 'showModal']])).toEqual(['lower']);
		// Opened in reverse of their order in the document.
		expect(
			await from([
				['upper', 'showModal'],
				['lower', 'showModal']
			])
		).toEqual(['lower']);
	});

	test('speaks from the page when the dialog closes at once', async ({ page }) => {
		await page.evaluate((dialogs) => {
			document.body.innerHTML = dialogs;
			document.getElementById('lower').showModal();
			window.announce('Saved');
			document.getElementById('lower').close();
		}, DIALOGS);
		expect(await spokenFrom(page)).toEqual(['body']);
	});

	test('is in the accessibility tree over a modal dialog', async ({ page, browserName }) => {
		test.skip(browserName !== 'chromium', 'The accessibility tree is read over CDP.');
		await page.evaluate((dialogs) => {
			document.body.innerHTML = dialogs;
			document.getElementById('lower').showModal();
			window.announce('Saved');
		}, DIALOGS);
		await spokenFrom(page);
		const client = await page.context().newCDPSession(page);
		const { nodes } = await client.send('Accessibility.getFullAXTree');
		const said = nodes.filter((node) => !node.ignored && node.name?.value === 'Saved');
		expect(said.length).toBeGreaterThan(0);
	});
});
