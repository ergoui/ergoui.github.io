/**
 * Where the ergo-app-shell--navbar demo's bar sits: the
 * bottom in portrait, the right in landscape-primary, the left in
 * landscape-secondary, the top from laptop up. Playwright cannot emulate
 * orientation, so the tests set data-orientation-extended by hand.
 */

import { expect, test } from '@playwright/test';
import { VIEWPORTS, clearOrientation, setOrientation, waitForStyleSettle } from '../fixtures.js';

const TEST_URL = '/docs/experimental/layouts/app-shell--navbar';

test.describe('App Shell Navbar', () => {
	test('portrait: navbar at bottom', async ({ page }) => {
		const { mobile } = VIEWPORTS;
		await page.setViewportSize({ width: mobile.width, height: mobile.height });
		await page.goto(TEST_URL);
		await clearOrientation(page);

		const shell = page.locator('.ergo-app-shell--navbar');
		const navbar = page.locator('.ergo-app-shell--navbar-nav');
		const main = page.locator('.ergo-app-shell--navbar-main');

		const shellBox = await shell.boundingBox();
		const navbarBox = await navbar.boundingBox();
		const mainBox = await main.boundingBox();

		const navbarBottom = navbarBox.y + navbarBox.height;
		const shellBottom = shellBox.y + shellBox.height;
		expect(Math.abs(navbarBottom - shellBottom)).toBeLessThan(2);

		expect(mainBox.y + mainBox.height).toBeLessThanOrEqual(navbarBox.y + 2);

		expect(Math.abs(navbarBox.width - shellBox.width)).toBeLessThan(2);
	});

	test('landscape-primary: navbar on RIGHT (right-handed)', async ({ page }) => {
		const vp = VIEWPORTS['mobile-landscape'];
		await page.setViewportSize({ width: vp.width, height: vp.height });
		await page.goto(TEST_URL);
		await setOrientation(page, 'landscape-primary');

		const shell = page.locator('.ergo-app-shell--navbar');
		const navbar = page.locator('.ergo-app-shell--navbar-nav');
		const main = page.locator('.ergo-app-shell--navbar-main');

		const shellBox = await shell.boundingBox();
		const navbarBox = await navbar.boundingBox();
		const mainBox = await main.boundingBox();

		const navbarRight = navbarBox.x + navbarBox.width;
		const shellRight = shellBox.x + shellBox.width;
		expect(Math.abs(navbarRight - shellRight)).toBeLessThan(2);

		expect(mainBox.x + mainBox.width).toBeLessThanOrEqual(navbarBox.x + 2);

		expect(Math.abs(navbarBox.height - shellBox.height)).toBeLessThan(2);
	});

	test('landscape-secondary: navbar on LEFT (left-handed)', async ({ page }) => {
		const vp = VIEWPORTS['mobile-landscape'];
		await page.setViewportSize({ width: vp.width, height: vp.height });
		await page.goto(TEST_URL);
		await setOrientation(page, 'landscape-secondary');

		const shell = page.locator('.ergo-app-shell--navbar');
		const navbar = page.locator('.ergo-app-shell--navbar-nav');
		const main = page.locator('.ergo-app-shell--navbar-main');

		const shellBox = await shell.boundingBox();
		const navbarBox = await navbar.boundingBox();
		const mainBox = await main.boundingBox();

		expect(Math.abs(navbarBox.x - shellBox.x)).toBeLessThan(2);

		expect(mainBox.x).toBeGreaterThanOrEqual(navbarBox.x + navbarBox.width - 2);

		expect(Math.abs(navbarBox.height - shellBox.height)).toBeLessThan(2);
	});

	test('laptop: navbar at top (overrides orientation)', async ({ page }) => {
		const { laptop } = VIEWPORTS;
		await page.setViewportSize({ width: laptop.width, height: laptop.height });
		await page.goto(TEST_URL);
		// Set, and the laptop tier ignores it.
		await setOrientation(page, 'landscape-primary');

		const shell = page.locator('.ergo-app-shell--navbar');
		const navbar = page.locator('.ergo-app-shell--navbar-nav');
		const main = page.locator('.ergo-app-shell--navbar-main');

		const shellBox = await shell.boundingBox();
		const navbarBox = await navbar.boundingBox();
		const mainBox = await main.boundingBox();

		expect(Math.abs(navbarBox.y - shellBox.y)).toBeLessThan(2);

		expect(mainBox.y).toBeGreaterThanOrEqual(navbarBox.y + navbarBox.height - 2);

		expect(Math.abs(navbarBox.width - shellBox.width)).toBeLessThan(2);

		// Two body lines tall, so the content starts on a line.
		const line = await page.evaluate(() => {
			const probe = document.createElement('div');
			probe.style.height = 'var(--ergo-space-12)';
			document.body.append(probe);
			const height = probe.getBoundingClientRect().height;
			probe.remove();
			return height;
		});
		expect(navbarBox.height).toBeCloseTo(2 * line, 2);
	});

	test('content area scrolls independently', async ({ page }) => {
		const { mobile } = VIEWPORTS;
		await page.setViewportSize({ width: mobile.width, height: mobile.height });
		await page.goto(TEST_URL);
		await clearOrientation(page);

		const main = page.locator('.ergo-app-shell--navbar-main');
		const navbar = page.locator('.ergo-app-shell--navbar-nav');

		const navbarBoxBefore = await navbar.boundingBox();

		await main.evaluate((el) => {
			el.scrollTop = 500;
		});
		await waitForStyleSettle(page);

		const navbarBoxAfter = await navbar.boundingBox();
		expect(navbarBoxAfter.y).toBe(navbarBoxBefore.y);
		expect(navbarBoxAfter.x).toBe(navbarBoxBefore.x);
	});

	test('shell fills viewport height', async ({ page }) => {
		const { mobile } = VIEWPORTS;
		await page.setViewportSize({ width: mobile.width, height: mobile.height });
		await page.goto(TEST_URL);
		await clearOrientation(page);

		const shell = page.locator('.ergo-app-shell--navbar');
		const shellBox = await shell.boundingBox();

		expect(shellBox.height).toBeGreaterThanOrEqual(mobile.height - 2);
	});
});
