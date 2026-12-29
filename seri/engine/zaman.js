// Word times -> frame numbers, shared by the page and the sound script.
const low = (s) => s.toLocaleLowerCase('tr').replace(/[^a-zçğıöşü0-9'-]/g, '');
// exact words win; only when there are none does the text match as a beginning
const find = (words, t) => { const e = words.filter((x) => low(x.w) === low(t)); return e.length ? e : words.filter((x) => low(x.w).startsWith(low(t))); };
export const timing = (words) => ({
  words, TOTAL: Math.round((words[words.length - 1].e + 0.45) * 30),
  /** start frame of the n-th such word (n from 0); d = shift in frames */
  w: (t, n = 0, d = 0) => { const h = find(words, t); if (!h[n]) throw new Error(`word not found: ${t} ${n}`); return Math.round(h[n].s * 30) + d; },
  end: (t, n = 0) => { const h = find(words, t); return Math.round(h[n].e * 30); },
});
