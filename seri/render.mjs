// usage: node render.mjs <slug> <outdir> <frames|cover> [step] [quality]
// env: RESUME=1 skip finished frames | CPU=1 force software WebGL | WORKERS=n parallel processes | MAXSEC=n stop cleanly after n seconds
import { spawn } from 'child_process';
import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path';
const [,, slug, outdir, spec, step = '1', qual = '0.93'] = process.argv;
fs.mkdirSync(outdir, { recursive: true });
let frames = [];
if (spec !== 'cover') for (const part of spec.split(',')) { if (part.includes('-')) { const [a, b] = part.split('-').map(Number); for (let f = a; f <= b; f += +step) frames.push(f); } else frames.push(+part); }
const nw = +(process.env.WORKERS || 1), wi = process.env.WI;
if (nw > 1 && wi === undefined) {
  const codes = await Promise.all([...Array(nw).keys()].map((i) => new Promise((r) => spawn(process.execPath, process.argv.slice(1), { stdio: 'inherit', env: { ...process.env, WI: String(i) } }).on('exit', r))));
  process.exit(codes.some((c) => c) ? 1 : 0);
}
if (wi !== undefined) frames = frames.filter((_, i) => i % nw === +wi);
const req = createRequire(import.meta.url); let chromium;
for (const m of ['playwright-core', 'playwright', '/opt/node22/lib/node_modules/playwright', '/usr/local/lib/node_modules/playwright', '/usr/lib/node_modules/playwright']) { try { chromium = req(m).chromium; break; } catch {} }
if (!chromium) { console.log('playwright not found: run  bash kur.sh'); process.exit(1); }
const root = path.dirname(new URL(import.meta.url).pathname);
const srv = http.createServer((q, s) => { const p = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p)) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type': p.endsWith('.js') ? 'text/javascript' : p.endsWith('.json') ? 'application/json' : 'text/html' }); fs.createReadStream(p).pipe(s); }).listen(0,'127.0.0.1');
await new Promise(r => srv.on('listening', r));
const SW = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'], GPU = ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu'];
const gpu = process.platform === 'win32' && !process.env.CPU; let b, why = '';
for (const o of [{ channel: 'chrome' }, {}, ...(process.env.CHROME ? [{ executablePath: process.env.CHROME }] : []), ...['/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/google-chrome'].filter((p) => fs.existsSync(p)).map((executablePath) => ({ executablePath }))]) { try { b = await chromium.launch({ ...o, args: gpu ? GPU : SW }); break; } catch (e) { why = e.message.split('\n')[0]; } }
if (!b) { console.log('no browser: ' + why + ' -> run  bash kur.sh'); process.exit(1); }
const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
pg.on('console', m => { if (!/ReadPixels|favicon|404/.test(m.text())) console.log('PAGE', m.text()); }); pg.on('pageerror', e => console.log('ERR', e.message));
await pg.goto(`http://127.0.0.1:${srv.address().port}/engine/index.html#${slug}`);
await pg.waitForFunction(() => window.ready || window.err, null, { timeout: 180000 });
if (await pg.evaluate(() => window.err)) { console.log('page error: '+await pg.evaluate(()=>window.err)); process.exit(1); }
const t0 = Date.now(); let n = 0;
if (spec === 'cover') { const d = await pg.evaluate(() => { window.renderCover(); return document.getElementById('c').toDataURL('image/jpeg', 0.92); }); fs.writeFileSync(outdir + '/kapak.jpg', Buffer.from(d.split(',')[1], 'base64')); }
for (const f of frames) {
  if (process.env.MAXSEC && Date.now() - t0 > process.env.MAXSEC * 1000) { console.log('time limit, run again with RESUME=1'); break; }
  if (process.env.RESUME && fs.existsSync(path.join(outdir, `f${String(f).padStart(4, '0')}.jpg`))) continue;
  n++; const d = await pg.evaluate(([f, q]) => { window.renderFrame(f); return document.getElementById('c').toDataURL('image/jpeg', q); }, [f, +qual]);
  fs.writeFileSync(path.join(outdir, `f${String(f).padStart(4, '0')}.jpg`), Buffer.from(d.split(',')[1], 'base64'));
}
console.log(`done ${n} new frames, ${((Date.now() - t0) / Math.max(n, 1) / 1000).toFixed(2)} s/frame`);
await b.close(); srv.close();
