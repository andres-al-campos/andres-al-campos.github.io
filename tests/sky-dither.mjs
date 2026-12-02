// Lint: the page draws its sky dithered. Without it nothing looks wrong in Chrome or Safari, so a session
// tidying up would remove it; this says why it stays.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const html = fs.readFileSync(root + 'index.html', 'utf8');
if (!/function ditherSky\(/.test(html) || !/\bditherSky\(h\.skyStops\(\)/.test(html)) {
  console.error("✗ sky-dither: index.html no longer draws the sky with ditherSky() over its CSS gradient." +
    '\n  Firefox and Floorp round a CSS gradient to 8-bit steps without dither, so the sky shows stripes 1-8 px tall;' +
    '\n  Chrome and Safari dither gradients themselves, which is why the sky looks the same there without it.' +
    '\n  Noise laid over the gradient only masks the steps: they are rounded before it lands, and still show at high contrast.' +
    '\n  Put ditherSky() back (git log -S ditherSky index.html).');
  process.exit(1);
}
console.log('✓ sky-dither: the page draws its sky dithered, so Firefox shows it without stripes.');
