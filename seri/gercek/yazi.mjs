// caption and title pictures (transparent PNG):  node gercek/yazi.mjs <list.json> <outdir>
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path';
const req = createRequire(import.meta.url); let chromium; for (const m of ['playwright', '/opt/node22/lib/node_modules/playwright', '/usr/lib/node_modules/playwright']) { try { chromium = req(m).chromium; break; } catch {} }
const [,, list, out] = process.argv, L = JSON.parse(fs.readFileSync(list)); fs.mkdirSync(out, { recursive: true });
const F = path.join(path.dirname(new URL(import.meta.url).pathname), '../engine/fonts/'), b64 = (n) => fs.readFileSync(F + n).toString('base64');
const css = `@font-face{font-family:A;src:url(data:font/woff2;base64,${b64('archivo-black-latin-ext-400-normal.woff2')});unicode-range:U+0100-02BA,U+1E00-1E9F,U+20A0-20CF}
@font-face{font-family:A;src:url(data:font/woff2;base64,${b64('archivo-black-latin-400-normal.woff2')});unicode-range:U+0000-00FF,U+0131,U+2000-206F}
*{margin:0;box-sizing:border-box}body{font-family:A;color:#fff;background:transparent}
.i{display:inline-block;padding:46px;white-space:pre;text-align:center;line-height:1.02}
.t{-webkit-text-stroke:.2em #0b0d14;paint-order:stroke fill;filter:drop-shadow(0 9px 10px rgba(0,0,0,.55))}
.cap{font-size:96px}.big{font-size:230px;letter-spacing:-.03em}.mid{font-size:128px;letter-spacing:-.02em}.y{color:#ffd400}
.tag span{font-size:54px;background:#d8121f;padding:16px 34px;border-radius:12px;box-shadow:0 10px 26px rgba(0,0,0,.5);display:inline-block}
.not span{font-size:28px;font-weight:400;color:rgba(255,255,255,.92);background:rgba(0,0,0,.42);padding:9px 18px;border-radius:9px;display:inline-block}
.sb{display:inline-flex;border-radius:16px;overflow:hidden;box-shadow:0 14px 34px rgba(0,0,0,.55);font-size:50px;align-items:stretch}.sb b{font-weight:400;padding:20px 28px;display:flex;align-items:center}.sb .n{background:#ffd400;color:#0b0d14;font-size:76px;padding:8px 30px}`;
const b = await chromium.launch({ args: ['--no-sandbox'] }), p = await b.newPage({ viewport: { width: 1500, height: 900 } });
await p.setContent(`<style>${css}</style><div class="i t">AŞğ Šç!</div>`); await p.evaluate(() => document.fonts.ready);
for (const { id, cls, html } of L) { await p.evaluate(([c, h]) => { document.body.innerHTML = `<div class="i ${c}" id="q">${h}</div>`; }, [cls, html]); await p.evaluate(() => document.fonts.ready); await p.locator('#q').screenshot({ path: `${out}/${id}.png`, omitBackground: true }); }
await b.close();
