/**
 * axe over the experimental dialog component, open: a closed <dialog> is
 * display: none and axe skips it. Outside the default run: ERGO_EXPERIMENTAL=1
 * runs it. The rest of the experimental pages are audited by
 * accessibility.test.js when ERGO_EXPERIMENTAL is set.
 */

import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { VIEWPORTS, waitForStyleSettle } from '../fixtures.js';

/* As accessibility.test.js: the rhythm lines are drawn on body::before. */
function withoutRhythmLines(page) {
	return page.addStyleTag({ content: 'body::before { display: none !important; }' });
}

test.describe('Accessibility Audits: the dialog component', () => {
	/*
	 * A closed <dialog> is display: none and axe skips it, so the dialog is
	 * audited open. No axe configuration catches a missing name: on a native
	 * dialog opened with showModal(), `aria-dialog-name` is inapplicable, since
	 * its selector needs an explicit role attribute. contracts.test.js guards the name.
	 */
	for (const scheme of ['light', 'dark']) {
		test(`dialog passes axe audit while open (${scheme})`, async ({ page }) => {
			await page.emulateMedia({ colorScheme: scheme });
			await page.setViewportSize(VIEWPORTS.desktop);
			await page.goto('/docs/experimental/components/dialog', { waitUntil: 'networkidle' });
			await withoutRhythmLines(page);
			await waitForStyleSettle(page);

			await page.getByRole('button', { name: 'Open structured dialog' }).click();
			const dialog = page.locator('#dialog-structured');
			await expect(dialog).toBeVisible();

			// Precondition: otherwise a click that failed silently audits a page with no dialog.
			expect(await dialog.evaluate((el) => el.matches(':modal'))).toBe(true);

			const results = await new AxeBuilder({ page })
				.withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
				.analyze();

			expect(
				results.violations,
				`${results.violations.length} accessibility violation(s) found with the dialog open:\n` +
					results.violations
						.map(
							(v) =>
								`  [${v.impact}] ${v.id}: ${v.description}\n` +
								v.nodes.map((n) => `    ${n.html}`).join('\n')
						)
						.join('\n')
			).toEqual([]);
		});
	}
});
