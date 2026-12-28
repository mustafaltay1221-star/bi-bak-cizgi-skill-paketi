import re
K='../temel/kit/engine/main.js'
s=open(K,encoding='utf-8').read()
head=s[:s.index('// ---------- world ----------')]
head=re.sub(r"// helmet\n.*?\n(?=\n// ---------- ink)","",head,flags=re.S)
head=re.sub(r"M\.banner = .*\n","",head)
clouds=s[s.index('// clouds: painted'):s.index('// ---------- helmet prop')]
mid=s[s.index('// ---------- cards ----------'):s.index('function worldState')]
rest=s[s.index('function drawActors'):]
rest=re.sub(r"const helmetState = .*?\n};\n","",rest,flags=re.S).replace("  helmetState(W_.helmet);\n","")
INK='if (dot(c.rgb,c.rgb) < .01) return 0.;'
assert INK in rest or INK in mid or INK in head
fix=lambda t:t.replace(INK, INK+' if (c.g > .995 && abs(c.r-.5) < .004 && abs(c.b-.5) < .004) return 0.;') # flat water/land never ink themselves
ws='''function worldState(S, f) {
  setR.visible = S.set === 'R' || S.set === 'D'; setP.visible = S.set === 'P'; setM.visible = S.set === 'M';
  for (const c of clouds) c.visible = S.set === 'R' || S.set === 'D';
  const put = (o, s) => { o.visible = !!s; if (!s) return; const bob = s.still ? 0 : 1; o.position.set(s.x, bob * 0.16 * Math.sin(f * 0.07 + s.x), s.z); o.rotation.set(bob * 0.03 * Math.sin(f * 0.06 + s.z), s.r || 0, bob * 0.012 * Math.sin(f * 0.08)); o.userData.rail.visible = !s.hero; o.userData.far.visible = !!s.hero; o.userData.sails.visible = !s.nosail && !s.hero; };
  put(louis, S.louis); put(dolf, S.dolf); put(ship3, S.ship3); put(ship4, S.ship4);
  const at = (o, s) => { o.visible = !!s; if (s) { o.position.set(...s.p); o.rotation.set(...(s.r || [0, 0, 0])); o.scale.setScalar(s.s || 1); } };
  at(pot, S.pot); at(fire, S.fire); at(ball, S.ball); at(gun, S.gun); at(barrel, S.barrel); at(barrier, S.barrier); at(board, S.board); at(cloth, S.cloth);
  potSoup.visible = !S.potEmpty; fire.children.forEach((c) => { if (c.userData.fl) c.scale.y = 1 + 0.25 * Math.sin(f * 0.7 + c.userData.fl * 2); });
  mills.forEach((m, i) => { m.rotation.z = f * 0.03 + i; }); toys.forEach((t, i) => { t.position.y = 0.97 + (S.jump || 0) * (0.1 + 0.05 * i); t.rotation.z = (S.jump || 0) * 0.3 * (i % 2 ? 1 : -1); });
  waterU.t.value = f / 30;
}

'''
world=open('web/world_part.js',encoding='utf-8').read()
open('web/main.js','w',encoding='utf-8').write(fix(head+world+'\n'+clouds+mid+ws+rest))
open('web/toon.js','w',encoding='utf-8').write(open('web/toonbase.js',encoding='utf-8').read()+open('web/cast.js',encoding='utf-8').read())
