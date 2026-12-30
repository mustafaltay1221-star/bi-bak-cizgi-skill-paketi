// The Hampden volley, 2002: photo video, drawn by gercek/cek.py.
export const make = ({ w, end, TOTAL }) => {
  const hem = w('hem'), iki = w('İki'), sam = w('Şampiyonlar'), sko = w('Skor'), rob = w('Roberto'), hav = w('havaya'), zid = w('Zidane'), bk2 = w('bekledi', 1), don = w('Döndü'), sol = w('sol'), vur = w('vurdu'), tp = w('Top', 1), agl = w('ağlara'), kup = w('Kupa'), mad = w("Madrid'in"), yil = w('Yıllar'), sa2 = w('Şampiyonlar', 1), en = w('en'), sen = w('Sence');
  const sb = (a, b) => `<div class="sb"><b style="background:#fff;color:#0b0d14">REAL MADRİD</b><span class="n">${a} – ${b}</span><b style="background:#c8102e">LEVERKUSEN</b></div>`;
  const bek = { at: [.535, .058, .064] }, vol = { at: [.827, .357, .089] }, dur = (n, d) => ({ at: [.45, .92], k: [[0, 0, 0, 1.0, -d], [n, 0, 0, 1.05, d]] });
  const vole = (h) => ({ fg: { at: [.42, .78], k: [[0, -.03, .012, 1.0, -7], [h, 0, 0, 1.02, 0], [h + 9, .02, -.006, 1.03, 4], [h + 40, .02, 0, 1.03, 5]] }, ball: { ...vol, back: 1, k: [[0, .72, -.12, 1.25, -190], [h, .827, .357, 1, 0], [h + 5, .87, .325, .52, 130], [h + 11, .80, .40, .22, 300], [h + 14, .755, .44, .15, 340], [h + 15, .755, .44, 0, 340]] } });
  return {
    shots: [
      { a: 0, img: 'bekle', cam: [[0, .5, .22, 1.9], [hem, .5, .36, 1.35]], fg: dur(50, .8), ball: { ...bek, k: [[0, .50, .045, .5, -160], [hem, .535, .175, 1.5, 60]] }, crowd: [.36, .72, 2], bulb: [.4, .7, 1.2] },
      { a: hem, img: 'vole', cam: [[0, .62, .36, 1.5], [w('ayağına') - hem, .72, .37, 2.0], [iki - hem, .70, .38, 1.7]], ...vole(w('ayağına') - hem), crowd: [.12, .56, 2], hit: [w('ayağına') - hem] },
      { a: iki, img: 'stat', cam: [[.5, .22, 1.2], [.5, .40, 1.35]], crowd: [.30, 1.0, 3], bulb: [.32, .5, 2], flash: .7 },
      { a: sam, img: 'stat', cam: [[.75, .62, 2.1], [.35, .62, 1.7]], crowd: [.30, 1.0, 3.6], bulb: [.32, .6, 2.4], flash: .4 },
      { a: sko, img: 'gol', yama: [-.12, -.012], cam: [[.36, .37, 1.9], [.40, .34, 1.7]], ball: { at: [.822, .305, .038], k: [[0, .5, .5, 0, 0]] }, fg: 0, crowd: [.05, .25, 4], bulb: [.03, .24, 2] },
      { a: rob, img: 'orta', cam: [[0, .5, .52, 1.55], [hav - rob, .5, .46, 1.3], [zid - rob, .62, .25, 1.35]], fg: { at: [.3, .68], k: [[0, -.10, .01, 1, -9], [hav - rob - 6, -.02, 0, 1.01, -3], [hav - rob, 0, 0, 1.02, 1], [zid - rob, .01, -.008, 1.03, 5]] }, ball: { at: [.753, .09, .047], k: [[0, .60, .655, 1.9, -90], [hav - rob - 2, .585, .60, 1.8, 0], [hav - rob + 8, .66, .30, 1.3, 180], [zid - rob, .78, .04, .8, 420]] }, crowd: [.30, .58, 2], hit: [hav - rob], rain: .4 },
      { a: zid, img: 'bekle', cam: [[.5, .54, 1.12], [.5, .42, 1.3]], fg: dur(46, .8), ball: { ...bek, k: [[0, .52, .015, .5, -80], [bk2 - zid, .53, .075, .85, 40]] }, crowd: [.36, .72, 2], bulb: [.4, .7, .8] },
      { a: bk2, img: 'rovesata/top', cam: [[.5, .30, 1.25], [.54, .26, 1.9]], ball: { at: [.542, .226, .091], k: [[0, .52, .16, .8, -60], [don - bk2, .545, .27, 1.7, 50]] }, rain: .9 },
      { a: don, img: 'vole', cam: [[0, .5, .45, 1.12], [vur - don, .70, .37, 1.75], [tp - don, .66, .40, 1.4]], ...vole(vur - don + 3), crowd: [.12, .56, 2], bulb: [.2, .5, 1], hit: [vur - don + 3] },
      { a: tp, img: 'gol', yama: [-.12, -.012], cam: [[0, .5, .42, 1.12], [agl - tp, .68, .33, 1.6], [kup - tp, .62, .34, 1.35]], ball: { at: [.822, .305, .038], k: [[0, .20, 1.02, 5.5, -400], [9, .40, .70, 3.2, -220], [agl - tp, .822, .305, 1, 0]] }, bulge: [.80, .31, .10, agl - tp, 1], crowd: [.05, .25, 5], bulb: [.03, .24, 5], hit: [agl - tp] },
      { a: kup, img: 'kupa', cam: [[.5, .24, 1.85], [.5, .33, 1.4]], fg: { at: [.5, .9], k: [[0, 0, .015, 1, 0], [12, 0, -.004, 1.02, 0], [34, 0, 0, 1.03, 0]] }, crowd: [.2, .7, 3.5], bulb: [.2, .65, 4], conf: [[90, 200, 245], [240, 240, 240], [60, 170, 230]], rain: .5, flash: .9 },
      { a: mad, img: 'kupa', flip: 1, cam: [[.5, .55, 1.1], [.5, .40, 1.3]], fg: { at: [.5, .9], k: [[0, 0, 0, 1.02, 0], [40, 0, 0, 1.06, 0]] }, crowd: [.2, .7, 3.5], bulb: [.2, .65, 4], conf: [[90, 200, 245], [240, 240, 240], [60, 170, 230]], rain: .5, flash: .4 },
      { a: yil, img: 'vole', bw: .85, cam: [[.70, .37, 1.35], [.76, .36, 1.9]], fg: { at: [.42, .78], k: [[0, -.015, .006, 1.01, -3], [sa2 - yil, 0, 0, 1.02, 0]] }, ball: { ...vol, blur: 0, k: [[0, .79, .20, 1.1, -50], [sa2 - yil, .827, .352, 1, 0]] }, crowd: [.12, .56, 2], flash: .5 },
      { a: sa2, img: 'gol', yama: [-.12, -.012], cam: [[.70, .32, 2.1], [.60, .36, 1.5]], bulge: [.80, .31, .10, 2, 1], crowd: [.05, .25, 5], bulb: [.03, .24, 4], flash: .4, hit: [2] },
      { a: en, img: 'kupa', cam: [[.5, .20, 2.3], [.5, .24, 1.7]], fg: { at: [.5, .9], k: [[0, 0, 0, 1.02, 0], [50, 0, 0, 1.05, 0]] }, crowd: [.2, .7, 3.5], bulb: [.2, .65, 4], conf: [[90, 200, 245], [240, 240, 240], [60, 170, 230]], flash: .7 },
      { a: sen, img: 'bekle', cam: [[.5, .50, 1.12], [.5, .36, 1.35]], fg: dur(54, .8), ball: { ...bek, k: [[0, .50, -.06, .45, -300], [TOTAL - sen, .52, .12, 1.15, -40]] }, crowd: [.36, .72, 2], bulb: [.4, .7, 1.2], flash: .4 },
    ],
    over: [
      { a: w('zayıf'), b: iki, cls: 'tag', html: '<span>ZAYIF AYAK: SOL</span>', y: 420, slam: 1 },
      { a: iki, b: sam, cls: 'big t', html: '<span class="y">2002</span>', y: 440, slam: 1 }, { a: sam, b: sko, cls: 'tag', html: '<span>ŞAMPİYONLAR LİGİ FİNALİ</span>', y: 420 },
      { a: sko, b: rob, cls: '', html: sb(1, 1), y: 400 }, { a: agl, b: kup, cls: 'big t', html: '<span class="y">GOL!</span>', y: 460, slam: 1 }, { a: kup, b: yil, cls: '', html: sb(2, 1), y: 1500, slam: 1 },
      { a: en, b: sen, cls: 'tag', html: '<span>FRANCE FOOTBALL, 2020</span>', y: 440, slam: 1 },
    ],
    sus: [[iki, sam]],
    yaz: { 7: [3, '2002,'], 14: [2, '1-1'] },
    music: { bpm: 120, root: 48, mode: 'minor', lead: 'brass', drums: 'four', seed: 2002, amb: .2, mute: [[bk2, vur + 4]] },
    sfx: [[0, 'whoosh', .7], [w('ayağına'), 'kick', 1], [iki, 'boom', .9], [sam, 'whoosh', .6], [sko + 18, 'stamp', .8], [hav, 'kick', 1.1], [hav + 2, 'whoosh', .7], [zid + 8, 'kalp', .8], [bk2, 'kalp', 1], [bk2 + 22, 'kalp', 1.1], [don, 'riser', .7], [vur + 3, 'kick', 1.5], [tp, 'whoosh', .8], [agl, 'ag', 1.2], [agl + 1, 'kukre', 1.5], [kup, 'fanfare', .7], [kup + 3, 'kukre', 1], [yil, 'boom', .6], [sa2 + 2, 'ag', .8], [en, 'ding', .5], [en + 2, 'kukre', .8], [sen, 'whoosh', .6]],
  };
};
