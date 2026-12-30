#!/usr/bin/env python3
"""Synthesized music + effects + fixed-level mix under the narration:  python3 ses.py <slug>   -> videolar/<slug>/mix_raw.wav
Tempo, key, lead instrument, drum pattern and tune seed come from story.js (music), effects from its sfx table."""
import numpy as np, subprocess, wave, json, sys, os
os.chdir(os.path.dirname(os.path.abspath(__file__))); slug=sys.argv[1]; D=f"videolar/{slug}/"
I=json.loads(subprocess.run(["node","bilgi.mjs",slug,"ses"],capture_output=True,text=True,check=True).stdout); M=I["music"]
SR=48000; N=int(I["total"]/30*SR); DUR=N/SR; rng=np.random.default_rng(M["seed"]); F=lambda f:f/30; sin=np.sin; pi=np.pi
def filt(x,lo=None,hi=None):
    X=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/SR)
    if hi: X*=1/(1+(f/hi)**4)
    if lo: X*=1-1/(1+(f/lo)**4)
    return np.fft.irfft(X,len(x))
T=lambda d:np.arange(int(d*SR))/SR
noise=lambda d:rng.standard_normal(int(d*SR))
sweep=lambda fr:sin(2*pi*np.cumsum(fr)/SR)
def put(b,s,t,g=1.):
    i=int(t*SR); j=min(N,i+len(s))
    if 0<=i<j: b[i:j]+=s[:j-i]*g
mf=lambda m:440*2**((m-69)/12)
# ---------- instruments ----------
def pizz(m,d=.4): t=T(d); f=mf(m); return sum(sin(2*pi*f*k*t)*np.exp(-t*(7+3*k))/k**1.2 for k in range(1,8))*np.minimum(1,t/.003)
def marimba(m,d=.4): t=T(max(d,.35)); f=mf(m); return (sin(2*pi*f*t)*np.exp(-t*8)+.35*sin(2*pi*f*3.93*t)*np.exp(-t*24)+.1*sin(2*pi*f*9.2*t)*np.exp(-t*50))*1.2
def reed(m,d): t=T(d); f=mf(m)*(1+.004*sin(2*pi*5.2*t)*np.minimum(1,t/.25)); ph=2*pi*np.cumsum(f)/SR; return sum(sin(k*ph)/k**1.5 for k in (1,3,5,7))*np.minimum(1,t/.03)*np.clip((d-t)/.06,0,1)
def acc(m,d): t=T(d); return sum(sum(sin(2*pi*mf(m)*q*k*t)/k for k in range(1,7)) for q in (1,1.006))*.4*np.minimum(1,t/.03)*np.clip((d-t)/.05,0,1)
def chip(m,d): t=T(d); return np.sign(sin(2*pi*mf(m)*t)-.35)*.45*np.exp(-t*3)*np.clip((d-t)/.02,0,1)
def brass(m,d): t=T(d); f=mf(m); return sum(sin(2*pi*f*k*t)*np.exp(-k*.35*(1+2*np.exp(-t*20)))for k in range(1,9))*np.minimum(1,t/.025)*np.clip((d-t)/.05,0,1)
def flute(m,d): t=T(d); f=mf(m)*(1+.006*sin(2*pi*5*t)*np.minimum(1,t/.2)); ph=2*pi*np.cumsum(f)/SR; return (sin(ph)+.25*sin(2*ph)+.03*noise(d)[:len(t)])*np.minimum(1,t/.05)*np.clip((d-t)/.07,0,1)
def bellp(m,d=.8): t=T(max(d,.7)); f=mf(m); return sum(sin(2*pi*f*k*t)*np.exp(-t*(5+2*j))/(j+1) for j,k in enumerate((1,2,3.01)))
LEAD=dict(marimba=marimba,reed=reed,accordion=acc,chip=chip,brass=brass,flute=flute,bell=bellp,pizz=pizz)[M["lead"]]
def dum(): t=T(.3); return sweep(72+60*np.exp(-t*35))*np.exp(-t*12)
def tek(): t=T(.12); return filt(noise(.12),1800,7000)*np.exp(-t*45)*.8+sin(2*pi*620*t)*np.exp(-t*50)*.4
def hat(): t=T(.05); return filt(noise(.05),6000)*np.exp(-t*90)*.8
def snare(): t=T(.18); return filt(noise(.18),900,8000)*np.exp(-t*22)+sin(2*pi*190*t)*np.exp(-t*30)*.6
def clap(): t=T(.16); return filt(noise(.16),1000,5000)*(np.exp(-t*40)+.7*np.exp(-np.abs(t-.02)*90))
def shaker(): t=T(.07); return filt(noise(.07),4500)*sin(pi*t/.07)*.6
# ---------- tune ----------
SC=dict(major=[0,2,4,5,7,9,11],minor=[0,2,3,5,7,8,10],hijaz=[0,1,4,5,7,8,10],dorian=[0,2,3,5,7,9,10],mixo=[0,2,4,5,7,9,10],penta=[0,2,4,7,9,12,14])[M["mode"]]
PR=M.get("prog") or ([0,3,4,0,5,3,4,0] if M["mode"] in("major","mixo") else [0,0,5,4,0,3,4,0])
deg=lambda k:M["root"]+SC[k%7]+12*(k//7)
b=60/M["bpm"]; bar=4*b; DR=dict(shuffle=("D-T-D-T-","D--TD-T-"),march=("D-T-D-TT","D-T-DTT-"),swing=("D-THD-TH","D-THDDTH"),chip=("D-H-S-H-","D-HDS-HH"),four=("D-H-S-H-","D-H-S-HS"),folk=("D-SSD-S-","DDSSD-S-"),surf=("D-S-DDS-","D-S-DDSS"),clapg=("D-C-DDC-","D-C-D-CC"),soft=("S---S-S-","S---S---"))[M["drums"]]
kit=dict(D=(dum,.7),T=(tek,.3),H=(hat,.2),S=(snare if M["drums"] in("chip","four","surf","march") else shaker,.28),C=(clap,.3)); sw=.33*b/2 if M["drums"] in("shuffle","swing") else 0
music=np.zeros(N); nb=int(DUR/bar)+1
motif=[]                                    # two 1-bar rhythms, answered with new notes
for q in range(2):
    s,r=0,[]
    while s<4: d=float(rng.choice([.5,.5,1,1,1.5])); d=min(d,4-s); r.append((s,d)); s+=d
    motif.append(r)
prev=4
for n in range(nb):
    c=PR[n%8]; t0=n*bar; tr=[deg(c),deg(c+2),deg(c+4)]
    for k,x in enumerate(DR[n%2]):
        tt=t0+k*b/2+(sw if k%2 else 0)
        if x in kit: put(music,kit[x][0](),tt,kit[x][1])
        if k%2==0: put(music,pizz(deg(c)-(24 if k%4==0 else 17),.5),tt,.55)
        else:
            for m in tr: put(music,(chip(m,.09)*.5 if M["lead"]=="chip" else pizz(m,.25)),tt,.13)
    if n%8!=7 or True:
        for s,d in motif[n%2]:
            if s in(0,2): o=[c,c+2,c+4,c+7]; k=min(o,key=lambda z:abs(z-prev)+rng.random()*2.5)
            else: k=prev+int(rng.choice([-1,1,1,-2,2]))
            k=max(0,min(10,k)); prev=k; m=deg(k)+(12 if M["root"]<60 else 0)
            put(music,LEAD(m,d*b*.9),t0+s*b+(sw if s%1 else 0),.17)
for a,e in M.get("mute",[]):                # drop-outs under key moments, short ramps
    i,j=int(F(a)*SR),min(N,int(F(e)*SR)); k=int(.06*SR); music[i:i+k]*=np.linspace(1,.12,k); music[i+k:j]*=.12
z=int(1.1*SR); music[-z:]*=np.linspace(1,0,z)**.7
# ---------- effects ----------
def env(t,d,a=.02,r=.1): return np.minimum(1,t/a)*np.clip((d-t)/r,0,1)
def pad(s,d): o=np.zeros(max(int(d*SR),len(s))); o[:len(s)]=s; return o
X={}
def fx(f): X[f.__name__]=f; return f
@fx
def whoosh(d=.45): t=T(d); return filt(noise(d),200,1800)*sin(pi*t/d)**2*1.4
@fx
def stamp(): t=T(.35); return sweep(60+110*np.exp(-t*40))*np.exp(-t*13)*1.3+filt(noise(.35),300,2500)*np.exp(-t*45)
@fx
def pop(): t=T(.12); return sweep(350+5000*t)*np.exp(-t*28)
@fx
def ding(f=1760): t=T(1.); return sum(sin(2*pi*f*k*t)*np.exp(-t*(4+2*j)) for j,k in enumerate((1,2,3.01)))*.4
@fx
def clang(): t=T(1.1); return sum(sin(2*pi*f*t)*np.exp(-t*k) for f,k in ((410,6),(743,7),(1187,9),(1830,11)))*.4+pad(stamp(),1.1)*.6
@fx
def chop(): t=T(.3); return pad(stamp(),.3)[:len(t)]+filt(noise(.3),2500,9000)*np.exp(-t*60)*1.4
@fx
def crash(): t=T(.8); return sum(pad(np.concatenate([np.zeros(int(o*SR)),tek()*1.2]),.8)[:len(t)] for o in (0,.05,.11,.2,.28,.4))+filt(noise(.8),200,3000)*np.exp(-t*7)*.8
@fx
def boom(): t=T(1.); return sweep(38+120*np.exp(-t*18))*np.exp(-t*4.5)*1.6+filt(noise(1.),60,1600)*np.exp(-t*6)*1.2
@fx
def puff(): t=T(.6); return filt(noise(.6),150,1300)*np.minimum(1,t/.04)*np.exp(-t*7)*1.4
@fx
def sizzle(): t=T(.8); return filt(noise(.8),3500,10000)*env(t,.8,.05,.4)*(.6+.4*rng.random(len(t)))*.6
@fx
def splash(d=.6): t=T(d); return filt(noise(d),500,4500)*np.minimum(1,t/.02)*np.exp(-t*7)*1.3
@fx
def drip(): t=T(.14); return sweep(1500-900*np.exp(-t*30)+600*t/.14)*np.exp(-t*30)*.7
@fx
def bubble(): return np.concatenate([np.concatenate([sweep(260+k*60+2600*T(.09))*sin(pi*T(.09)/.09)*.5,np.zeros(int(.05*SR))]) for k in range(3)])
@fx
def fire(): t=T(1.4); return filt(noise(1.4),200,2500)*(.5+.5*np.abs(sin(2*pi*7*t+sin(19*t))))*env(t,1.4,.2,.5)*.8
@fx
def tick(): t=T(.05); return filt(noise(.05),2000,8000)*np.exp(-t*120)*1.5
@fx
def whistle(): t=T(.7); return sweep(2700+160*np.sign(sin(2*pi*32*t)))*env(t,.7,.02,.08)*.6
@fx
def cheer(): t=T(1.8); return filt(noise(1.8),400,2600)*env(t,1.8,.3,.8)*(.7+.3*sin(2*pi*3*t))*.8
@fx
def boo(): t=T(1.2); return sum(np.sign(sin(2*pi*f*t*(1-.06*t))) for f in (131,147,156,170))*env(t,1.2,.15,.4)*.2
@fx
def engine(): t=T(1.6); return filt(np.sign(sin(2*pi*np.cumsum(46+10*sin(2*pi*.8*t))/SR))+.4*noise(1.6),40,520)*env(t,1.6,.2,.4)*.9
@fx
def oldcar(): t=T(1.6); return filt(noise(1.6),80,900)*(sin(2*pi*9*t)>.3)*env(t,1.6,.1,.3)*1.4
@fx
def brake(): t=T(.6); return (sweep(1900-500*t)+.6*sweep(2400-700*t))*env(t,.6,.03,.2)*.35
@fx
def horn(): t=T(.5); return filt(sum(np.sign(sin(2*pi*f*t)) for f in (392,494)),None,2200)*env(t,.5,.02,.06)*.4
@fx
def honk(): t=T(.22); return filt(np.sign(sin(2*pi*np.cumsum(300-300*t)/SR)),150,1200)*env(t,.22,.01,.06)*.6
@fx
def emu(): return np.concatenate([sweep(np.full(int(.13*SR),82-5*k))*env(T(.13),.13,.01,.05)*1.3 for k in range(3)])
@fx
def run(): return np.concatenate([np.concatenate([filt(dum()[:int(.07*SR)],None,900),np.zeros(int(.045*SR))]) for _ in range(9)])
@fx
def gun(): return np.concatenate([np.concatenate([(filt(noise(.05),300,5000)*np.exp(-T(.05)*60))*1.6,np.zeros(int(.04*SR))]) for _ in range(9)])
@fx
def jam(): return np.concatenate([tek(),np.zeros(int(.05*SR)),clang()[:int(.25*SR)]*.6,np.zeros(int(.04*SR)),tick(),tick()])
@fx
def yawn(): t=T(1.1); f=230+130*sin(pi*np.minimum(1,t/.8))**2-60*t; ph=2*pi*np.cumsum(f)/SR; return filt(sum(sin(k*ph)/k for k in range(1,9)),200,1200)*env(t,1.1,.2,.45)*.6
@fx
def buzz(): t=T(.6); return np.sign(sin(2*pi*110*t))*env(t,.6,.01,.05)*.35
@fx
def glitch(): return np.concatenate([np.sign(sin(2*pi*f*T(.035)))*.4 for f in rng.choice([110,440,90,1300,220,660],12)])
@fx
def scan(): t=T(.5); return sweep(400+2600*t)*env(t,.5,.02,.15)*.35
@fx
def coin8(): return np.concatenate([chip(83,.07),chip(88,.3)])*1.1
@fx
def waka(): return np.concatenate([np.sign(sweep(300+500*np.abs(sin(2*pi*T(.3)/.3))))*.3])
@fx
def lose8(): t=T(1.1); return np.sign(sweep(900-650*t+120*sin(2*pi*9*t)))*env(t,1.1,.01,.2)*.32
@fx
def ghost(): t=T(.9); return sweep(520+160*sin(2*pi*2.4*t))*env(t,.9,.1,.3)*.5
@fx
def pluck(): return pizz(76,.4)*.8
@fx
def riser(): t=T(.9); return filt(noise(.9),600,4000)*(t/.9)**2*.8+sweep(300+900*t*t)*(t/.9)**2*.3
@fx
def cat(): t=T(.6); f=520+260*sin(pi*t/.6); ph=2*pi*np.cumsum(f)/SR; return filt(sum(sin(k*ph)/k for k in range(1,7)),400,3000)*env(t,.6,.05,.2)*.5
@fx
def hiss(): t=T(.7); return filt(noise(.7),2800,9000)*env(t,.7,.03,.4)*.8
@fx
def shiver(): t=T(.8); return filt(noise(.8),1500,6000)*(sin(2*pi*22*t)>0)*env(t,.8,.05,.2)*.5
@fx
def wind(): t=T(2.); return filt(noise(2.),150,900)*env(t,2.,.5,.8)*.7
@fx
def mower(): t=T(2.); return filt(np.sign(sin(2*pi*83*t+2*sin(2*pi*5*t)))+.5*noise(2.),60,1100)*env(t,2.,.3,.5)*.55
@fx
def kick(): t=T(.2); return sweep(90+140*np.exp(-t*50))*np.exp(-t*20)*1.4+filt(noise(.2),800,3000)*np.exp(-t*70)
@fx
def jet(): t=T(2.); return filt(noise(2.),200,2400)*env(t,2.,.5,.8)*.6+sweep(np.full(len(t),900.))*env(t,2.,.5,.8)*.05
@fx
def creak(): t=T(.5); return filt(np.sign(sweep(70+60*sin(2*pi*2*t))),500,3000)*env(t,.5,.05,.1)*.6
@fx
def drumroll(): return np.concatenate([snare()[:int(.055*SR)]*(.4+.05*k) for k in range(14)])
@fx
def fanfare(): return np.concatenate([brass(m,d) for m,d in((67,.13),(67,.13),(72,.35))])*.6
@fx
def fly(): t=T(.8); return filt(np.sign(sin(2*pi*np.cumsum(190+30*sin(2*pi*3*t))/SR)),200,2500)*env(t,.8,.1,.2)*.3
@fx
def bite(): t=T(.16); return filt(noise(.16),900,6000)*np.exp(-t*30)*1.8
@fx
def bell(): return ding(990)
@fx
def kukre(): t=T(2.6); return (filt(noise(2.6),350,2200)*(.8+.2*sin(2*pi*3.1*t))+.7*filt(noise(2.6),120,700))*np.minimum(1,t/.12)*np.exp(-t*1.1)*np.clip((2.6-t)/.5,0,1)*1.1
@fx
def ag(): t=T(.5); return filt(noise(.5),1400,7000)*np.exp(-t*11)*np.minimum(1,t/.01)*(.7+.3*sin(2*pi*31*t))*1.1+pad(stamp(),.5)[:len(t)]*.5
@fx
def alkis():
    o=np.zeros(int(1.8*SR))
    for _ in range(170): c=filt(noise(.05),float(rng.uniform(700,1300)),float(rng.uniform(2800,5200)))*np.exp(-T(.05)*95); i=int(rng.uniform(0,1.72)*SR); o[i:i+len(c)]+=c[:len(o)-i]*float(rng.uniform(.25,.9))
    return o*env(T(1.8),1.8,.12,.5)
@fx
def islik(): t=T(.9); return sum(sweep(f*(1+.10*sin(pi*np.clip((t-d)/.6,0,1))+.006*sin(2*pi*27*t)))*env(np.maximum(0,t-d),.6,.05,.12)*(t>d) for f,d in ((2150,0.),(2520,.12),(2870,.22)))*.22
@fx
def kalp(): t=T(.6); q=sweep(52+40*np.exp(-t*30))*np.exp(-t*14); return q*1.5+np.concatenate([np.zeros(int(.2*SR)),q])[:len(q)]*1.1
@fx
def uf(): t=T(1.4); return filt(noise(1.4),200,900)*env(t,1.4,.25,.8)*1.2
sfx=np.zeros(N)
for f,name,g in I["sfx"]: put(sfx,X[name](),F(f),g)
# ---------- mix ----------
raw=subprocess.run(["ffmpeg","-v","error","-i",D+"voice.mp3","-ac","1","-ar",str(SR),"-f","f32le","-"],capture_output=True,check=True).stdout
v=np.frombuffer(raw,np.float32).astype(float); voice=np.zeros(N); voice[:min(N,len(v))]=v[:N]
def grms(x):
    w=int(.05*SR); r=np.sqrt(np.mean(x[:len(x)//w*w].reshape(-1,w)**2,1)); return np.sqrt(np.mean(r[r>r.max()*.1]**2))
vr=grms(voice); music*=vr*10**(-11/20)/grms(music); sfx*=vr*.46/grms(sfx); cap=.65*np.abs(voice).max(); sfx=cap*np.tanh(sfx/cap); mc=.5*np.abs(voice).max(); music=mc*np.tanh(music/mc)
db=lambda x:20*np.log10(x/vr); print(f"{slug}: {DUR:.2f} s, music {db(grms(music)):.1f} dB, sfx {db(grms(sfx)):.1f} dB vs voice; sfx peak/voice peak {np.abs(sfx).max()/np.abs(voice).max():.2f}")
if M.get("amb"):                             # stadium murmur under everything
    t=np.arange(N)/SR; a=filt(rng.standard_normal(N),180,1500)*(1+.25*sin(2*pi*.31*t)+.18*sin(2*pi*.83*t+1)); music=music+a*vr*M["amb"]/grms(a)
mix=voice+music+sfx; k=int(.05*SR); mix[-k:]*=np.linspace(1,0,k); mix*=.8/np.abs(mix).max()
with wave.open(D+"mix_raw.wav","wb") as w: w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((mix*32767).astype(np.int16).tobytes())
