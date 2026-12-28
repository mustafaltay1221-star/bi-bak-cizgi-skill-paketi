// cover: node kapak.mjs <background.jpg> <out.jpg>
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path';
const req = createRequire(import.meta.url); let chromium; for (const m of ['playwright-core', 'playwright', '/opt/node22/lib/node_modules/playwright']) { try { chromium = req(m).chromium; break; } catch {} }
const [,, bg, out] = process.argv, b64 = (f) => fs.readFileSync(f).toString('base64'), F = (n) => `url(data:font/woff2;base64,${b64(path.resolve('web/fonts', n))}) format("woff2")`;
const html = `<style>@font-face{font-family:A;src:${F('archivo-black-latin-ext-400-normal.woff2')};unicode-range:U+0100-02BA}@font-face{font-family:A;src:${F('archivo-black-latin-400-normal.woff2')};unicode-range:U+0000-00FF,U+0131,U+2000-206F}
body{margin:0;width:1080px;height:1920px;overflow:hidden;background:url(data:image/jpeg;base64,${b64(bg)}) center/cover}svg{position:absolute;inset:0}text{font-family:A;text-anchor:middle;paint-order:stroke;stroke-linejoin:round;stroke:#241726}</style>
<svg width="1080" height="1920"><g transform="rotate(-4 540 330)"><text x="540" y="290" font-size="196" textLength="920" lengthAdjust="spacingAndGlyphs" fill="#fffaf0" stroke-width="44">TENCERE</text><text x="540" y="478" font-size="196" textLength="920" lengthAdjust="spacingAndGlyphs" fill="#ffd34a" stroke-width="44">SAVAŞI</text></g>
<g transform="rotate(-3 548 1345)"><rect x="268" y="1288" width="560" height="114" rx="18" fill="#c9322c" stroke="#241726" stroke-width="12"/><text x="548" y="1362" font-size="46" textLength="500" lengthAdjust="spacingAndGlyphs" fill="#fffaf0" stroke-width="0">TEK ATIŞ, BİR ÇORBA</text></g></svg>`;
const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] }), p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
await p.setContent(html); await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: out, type: 'jpeg', quality: 93 }); await b.close();
