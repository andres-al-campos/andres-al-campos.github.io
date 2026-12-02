// Saves assets/link-preview.jpg, the picture shown when the site's link is shared: the hero as it is, 1200x630.
// Run again after changing the hero or its words: node dev/render-link-preview.mjs (it needs Chrome and sips).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { spawn, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.mp4': 'video/mp4', '.svg': 'image/svg+xml' };
const nap = (ms) => new Promise((r) => setTimeout(r, ms));

const server = http.createServer((q, r) => {
  const p = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname));
  if (!p.startsWith(root) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(r);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'link-preview-'));
const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${tmp}`, '--hide-scrollbars', '--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', 'about:blank'], { stdio: 'ignore' });
const exited = new Promise((r) => chrome.once('exit', r));
async function end(msg) {
  chrome.kill(); server.close();
  await Promise.race([exited, nap(3000)]);
  fs.rmSync(tmp, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
  console[msg.startsWith('✗') ? 'error' : 'log'](msg);
  process.exit(msg.startsWith('✗') ? 1 : 0);
}

let port;
for (let i = 0; i < 100 && !port; i++) { await nap(100); try { port = fs.readFileSync(path.join(tmp, 'DevToolsActivePort'), 'utf8').split('\n')[0]; } catch {} }
if (!port) await end("✗ link preview: headless Chrome didn't open its debugging port. Install Google Chrome, or set CHROME to a Chrome binary.");
const target = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json();
const ws = new WebSocket(target.webSocketDebuggerUrl), waiting = {};
let id = 0;
ws.onmessage = (e) => { const m = JSON.parse(e.data); waiting[m.id]?.(m.result); };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; waiting[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (expression) => (await send('Runtime.evaluate', { expression, returnByValue: true })).result.value;
await new Promise((r) => (ws.onopen = r));
// Twice the size, then halved: the words come out smoother than a picture taken at 1x.
await send('Emulation.setDeviceMetricsOverride', { width: 1200, height: 630, deviceScaleFactor: 2, mobile: false });
await send('Emulation.setFocusEmulationEnabled', { enabled: true });   // the hero rests while the page isn't focused
await send('Page.navigate', { url: `http://127.0.0.1:${server.address().port}/index.html` });
let drawn = false;
for (let i = 0; i < 150 && !drawn; i++) { await nap(100); drawn = await ev('(() => { try { return !!frames[0].heroDrawnAt; } catch (e) { return false; } })()'); }
if (!drawn) await end('✗ link preview: the hero never drew within 15 s. Open the site and check the console of assets/hero/hero.html.');
// The scroll bar's strip, the cards' edge and the arrow are the page's, not the hero's.
await ev(`document.head.appendChild(Object.assign(document.createElement('style'), { textContent: 'html{scrollbar-gutter:auto!important;overflow:hidden!important}.sheet{visibility:hidden!important}.more-down{display:none!important}' })); dispatchEvent(new Event('resize')); 1`);
await nap(2500);
const shot = await send('Page.captureScreenshot', { format: 'png' });
const png = path.join(tmp, 'shot.png');
fs.writeFileSync(png, Buffer.from(shot.data, 'base64'));
execFileSync('sips', ['-z', '630', '1200', '-s', 'format', 'jpeg', '-s', 'formatOptions', '85', png, '--out', path.join(root, 'assets/link-preview.jpg')], { stdio: 'ignore' });
await end('✓ link preview: assets/link-preview.jpg');
