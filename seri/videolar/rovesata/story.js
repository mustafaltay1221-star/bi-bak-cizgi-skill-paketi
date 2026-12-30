// The overhead kick, Turin 2018: photo video, drawn by gercek/cek.py.
export const make = ({ w, end, TOTAL }) => {
  const gol = w('gol'), rk = w('rakip', 1), aya = w('ayağa'), alk = w('alkışladı'), iki = w('İki'), tor = w('Torino'), juv = w('Juventus'), isl = w('ıslıklıyor'), der = w('Derken'), ron = w('Ronaldo'), rov = w('Röveşata'), g2 = w('Gol!', 1), is2 = w('Islıklar'), al2 = w('alkışa'), en = w('En'), bir = w('Birkaç'), oo = w('o'), tr = w('transfer');
  const B = { at: [.64, .084, .056] }, kick = (h, o = 0) => ({ ...B, k: [[0, 1.10, .16 + o, 1.25, -260], [h, .64, .084, 1, 0], [h + 6, .30, .20, 1.7, 160], [h + 12, -.15, .40, 2.9, 330]] });
  const man = (h) => ({ at: [.55, .32], k: [[0, -.04, .17, .95, -34], [h, 0, 0, 1.02, 0], [h + 10, .01, .015, 1.03, 9], [h + 28, .015, .06, 1.03, 16]] });
  return {
    shots: [
      { a: 0, img: 'rov', cam: [[0, .55, .34, 1.12], [gol, .56, .24, 1.45], [rk, .52, .26, 1.3]], fg: man(gol), ball: kick(gol), crowd: [.30, .86, 2.4], bulb: [.34, .84, 2.5], hit: [gol] },
      { a: rk, img: 'alkis', cam: [[.35, .52, 1.45], [.5, .44, 1.15]], crowd: [.12, 1.05, 4], bulb: [.08, .3, 1], flash: .5 },
      { a: alk - 9, img: 'selam', cam: [[.5, .38, 1.65], [.5, .48, 1.2]], fg: { at: [.5, .93], k: [[0, 0, 0, 1.0, -.6], [40, 0, 0, 1.05, .6]] }, crowd: [.08, .76, 4], bulb: [.1, .7, 3], flash: .5 },
      { a: iki, img: 'top', cam: [[.5, .80, 1.7], [.5, .62, 1.25]], ball: { at: [.542, .226, .091], k: [[0, .542, .226, 0, 0]] }, bulb: [.80, .98, 1.5], rain: .8, flash: .6 },
      { a: juv, img: 'islik', cam: [[.6, .3, 1.5], [.45, .44, 1.2]], crowd: [.0, 1.05, 2], bulb: [.05, .35, .6], flash: .4 },
      { a: isl - 6, img: 'islik', cam: [[.30, .47, 2.0], [.26, .46, 2.35]], crowd: [.0, 1.05, 1.5], rot: 1.6, hit: [6] },
      { a: der, img: 'top', cam: [[.5, .36, 1.1], [.54, .26, 1.5]], ball: { at: [.542, .226, .091], k: [[0, -.10, .62, .4, -300], [18, .30, .22, .7, -150], [ron - der, .60, .20, 1.5, 60]] }, rain: 1 },
      { a: ron, img: 'rov', cam: [[0, .5, .42, 1.1], [rov - ron, .56, .22, 1.7], [g2 - ron, .5, .26, 1.35]], fg: man(rov - ron + 3), ball: kick(rov - ron + 3, .02), crowd: [.30, .86, 2.4], bulb: [.34, .84, 1.6], hit: [rov - ron + 3] },
      { a: g2, img: 'istanbul/ag', flip: 1, cam: [[.80, .36, 2.35], [.76, .36, 1.95]], bulge: [.767, .375, .62, 2], hit: [2], flash: .6, bulb: [.28, .5, 1] },
      { a: is2, img: 'islik', flip: 1, cam: [[.78, .68, 2.2], [.74, .66, 1.9]], crowd: [.0, 1.05, 1.5] },
      { a: al2 - 6, img: 'alkis', cam: [[.30, .62, 2.2], [.45, .52, 1.35]], crowd: [.12, 1.05, 3.4], bulb: [.08, .3, 1], flash: .8, hit: [6] },
      { a: en, img: 'selam', flip: 1, cam: [[.5, .33, 1.25], [.5, .32, 1.75]], fg: { at: [.5, .93], k: [[0, 0, 0, 1.0, .5], [50, 0, 0, 1.06, -.6]] }, crowd: [.08, .76, 4], bulb: [.1, .7, 3] },
      { a: bir, img: 'forma', cam: [[.5, .60, 1.12], [.5, .42, 1.5]], fg: { at: [.5, .10], k: [[0, 0, 0, 1, 1.6], [14, 0, 0, 1.01, -1.4], [28, 0, 0, 1.02, .9]], }, fgbox: [0, 0, 1, .52], flash: .3 },
      { a: oo, img: 'forma', cam: [[.5, .33, 1.75], [.5, .30, 2.35]], fg: { at: [.5, .10], k: [[0, 0, 0, 1.01, .9], [16, 0, 0, 1.02, -.7], [32, 0, 0, 1.03, .4], [50, 0, 0, 1.03, 0]] }, fgbox: [0, 0, 1, .52], hit: [tr - oo] },
    ],
    over: [
      { a: gol, b: rk, cls: 'big t', html: '<span class="y">GOL!</span>', y: 1110, slam: 1 },
      { a: iki, b: tor, cls: 'big t', html: '<span class="y">2018</span>', y: 440, slam: 1 }, { a: tor, b: juv, cls: 'big t', html: 'TORİNO', y: 440, slam: 1 },
      { a: isl, b: der, cls: 'tag', html: '<span>ISLIK YAĞMURU</span>', y: 420 },
      { a: rov + 3, b: g2, cls: 'mid t', html: '<span class="y">RÖVEŞATA!</span>', y: 1345, slam: 1 }, { a: g2, b: is2, cls: 'big t', html: '<span class="y">GOL!</span>', y: 1345, slam: 1 },
      { a: tr, b: TOTAL, cls: 'tag', html: '<span>TEMMUZ 2018</span>', y: 420, slam: 1 },
    ],
    sus: [[iki, juv], [rov, is2]],
    yaz: { 9: [4, '2018'] },
    music: { bpm: 126, root: 52, mode: 'minor', lead: 'brass', drums: 'four', seed: 2018, amb: .2, mute: [[rov - 12, rov + 4], [en, bir]] },
    sfx: [[0, 'whoosh', .7], [gol, 'kick', 1.3], [gol + 5, 'kukre', 1.2], [rk, 'alkis', 1], [alk, 'alkis', 1], [iki, 'boom', .9], [tor, 'stamp', .9], [juv, 'boo', .7], [juv + 8, 'islik', .5], [isl, 'islik', .8], [isl + 14, 'islik', .6], [der, 'whoosh', .7], [ron, 'riser', .6], [rov + 3, 'kick', 1.4], [rov + 5, 'whoosh', .7], [g2 + 2, 'ag', 1.2], [g2 + 2, 'kukre', 1.5], [is2, 'islik', .6], [al2, 'alkis', 1.2], [al2 + 2, 'kukre', .8], [bir, 'boom', .7], [tr, 'boom', 1], [tr + 3, 'ding', .5]],
  };
};
