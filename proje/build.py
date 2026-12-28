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
ws='''function worldState(S, f) {
  setB.visible = S.set === 'B'; setS.visible = S.set === 'S'; setJ.visible = S.set === 'J'; setC.visible = S.set === 'C';
  for (const c of clouds) c.visible = S.set === 'B' || S.set === 'S';
  tram.visible = !!S.tram; if (S.tram) tram.position.set(S.tram.x, 0.03 * Math.abs(Math.sin(f * 0.5)), -1.7);
  ferry.visible = !!S.ferry; if (S.ferry) { ferry.position.set(S.ferry.x, WATER + 0.12 * Math.sin(f * 0.08), S.ferry.z); ferry.rotation.set(0.02 * Math.sin(f * 0.07), S.ferry.r, 0.012 * Math.sin(f * 0.09)); }
  stall.visible = !!S.stall; if (S.stall) { stall.position.y = S.stall.y; stall.scale.set(2 - S.stall.sq, S.stall.sq, 1); }
  desk.visible = S.desk; desk.position.set(0.78, 0, 0.55);
  clockHands[0].rotation.z = -S.hands[0]; clockHands[1].rotation.z = -S.hands[1];
  waterU.t.value = f / 30;
}

'''
world=open('web/world_part.js',encoding='utf-8').read()
open('web/main.js','w',encoding='utf-8').write(head+world+'\n'+clouds+mid+ws+rest)
open('web/toon.js','w',encoding='utf-8').write(open('web/toonbase.js',encoding='utf-8').read()+open('web/cast.js',encoding='utf-8').read())
