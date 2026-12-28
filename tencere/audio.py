"""Original synthesized music (jolly sea-march, D minor/F) + effects, then a fixed-level mix under voice.mp3."""
import numpy as np, subprocess, wave
SR=48000; N=int(980/30*SR); DUR=N/SR; rng=np.random.default_rng(5); F=lambda f:f/30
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
roots=[50,50,53,48,50,55,45,50]  # Dm Dm F C Dm Gm A Dm
chords={50:(62,65,69),53:(60,65,69),48:(60,64,67),55:(62,67,70),45:(61,64,69)}
mel=[[(0,74,.5),(.5,74,.5),(1,77,1),(2,76,.5),(2.5,74,.5),(3,69,1)],[(0,74,.5),(.5,76,.5),(1,77,.5),(1.5,76,.5),(2,74,2)],[(0,77,1),(1,81,.5),(1.5,79,.5),(2,77,.5),(2.5,76,.5),(3,77,1)],[(0,76,.5),(.5,79,.5),(1,76,.5),(1.5,72,.5),(2,72,2)],[(0,74,.5),(.5,74,.5),(1,77,1),(2,76,.5),(2.5,74,.5),(3,69,1)],[(0,70,.5),(.5,74,.5),(1,79,1),(2,77,.5),(2.5,74,.5),(3,70,1)],[(0,76,.5),(.5,73,.5),(1,69,.5),(1.5,73,.5),(2,76,2)],[(0,74,1),(1,69,1),(2,74,2)]]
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
            for s,m,d in mel[n%8]:
                if t+s*b<t1: put(music,clar(m,min(d*b*.92,t1-t-s*b)),t+s*b,.16)
        n+=1;t+=bar
def fade(t0,t1): i,j=int(t0*SR),int(t1*SR); k=min(int(.05*SR),j-i); music[i:i+k]*=np.linspace(1,0,k); music[i+k:j]=0
band(0,F(413)); 
t=T(F(516-413)); put(music,(np.sin(2*np.pi*73.4*t)+.5*np.sin(2*np.pi*77.8*t)+.25*np.sin(2*np.pi*146.8*t))*np.minimum(1,t/.5)*np.clip((t[-1]-t)/.08,0,1),F(413),.26)  # mist: drone + heartbeat
for k in range(7): put(music,dum(),F(422+k*14),.55)
for k in range(8): put(music,pizz(62+k,.2),F(497)+k*.075,.22)  # fuse climb
t=T(F(700-547)); put(music,sum(np.sin(2*np.pi*mf(m)*t)*(1+.3*np.sin(2*np.pi*6*t+m)) for m in (62,65,69))*np.minimum(1,t/.4)*np.clip((t[-1]-t)/.2,0,1),F(547),.06)  # floating ball
for k in range(10): put(music,pizz((74,77,81,77)[k%4],.6),F(552+k*14),.22)
band(F(816),F(905)); 
for k in range(8): put(music,tek(),F(908)+k*.14,.12+.03*k)  # drum roll before the reveal
for m in (38,50,57,62,65,69,74): put(music,pizz(m,1.1),F(948),.5)
put(music,dum(),F(948),.9)
for k,(d,m) in enumerate([(0,74),(.18,77),(.36,81),(.6,86)]): put(music,clar(m,.3 if k<3 else .42),F(948)+d,.17)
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
def boom(): t=T(1.1); return np.sin(2*np.pi*np.cumsum(38+120*np.exp(-t*18))/SR)*np.exp(-t*4.5)*1.6+filt(noise(1.1),60,1600)*np.exp(-t*6)*1.3
def splash(d=.7): t=T(d); return filt(noise(d),500,4500)*np.minimum(1,t/.02)*np.exp(-t*6)*1.3
def bubble(): t=T(.09); return np.sin(2*np.pi*np.cumsum(260+2600*t)/SR)*np.sin(np.pi*t/.09)*.5
def fuse(d): t=T(d); return filt(noise(d),3500,9500)*(.6+.4*np.abs(np.sin(2*np.pi*17*t)))*.5
def fly(d): t=T(d); return np.sin(2*np.pi*np.cumsum(1500-420*t/d+25*np.sin(2*np.pi*7*t))/SR)*np.sin(np.pi*t/d)**.6*.35
def splat(): t=T(.22); return filt(noise(.22),150,1500)*np.exp(-t*22)*1.6
for f in range(6,100,9): P(bubble(),f+int(rng.integers(0,4)),.45)
P(fly(.75),104,.4); P(clang(),127,.95); P(splash(),128,.8); P(whoosh(.4),146,.5)
P(water(2.2),150,.5); P(gull(),158,.4); P(whoosh(.2),191,.4); P(stamp(),197,.9)
P(water(3.),220,.4); P(whoosh(.5),274,.6); P(stamp(),290,1.1); P(splash(.5),291,.4); P(gull(),300,.3)
P(stamp(),344,1.); P(stamp(),356,1.15); P(clang(),356,.2)
P(water(1.5),368,.6); P(horn(.8),372,.35); P(gull(),392,.25)
P(water(2.6),413,.4); P(bell(990),424,.25); P(bell(990),440,.2); P(bell(660),476,.4)
P(fuse(F(18)),497,.7); P(boom(),516,1.5)
P(whoosh(.8),545,.5); P(fly(F(110)),547,.4); P(gull(),570,.35); P(pop(),622,.5)
for f in range(662,690,8): P(bubble(),f,.45)
P(fly(.5),692,.6); P(clang(),708,1.15); P(boom(),708,.5); P(splash(.9),709,.9)
P(whoosh(1.),738,.35)
for f in (770,773,777,783): P(splat(),f,.9)
P(whoosh(.35),780,.5); P(clang(),790,1.); P(bell(880),791,.5)
for k in range(5): P(rustle(),820+k*11,.6)
P(gull(),850,.3)
for f in (900,907,914): P(pop(),f,.5)
P(whoosh(.45),943,.8); P(bell(2093),950,.45); P(bell(2637),957,.35)
raw=subprocess.run(["ffmpeg","-v","error","-i","voice.mp3","-ac","1","-ar",str(SR),"-f","f32le","-"],capture_output=True,check=True).stdout
v=np.frombuffer(raw,np.float32).astype(float); voice=np.zeros(N); voice[:min(N,len(v))]=v[:N]
def grms(x):
    w=int(.05*SR); r=np.sqrt(np.mean(x[:len(x)//w*w].reshape(-1,w)**2,1)); return np.sqrt(np.mean(r[r>r.max()*.1]**2))
MUS=-10; vr=grms(voice); music*=vr*10**(MUS/20)/grms(music); sfx*=vr*.5/grms(sfx); cap=.7*np.abs(voice).max(); sfx=cap*np.tanh(sfx/cap)
db=lambda x:20*np.log10(x/vr); print(f"music {db(grms(music)):.1f} dB, sfx {db(grms(sfx)):.1f} dB vs voice; sfx peak/voice peak {np.abs(sfx).max()/np.abs(voice).max():.2f}")
mix=voice+music+sfx; mix[-int(.05*SR):]*=np.linspace(1,0,int(.05*SR)); mix*=.8/np.abs(mix).max()
with wave.open("mix_raw.wav","wb") as w: w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((mix*32767).astype(np.int16).tobytes())
