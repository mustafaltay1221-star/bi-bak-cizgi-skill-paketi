// facts for the other scripts:  node bilgi.mjs <slug> kareler | ses
import fs from 'fs'; import { timing } from './engine/zaman.js';
const [,, slug, what] = process.argv, d = new URL(`./videolar/${slug}/`, import.meta.url), T = timing(JSON.parse(fs.readFileSync(new URL('words.json', d))));
const { make } = await import(new URL('story.js', d)), st = make({ ...T, C: {}, curve: () => [], osc: () => 0 });
const sh = st.shots.map((s, i) => ({ a: s.a, b: st.shots[i + 1]?.a ?? T.TOTAL }));
if (what === 'kareler') console.log(sh.flatMap((s) => [0.22, 0.55, 0.93].map((k) => Math.round(s.a + (s.b - 1 - s.a) * k))).join(','));
else console.log(JSON.stringify({ total: T.TOTAL, music: st.music, sfx: st.sfx, cuts: sh.map((s) => s.a) }));
