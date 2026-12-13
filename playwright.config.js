import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
	webServer: { command: 'bun run build && bun run preview', port: 4173 },
	testDir: 'e2e',

	// On request only: the experimental parts' tests (ERGO_EXPERIMENTAL=1), and
	// the snapshots (ERGO_SNAPSHOTS=1), whose baselines are local, not committed.
	testIgnore: [
		...(process.env.ERGO_EXPERIMENTAL ? [] : ['experimental/**']),
		...(process.env.ERGO_SNAPSHOTS ? [] : ['snapshots.test.js'])
	],
	snapshotPathTemplate: 'e2e/snapshots/{platform}/{arg}{ext}',

	// Fail the run rather than quietly testing a subset, if a .only is committed.
	forbidOnly: !!process.env.CI,

	// One retry absorbs a flaky frame; a test failing half the time still shows as flaky.
	retries: 1,

	// CI uploads the HTML report as the playwright-report artifact, so it is produced.
	reporter: [['list'], ['html', { open: 'never' }]],

	expect: {
		toHaveScreenshot: {
			/*
			 * Tight enough that the select's arrow vanishing moves the count, loose
			 * enough for antialiasing. A ratio cannot tell a one-pixel shift from a
			 * vanished control, so small affordances are asserted in
			 * contracts.test.js; this is the backstop. See CLAUDE.md, Snapshot Tolerance.
			 */
			maxDiffPixelRatio: 0.0005
		}
	},

	use: {
		screenshot: 'only-on-failure'
	},

	projects: [
		{
			name: 'chromium',
			use: { ...devices['Desktop Chrome'] }
		},

		/*
		 * WebKit runs the assertion suites only, where the engine decides the
		 * answer: every contract in a second engine, the orientation variants and
		 * detection, the data-ergo-defaults boundary's selector matching, and
		 * text-box trimming (WebKit lays out in 1/64px units). No screenshots:
		 * cross-engine pixel diffs are noise, so no WebKit baselines exist.
		 * Playwright cannot emulate orientation in any engine, so the Safari
		 * orientation workaround is still unverified on real Safari.
		 */
		{
			name: 'webkit',
			use: { ...devices['Desktop Safari'] },
			testMatch: /(contracts|orientation-extended|entry-points|text-on-grid)\.test\.js/
		}
	]
});
