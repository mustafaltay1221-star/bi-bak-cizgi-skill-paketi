"""Original synthesized music (hijaz mood) + effects, then a fixed-level mix under voice.mp3."""
import numpy as np, subprocess, wave
SR=48000; N=int(1035/30*SR); DUR=N/SR; rng=np.random.default_rng(5); F=lambda f:f/30
def filt(x,lo=None,hi=None):
    X=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/SR)
    if hi: X*=1/(1+(f/hi)**4)
    if lo: X*=1-1/(1+(f/lo)**4)
    return np.fft.irfft(X,len(x))
T=lambda d:np.arange(int(d*SR))/SR
noise=lambda d:rng.standard_normal(int(d*SR))
def put(b,s,t,g=1.):
    i=int(t*SR); j=min(N,i+len(s))
    if 0<=i<j: b[i:j]+=s[:j-i]*g
mf=lambda m:440*2**((m-69)/12)
def pizz(m,d=.4):
    t=T(d); f=mf(m); return sum(np.sin(2*np.pi*f*k*t)*np.exp(-t*(7+3*k))/k**1.2 for k in range(1,8))*np.minimum(1,t/.003)
def clar(m,d):
    t=T(d); f=mf(m)*(1+.004*np.sin(2*np.pi*5.2*t)*np.minimum(1,t/.25)); ph=2*np.pi*np.cumsum(f)/SR
    s=sum(np.sin(k*ph)/k**1.5 for k in (1,3,5,7)); return s*np.minimum(1,t/.03)*np.clip((d-t)/.06,0,1)
def dum(): t=T(.32); return np.sin(2*np.pi*np.cumsum(72+60*np.exp(-t*35))/SR)*np.exp(-t*12)
def tek(): t=T(.12); return filt(noise(.12),1800,7000)*np.exp(-t*45)*.8+np.sin(2*np.pi*620*t)*np.exp(-t*50)*.4
music=np.zeros(N); b=60/112; bar=b*4
roots=[50,50,55,50,48,50,51,50]  # D D G D C D Eb D
chords={50:(62,66,69),55:(62,67,70),48:(60,64,67),51:(63,67,70)}
mel=[[(0,74,1),(1,75,.5),(1.5,74,.5),(2,70,1),(3,69,1)],[(0,66,1),(1,67,.5),(1.5,69,.5),(2,69,2)],[(0,70,.5),(.5,72,.5),(1,74,1),(2,72,.5),(2.5,70,.5),(3,69,1)],[(0,69,.5),(.5,67,.5),(1,66,1),(2,62,2)]]
def band(t0,t1,lead=True):
    n=0;t=t0
    while t<t1-.02:
        r=roots[n%8]; c=chords[r]
        for k,x in enumerate("D-T-D-T-" if n%2 else "D-TTD-T-"):
            tt=t+k*b/2
            if tt>=t1: break
            if x=="D": put(music,dum(),tt,.75)
            if x=="T": put(music,tek(),tt,.30)
            if k%2==0: put(music,pizz(r-12 if k%4==0 else r-5,.5),tt,.5)
            else:
                for m in c: put(music,pizz(m,.25),tt,.13)
        if lead:
            for s,m,d in mel[n%4]:
                if t+s*b<t1: put(music,clar(m,min(d*b*.92,t1-t-s*b)),t+s*b,.16)
        n+=1;t+=bar
band(0,F(811)); band(F(884),F(1000)); i=int(F(811)*SR); music[i:i+int(.05*SR)]*=np.linspace(1,0,int(.05*SR)); music[i+int(.05*SR):int(F(884)*SR)]=0
t=T(F(884-816)); put(music,(np.sin(2*np.pi*73.4*t)+.5*np.sin(2*np.pi*77.8*t))*np.minimum(1,t/.4)*np.clip((t[-1]-t)/.3,0,1),F(816),.22)
for k,(dt,m) in enumerate([(0,62),(b/2,66),(b,69)]): put(music,clar(m+12,.22),F(1000)+dt,.16)
for m in (38,50,62,66,69,74): put(music,pizz(m,1.),F(1017),.5)
put(music,dum(),F(1017),.9)
sfx=np.zeros(N)
def whoosh(d=.45): t=T(d); return filt(noise(d),200,1800)*np.sin(np.pi*t/d)**2*1.4
def stamp(): t=T(.35); return np.sin(2*np.pi*np.cumsum(60+110*np.exp(-t*40))/SR)*np.exp(-t*13)*1.3+filt(noise(.35),300,2500)*np.exp(-t*45)
def coin(): t=T(.4); f=rng.choice([2350,2640,2960]); return (np.sin(2*np.pi*f*t)+.6*np.sin(2*np.pi*f*1.52*t))*np.exp(-t*13)*.5
def pop(): t=T(.12); return np.sin(2*np.pi*np.cumsum(350+5000*t)/SR)*np.exp(-t*28)
def bell(f=1760): t=T(1.); return sum(np.sin(2*np.pi*f*k*t)*np.exp(-t*(4+2*j)) for j,k in enumerate((1,2,3.01)))*.4
def gull():
    o=[]
    for d in (.28,.2,.17): t=T(d); o+= [filt(np.sign(np.sin(2*np.pi*np.cumsum(1150+500*np.sin(np.pi*t/d))/SR)),700,3200)*np.sin(np.pi*t/d)*.5,np.zeros(int(.07*SR))]
    return np.concatenate(o)
def horn(d=.9): t=T(d); return filt(sum(np.sign(np.sin(2*np.pi*f*t)) for f in (147,185)),None,700)*np.minimum(1,t/.08)*np.clip((d-t)/.2,0,1)*.6
def whistle(d=.75): t=T(d); return np.sin(2*np.pi*np.cumsum(2700+160*np.sign(np.sin(2*np.pi*32*t)))/SR)*np.minimum(1,t/.02)*np.clip((d-t)/.08,0,1)*.6
def tick(): t=T(.05); return filt(noise(.05),2000,8000)*np.exp(-t*120)*1.5
def scratch(): t=T(.4); return filt(noise(.4)*(.4+.6*np.abs(np.sin(2*np.pi*9*t*(1+t)))),700,4500)*np.exp(-t*5)*1.6
def clang(): t=T(1.2); return sum(np.sin(2*np.pi*f*t)*np.exp(-t*k) for f,k in ((210,5),(543,6),(987,8),(1630,10)))*.45+stamp_pad(1.2)
def stamp_pad(d): s=np.zeros(int(d*SR)); x=stamp(); s[:len(x)]=x; return s
def chalk(d): t=T(d); return filt(noise(d),2500,7000)*(np.sin(2*np.pi*4.5*t)>.1)*.5
def rustle(): t=T(.25); return filt(noise(.25),2500,9000)*np.sin(np.pi*t/.25)*.7
def water(d): t=T(d); return filt(noise(d),200,1100)*(.6+.4*np.sin(2*np.pi*.5*t))*np.minimum(1,t/.3)*np.clip((d-t)/.3,0,1)*.6
P=lambda s,f,g:put(sfx,s,F(f),g)
P(whoosh(1.2),28,.5)
for f in (82,92,102): P(whoosh(.2),f-6,.4); P(stamp(),f,.8); P(pop(),f-5,.35)
P(water(2.4),122,.5); P(gull(),134,.45); P(whoosh(),119,.5)
P(bell(2100),240,.3); P(whoosh(1.),262,.5); P(whoosh(.35),303,.5); P(stamp(),314,.9); P(pop(),323,.5)
for k in range(5): P(tick(),362+k*8,.6)
P(bell(660),400,.55)
for k in range(9): P(coin(),446+k*4,.45)
P(pop(),484,.5); P(bell(2400),500,.3); P(whoosh(.4),519,.7); P(bell(2640),542,.35)
P(bell(1980),604,.35); P(whoosh(.2),622,.5); P(stamp(),628,1.1)
for f in (672,677): P(bell(1500),f-8,.35)
P(stamp(),680,1.); P(horn(),699,.4); P(stamp(),706,1.); P(whoosh(.3),724,.5); P(stamp(),733,1.)
for k in range(5): P(tick(),776+k*6,.7)
P(scratch(),811,.7); P(whistle(),814,.42); P(clang(),848,.7); P(bell(2093),880,.55)
P(whoosh(.35),903,.5); P(bell(2350),917,.35); P(chalk(1.5),944,.4)
for k in range(6): P(rustle(),1006+k*3,.5)
P(coin(),1017,.5); P(gull(),1021,.2)
raw=subprocess.run(["ffmpeg","-v","error","-i","voice.mp3","-ac","1","-ar",str(SR),"-f","f32le","-"],capture_output=True,check=True).stdout
v=np.frombuffer(raw,np.float32).astype(float); voice=np.zeros(N); voice[:min(N,len(v))]=v[:N]
def grms(x):
    w=int(.05*SR); r=np.sqrt(np.mean(x[:len(x)//w*w].reshape(-1,w)**2,1)); return np.sqrt(np.mean(r[r>r.max()*.1]**2))
MUS=-10; vr=grms(voice); music*=vr*10**(MUS/20)/grms(music); sfx*=vr*.5/grms(sfx); cap=.7*np.abs(voice).max(); sfx=cap*np.tanh(sfx/cap)
db=lambda x:20*np.log10(x/vr); print(f"music {db(grms(music)):.1f} dB, sfx {db(grms(sfx)):.1f} dB vs voice; sfx peak/voice peak {np.abs(sfx).max()/np.abs(voice).max():.2f}")
mix=voice+music+sfx; mix[-int(.05*SR):]*=np.linspace(1,0,int(.05*SR)); mix*=.8/np.abs(mix).max()
with wave.open("mix_raw.wav","wb") as w: w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((mix*32767).astype(np.int16).tobytes())
