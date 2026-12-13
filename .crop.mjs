import { PNG } from 'pngjs';
import { readFileSync, writeFileSync } from 'node:fs';
const [, , src, dst, y0, h] = process.argv;
const img = PNG.sync.read(readFileSync(src));
const top = +y0,
	height = Math.min(+h, img.height - top);
const out = new PNG({ width: img.width, height });
PNG.bitblt(img, out, 0, top, img.width, height, 0, 0);
writeFileSync(dst, PNG.sync.write(out));
console.log(img.width, img.height);
