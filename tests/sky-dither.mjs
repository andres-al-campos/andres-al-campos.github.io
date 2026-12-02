// Lint: the page still calls ditherSky(); it reads the source, so it can't see the sky. Without it nothing looks wrong in Chrome or Safari, so a session
// tidying up would remove it; this says why it stays.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const html = fs.readFileSync(root + 'index.html', 'utf8');
if (!/function ditherSky\(/.test(html) || !/\bditherSky\(h\.skyStops\(\)/.test(html)) {
  console.error('✗ sky-dither: index.html no longer calls ditherSky() on the sky.' +
    '\n  Headless Floorp (Firefox\'s engine) drew the plain CSS gradient in flat stripes; Chrome and Safari dither it' +
    '\n  themselves, so the sky looks the same there without ditherSky(). Firefox itself was not tried.' +
    '\n  Put ditherSky() back (git log -S ditherSky index.html). How smooth the strip is gets measured by tests/drives/hero.mjs.');
  process.exit(1);
}
console.log('✓ sky-dither: index.html still draws its sky with ditherSky(). The hero drive measures how smooth it is.');
