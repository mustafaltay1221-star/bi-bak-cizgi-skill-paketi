// Istanbul 2005: photo video, drawn by gercek/cek.py. Times come from the voice; ball/player keys are [frame, ...] inside the shot.
export const make = ({ w, end, TOTAL }) => {
  const sb = (a, b) => `<div class="sb"><b style="background:#fff;color:#0b0d14">MİLAN</b><span class="n">${a} – ${b}</span><b style="background:#c8102e">LIVERPOOL</b></div>`;
  const kafa = w('Sonra'), g1 = w('bir!'), s2 = w('Şmitser'), g2 = w('iki!', 1), s3 = w('Alonso'), g3 = w('üç!', 1), hep = w('Hepsi'), alt = w('altı'), pen = w('Maç', 1), dud = w('Dudek'), kur = w('kurtardı'), kup = w('kupa'), sen = w('Sen'), kap = w('kapatır'), ist = w('İstanbul'), sam = w('Şampiyonlar'), mil = w('Milan'), ama = w('Ama'), liv = w("Liverpool'a");
  const top = { at: [0.678, 0.535, 0.158] }, sut = (h) => ({ ...top, k: [[0, .678, .535, 1, 0], [h, .678, .535, 1, 6], [h + 3, .71, .40, .62, 60], [h + 8, .735, .255, .24, 150], [h + 13, .74, .225, .11, 220], [h + 14, .74, .225, 0, 220]] });
  const leg = (h) => ({ at: [.3, 0], k: [[0, -.10, -.05, 1.02, 9], [h - 2, -.05, -.02, 1.02, 5], [h + 1, .01, .01, 1.03, -1], [h + 9, .05, -.03, 1.05, -7]] });
  const ag = (h, o) => ({ img: 'ag', bulge: [.767, .375, .62, h], hit: [h], bulb: [.28, .5, .8], flash: .5, ...o });
  return {
    shots: [
      { a: 0, img: 'coken', cam: [[.5, .60, 1.75], [.5, .50, 1.22]], fg: { at: [.5, .66], k: [[0, 0, 0, 1.05, 0], [60, 0, 0, 1.0, 0]] }, crowd: [.26, .60, 2.2], rain: .55 },
      { a: ama, img: 'stat', cam: [[.5, .62, 1.5], [.5, .56, 1.25]], crowd: [.30, .98, 3], smoke: [[60, 50, 205], .38, .15], bulb: [.32, .55, 1.6] },
      { a: liv + 4, img: 'sut', cam: [[.55, .46, 1.35], [.6, .46, 1.55]], fg: leg(9), ball: sut(9), rain: .5, hit: [10], fgbox: 0 },
      { a: ist, img: 'stat', cam: [[.5, .30, 1.12], [.5, .42, 1.38]], crowd: [.30, .98, 3], smoke: [[60, 50, 205], .45, .1], bulb: [.30, .55, 2.2], flash: .7 },
      { a: sam, img: 'stat', cam: [[.2, .44, 2.5], [.62, .40, 2.3]], crowd: [.30, .98, 3], smoke: [[60, 50, 215], .5, .0], bulb: [.30, .55, 2.5], flash: .4 },
      { a: mil, img: 'coken', flip: 1, cam: [[.5, .44, 1.3], [.5, .47, 1.75]], fg: { at: [.5, .66], k: [[0, 0, 0, 1.0, 0], [56, 0, .004, 1.05, 0]] }, crowd: [.26, .60, 2.2], rain: .7 },
      { a: kafa, img: 'kafa', cam: [[0, .5, .52, 1.06], [g1 - kafa, .52, .40, 1.24], [s2 - kafa, .5, .42, 1.18]], fg: { at: [.5, .4], k: [[0, -.02, .20, .96, 5], [g1 - kafa - 4, 0, .015, 1.02, 0], [g1 - kafa + 4, 0, -.012, 1.04, -2], [s2 - kafa, .01, .02, 1.04, -4]] }, ball: { at: [.533, .131, .059], back: 1, k: [[0, 1.12, .02, 1.5, -200], [g1 - kafa - 12, .96, .01, 1.35, -150], [g1 - kafa, .533, .128, 1, 0], [g1 - kafa + 5, .72, .16, .75, 90], [g1 - kafa + 11, .84, .50, .42, 200]] }, crowd: [.25, .85, 2], bulb: [.35, .8, 1.2], hit: [g1 - kafa], rain: .5 },
      { a: g1 + 10, ...ag(3, { cam: [[.62, .42, 1.5], [.55, .44, 1.2]] }) },
      { a: s2, img: 'sut', cam: [[.45, .40, 1.15], [.62, .45, 1.45]], fg: leg(g2 - s2 - 1), ball: sut(g2 - s2 - 1), rain: .7, hit: [g2 - s2 - 1] },
      { a: g2 + 11, ...ag(2, { flip: 1, cam: [[.7, .38, 1.9], [.6, .42, 1.35]] }) },
      { a: s3, img: 'sut', flip: 1, cam: [[.66, .52, 2.3], [.62, .46, 1.35]], fg: leg(g3 - s3 - 1), ball: sut(g3 - s3 - 1), rain: .8, hit: [g3 - s3 - 1] },
      { a: g3 + 10, ...ag(2, { cam: [[.74, .37, 2.1], [.5, .45, 1.1]] }) },
      { a: hep, img: 'stat', cam: [[.5, .74, 1.9], [.5, .52, 1.3]], crowd: [.30, .98, 4.5], smoke: [[60, 50, 215], .55, .1], bulb: [.30, .95, 5], flash: .6, hit: [alt - hep] },
      { a: pen, img: 'sut', cam: [[.70, .50, 2.6], [.68, .47, 1.9]], fg: { at: [.3, 0], k: [[0, -.62, -.02, 1, 0], [30, -.50, -.02, 1, 3], [48, -.42, -.03, 1, 6]] }, ball: { ...top, blur: 0, k: [[0, .678, .535, 1, 0], [60, .678, .535, 1, 0]] }, rain: .7 },
      { a: dud, img: 'kaleci', cam: [[0, .55, .5, 1.1], [kur - dud, .72, .36, 1.45], [kup - dud, .74, .36, 1.6]], ball: { at: [.946, .327, .047], k: [[0, .20, .505, .16, 0], [2, .20, .505, .16, 0], [kur - dud, .946, .327, 1, 260], [kur - dud + 3, .955, .318, 1.03, 280], [kur - dud + 20, 1.35, .20, 1.5, 460]] }, crowd: [.24, .56, 2], bulb: [.28, .54, 1.4], hit: [kur - dud] },
      { a: kup, img: 'kupa', cam: [[.5, .27, 1.8], [.5, .42, 1.12]], fg: { at: [.5, .9], k: [[0, 0, .02, .99, 0], [14, 0, -.006, 1.02, 0], [47, 0, 0, 1.05, 0]] }, crowd: [.25, .85, 3.5], bulb: [.28, .8, 4], conf: [[60, 40, 215], [225, 225, 230], [70, 60, 235], [90, 200, 245]], flash: .9 },
      { a: sen, img: 'tv', kick: 0, cam: [[.5, .45, 1.1], [.58, .38, 1.55]], tv: { box: [.492, .137, .866, .328], off: kap - sen + 10 }, hit: [] },
    ],
    over: [
      { a: 4, b: ama, cls: 'big t', html: '<span class="y">3 – 0</span>', y: 400, slam: 1 },
      { a: 4, b: ama, cls: 'tag', html: '<span>DEVRE ARASI</span>', y: 585 },
      { a: ist + 3, b: sam, cls: 'mid t', html: 'İSTANBUL', y: 380 }, { a: w('iki'), b: sam, cls: 'big t', html: '<span class="y">2005</span>', y: 560, slam: 1 },
      { a: sam, b: mil, cls: 'tag', html: '<span>ŞAMPİYONLAR LİGİ FİNALİ</span>', y: 420 },
      { a: mil, b: kafa, cls: '', html: sb(3, 0), y: 400 }, { a: kafa, b: g1 + 10, cls: '', html: sb(3, 0), y: 1500 }, { a: g1 + 10, b: g2 + 12, cls: '', html: sb(3, 1), y: 400, slam: 1 }, { a: g2 + 12, b: g3 + 11, cls: '', html: sb(3, 2), y: 400, slam: 1 }, { a: g3 + 11, b: alt, cls: '', html: sb(3, 3), y: 400, slam: 1 },
      { a: alt, b: pen, cls: 'big t', html: '<span class="y">6 DK.</span>', y: 440, slam: 1 },
      { a: kur, b: kup, cls: 'big t', html: '<span class="y">KURTARDI!</span>', y: 1345, slam: 1 },
    ],
    sus: [[ist, sam], [dud, kup]],
    yaz: { 9: [3, '2005'], 16: [2, '3-0'], 22: [1, 'ŠMİCER:'] },
    music: { bpm: 132, root: 50, mode: 'minor', lead: 'brass', drums: 'four', seed: 2005, amb: .2, mute: [[g3 - 8, g3 + 3], [kur - 14, kur], [kap + 9, TOTAL]] },
    sfx: [[0, 'boom', .8], [2, 'uf', .8], [liv + 13, 'kick', 1], [liv + 14, 'whoosh', .7], [ist, 'boom', .9], [ist + 2, 'kukre', .7], [sam, 'whoosh', .6], [mil + 14, 'stamp', .8],
      [g1 - 16, 'whoosh', .5], [g1, 'kick', 1.1], [g1 + 12, 'ag', 1], [g1 + 12, 'kukre', 1], [g2 - 1, 'kick', 1.2], [g2 + 12, 'ag', 1], [g2 + 12, 'kukre', 1.1], [g3 - 1, 'kick', 1.3], [g3 + 11, 'ag', 1.1], [g3 + 11, 'kukre', 1.4], [alt, 'boom', 1], [pen, 'whistle', .55], [dud, 'riser', .5], [kur, 'stamp', 1.1], [kur + 2, 'kukre', 1.2], [kup, 'fanfare', .7], [kup + 4, 'kukre', 1], [kap + 10, 'tick', 1.2], [kap + 11, 'glitch', .25]],
  };
};
