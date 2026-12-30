// whole story of a photo video as JSON:  node gercek/bilgi.mjs <slug>
import fs from 'fs'; import { timing } from '../engine/zaman.js';
const d = new URL(`../videolar/${process.argv[2]}/`, import.meta.url), T = timing(JSON.parse(fs.readFileSync(new URL('words.json', d))));
const { make } = await import(new URL('story.js', d)), st = make({ ...T, C: {}, curve: () => [], osc: () => 0 });
st.shots.forEach((s, i) => { s.b = st.shots[i + 1]?.a ?? T.TOTAL; });
console.log(JSON.stringify({ total: T.TOTAL, words: T.words, ...st }));
