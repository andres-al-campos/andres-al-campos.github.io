// Drive: the hero draws, at a laptop size and a phone size, with no exception on the page or in the hero.
// A screenshot alone can't tell: when the hero's shader fails to compile, hero.html shows its baked still
// instead, which looks right. So this waits for window.heroDrawnAt, set at the hero's first drawn frame.
// Screenshots go to build/drives/ to look at by eye.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../..', import.meta.url));
const outDir = path.join(root, 'build/drives');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const SIZES = [{ w: 1440, h: 900, mobile: false }, { w: 390, h: 844, mobile: true }];
const fail = async (msg) => { console.error('✗ hero drive: ' + msg); await cleanup(); process.exit(1); };

if (!fs.existsSync(CHROME)) {
  console.error(`✗ hero drive: no Chrome at ${CHROME}. Install Google Chrome, or set CHROME to a Chrome or Chromium binary.`);
  process.exit(1);
}

// The site, served from the repo: opened as a file, the page and its hero frame get different origins.
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.jpg': 'image/jpeg',
  '.png': 'image/png', '.mp4': 'video/mp4', '.svg': 'image/svg+xml', '.json': 'application/json' };
const server = http.createServer((req, res) => {
  const p = path.join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!p.startsWith(root) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
  fs.createReadStream(p).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const site = `http://127.0.0.1:${server.address().port}/index.html`;

const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'hero-drive-'));
const gpu = process.platform === 'darwin' ? ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] : [];
const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--hide-scrollbars', ...gpu, 'about:blank'], { stdio: 'ignore' });
// Chrome keeps writing its profile for a moment after it's told to quit, so the folder is removed once it has exited.
const exited = new Promise((r) => chrome.once('exit', r));
async function cleanup() {
  try { chrome.kill(); } catch {}
  server.close();
  await Promise.race([exited, new Promise((r) => setTimeout(r, 3000))]);
  fs.rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
}

let port;
for (let i = 0; i < 100 && !port; i++) {
  await new Promise((r) => setTimeout(r, 100));
  try { port = fs.readFileSync(path.join(profile, 'DevToolsActivePort'), 'utf8').split('\n')[0]; } catch {}
}
if (!port) await fail("headless Chrome didn't open its debugging port within 10 s. Run the CHROME binary with --headless=new by hand to see why.");

fs.mkdirSync(outDir, { recursive: true });
const problems = [];
for (const s of SIZES) {
  const target = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json();
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  let id = 0; const wait = {}, errors = [];
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; wait[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.id && wait[m.id]) { wait[m.id](m.result); delete wait[m.id]; }
    if (m.method === 'Runtime.exceptionThrown') errors.push((m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text).split('\n')[0]);
  };
  await new Promise((r) => (ws.onopen = r));
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: s.w, height: s.h, deviceScaleFactor: 2, mobile: s.mobile });
  await send('Emulation.setFocusEmulationEnabled', { enabled: true });   // headless, the page never has focus otherwise
  await send('Page.navigate', { url: site });
  const ev = async (x, wait) => (await send('Runtime.evaluate', { returnByValue: true, awaitPromise: !!wait, expression: x })).result.value;
  let drawn = false;
  for (let i = 0; i < 150 && !drawn; i++) {
    await new Promise((r) => setTimeout(r, 100));
    drawn = await ev(`(() => { try { return !!document.querySelector('.newhero iframe').contentWindow.heroDrawnAt; } catch (e) { return false; } })()`);
  }
  // The hero's own exceptions (a shader that fails to compile throws inside the frame) reach the page's console too.
  const heroErr = await ev(`(() => { try { return document.querySelector('.newhero iframe').contentWindow.document.getElementById('hero').classList.contains('still') ? 'showing its still' : ''; } catch (e) { return String(e); } })()`);
  const title = await ev(`document.querySelector('.herotext h1')?.textContent || ''`);
  // The hero rests while the window isn't focused. Headless Chrome can't switch apps, so the drive fakes it: the
  // page reports no focus and gets the blur a real switch would send, from the page and from inside the hero.
  const away = await ev(`(async () => { const h = frames[0].hero, nap = () => new Promise((r) => setTimeout(r, 100)), out = [];
    for (const w of [window, frames[0]]) {
      document.hasFocus = () => false; w.dispatchEvent(new Event('blur')); await nap(); out.push(h.stats().paused);
      delete document.hasFocus; w.dispatchEvent(new Event('focus')); await nap(); out.push(!h.stats().paused);
    }
    return out.join(); })()`, true);
  await new Promise((r) => setTimeout(r, 500));
  // The sky's strip, read back: how far each whole row sits from its true color, in shades. Also whether the strip
  // became the page's largest paint, which would move that time from the title to whenever the strip is ready.
  const sky = JSON.parse(await ev(`(async () => { try {
    const el = document.querySelector('.fixsky-bg'), m = /url\\("?(blob:[^")]+)/.exec(el.style.backgroundImage); if (!m) return JSON.stringify({ why: 'no strip on the sky' });
    const im = new Image(); im.src = m[1]; await im.decode();
    const W = im.naturalWidth, H = im.naturalHeight, c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d'); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, W, H).data;
    const f = document.querySelector('.newhero iframe'), h = f.contentWindow.hero, hz = h.cam().horizon * f.clientHeight / h.H() * devicePixelRatio;
    const st = h.skyStops().map((s) => s[1].match(/\\d+/g).map(Number)), n = st.length - 1; let sq = 0, rows = 0;
    for (let y = 0; y < Math.min(H, hz); y++) { const t = Math.min(1, y / hz) * n, i = Math.min(n - 1, t | 0), k = t - i;
      for (let ch = 0; ch < 3; ch++) { let sum = 0; for (let x = 0; x < W; x++) sum += d[(y * W + x) * 4 + ch]; sq += (sum / W - st[i][ch] - (st[i + 1][ch] - st[i][ch]) * k) ** 2; rows++; } }
    const lcp = await new Promise((r) => { new PerformanceObserver((l) => r(l.getEntries().pop())).observe({ type: 'largest-contentful-paint', buffered: true }); setTimeout(() => r(null), 1000); });
    return JSON.stringify({ rowError: Math.sqrt(sq / rows), largest: lcp && lcp.element ? lcp.element.className : '' });
  } catch (e) { return JSON.stringify({ why: String(e) }); } })()`, true));
  const shot = await send('Page.captureScreenshot', { format: 'png' });
  const file = path.join(outDir, `hero-${s.w}x${s.h}.png`);
  fs.writeFileSync(file, Buffer.from(shot.data, 'base64'));
  const at = `${s.w}x${s.h}`;
  if (!drawn) problems.push(`${at}: the hero never drew (window.heroDrawnAt unset after 15 s). Open the site, check the console for a shader or script error in assets/hero/hero.html, and fix it.`);
  if (heroErr) problems.push(`${at}: the hero is ${heroErr}, not drawing live. Its frame steps down to the still on slow frames or a failed shader; check the console of assets/hero/hero.html.`);
  for (const e of errors) problems.push(`${at}: exception on the page: ${e}. Fix it in index.html or assets/hero/hero.html.`);
  if (sky.why) problems.push(`${at}: couldn't read the sky's dithered strip (${sky.why}). ditherSky() in index.html draws it once the hero has laid out.`);
  else if (sky.rowError > .06) problems.push(`${at}: whole rows of the sky sit ${sky.rowError.toFixed(3)} of a shade off their color (limit 0.06), which shows as lines across it. The plain gradient is 0.28 and plain random noise in an 8 px strip 0.14: the strip repeats, so a row's few pixels set the whole row. ditherSky() must spread each row's nudges evenly (slots).`);
  if (sky.largest === 'fixsky-bg') problems.push(`${at}: the sky's strip is the page's largest paint. Chrome counts a background picture by its own size, so keep the strip (W in ditherSky()) smaller than the title.`);
  if (!title) problems.push(`${at}: no hero title (.herotext h1). The page's words are missing from index.html.`);
  if (drawn && !heroErr && away !== 'true,true,true,true') problems.push(`${at}: the hero didn't pause on blur and resume on focus (paused, resumed, from the page then from inside the hero: ${away}). index.html's checkFocus() and heroPause() decide it; heroPause must pass heroOut || heroAway.`);
  if (!problems.some((p) => p.startsWith(at))) console.log(`  ${at}: drew, paused while unfocused, sky row error ${sky.rowError.toFixed(3)}, no exceptions; ${path.relative(root, file)}`);
  ws.close();
  await fetch(`http://127.0.0.1:${port}/json/close/${target.id}`);
}

await cleanup();
if (problems.length) { console.error('✗ hero drive:\n  ' + problems.join('\n  ')); process.exit(1); }
console.log(`✓ hero drive: the hero draws at ${SIZES.map((s) => s.w + 'x' + s.h).join(' and ')}, pauses while the window is unfocused, has no lines in its sky strip, and throws no exceptions (screenshots in build/drives/).`);
