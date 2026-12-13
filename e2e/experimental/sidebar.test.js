/**
 * The ergo-lt-sidebar demo's collapse, end variant, width and gap.
 */

import { expect, test } from '@playwright/test';
import { VIEWPORTS } from '../fixtures.js';

test.describe('Sidebar Layout', () => {
	test('sidebar and content are side by side at desktop', async ({ page }) => {
		const { desktop } = VIEWPORTS;
		await page.setViewportSize({ width: desktop.width, height: desktop.height });
		await page.goto('/docs/experimental/layouts/sidebar');

		const sidebar = page.locator('[data-testid="sidebar-default"] > :first-child');
		const content = page.locator('[data-testid="sidebar-default"] > :last-child');

		const sidebarBox = await sidebar.boundingBox();
		const contentBox = await content.boundingBox();

		expect(contentBox.x).toBeGreaterThan(sidebarBox.x + sidebarBox.width);

		expect(Math.abs(sidebarBox.y - contentBox.y)).toBeLessThan(5);
	});

	test('collapses to vertical on narrow viewport', async ({ page }) => {
		const { mobile } = VIEWPORTS;
		await page.setViewportSize({ width: mobile.width, height: mobile.height });
		await page.goto('/docs/experimental/layouts/sidebar');

		const sidebar = page.locator('[data-testid="sidebar-default"] > :first-child');
		const content = page.locator('[data-testid="sidebar-default"] > :last-child');

		const sidebarBox = await sidebar.boundingBox();
		const contentBox = await content.boundingBox();

		expect(contentBox.y).toBeGreaterThan(sidebarBox.y + sidebarBox.height);
	});

	test('sidebar-end places sidebar on the right', async ({ page }) => {
		const { desktop } = VIEWPORTS;
		await page.setViewportSize({ width: desktop.width, height: desktop.height });
		await page.goto('/docs/experimental/layouts/sidebar');

		const content = page.locator('[data-testid="sidebar-end"] > :first-child');
		const sidebar = page.locator('[data-testid="sidebar-end"] > :last-child');

		const contentBox = await content.boundingBox();
		const sidebarBox = await sidebar.boundingBox();

		expect(sidebarBox.x).toBeGreaterThan(contentBox.x + contentBox.width);
	});

	test('custom width produces wider sidebar', async ({ page }) => {
		const { desktop } = VIEWPORTS;
		await page.setViewportSize({ width: desktop.width, height: desktop.height });
		await page.goto('/docs/experimental/layouts/sidebar');

		const defaultSidebar = page.locator('[data-testid="sidebar-default"] > :first-child');
		const customSidebar = page.locator('[data-testid="sidebar-custom-width"] > :first-child');

		const defaultBox = await defaultSidebar.boundingBox();
		const customBox = await customSidebar.boundingBox();

		expect(customBox.width).toBeGreaterThan(defaultBox.width);
	});

	test('custom gap increases spacing', async ({ page }) => {
		const { desktop } = VIEWPORTS;
		await page.setViewportSize({ width: desktop.width, height: desktop.height });
		await page.goto('/docs/experimental/layouts/sidebar');

		const defaultSidebar = page.locator('[data-testid="sidebar-default"] > :first-child');
		const defaultContent = page.locator('[data-testid="sidebar-default"] > :last-child');

		const customSidebar = page.locator('[data-testid="sidebar-custom-gap"] > :first-child');
		const customContent = page.locator('[data-testid="sidebar-custom-gap"] > :last-child');

		const defaultGap =
			(await defaultContent.boundingBox()).x -
			((await defaultSidebar.boundingBox()).x + (await defaultSidebar.boundingBox()).width);

		const customGap =
			(await customContent.boundingBox()).x -
			((await customSidebar.boundingBox()).x + (await customSidebar.boundingBox()).width);

		expect(customGap).toBeGreaterThan(defaultGap);
	});
});
