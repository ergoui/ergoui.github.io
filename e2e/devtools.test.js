/**
 * The dials are a devtool (src/devtools/dials): the root layout imports them in
 * the dev server only, so the built site holds none of dialkit. Read from the
 * build the web server has just made.
 */

import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';

/** Every file under a folder. */
function files(/** @type {string} */ dir) {
	return readdirSync(dir, { recursive: true, withFileTypes: true })
		.filter((entry) => entry.isFile())
		.map((entry) => join(entry.parentPath, entry.name));
}

test('the built site holds no dialkit', () => {
	const built = files('build');
	expect(built.length, 'the build has files').toBeGreaterThan(0);
	expect(built.filter((file) => readFileSync(file, 'latin1').includes('dialkit'))).toEqual([]);
});
