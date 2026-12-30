#!/usr/bin/env python3
"""Photo stills -> moving shots: player, ball and stand are separate layers, plus crowd, rain, confetti, flashes, captions.
  python3 gercek/cek.py <slug> still [frames]   |   python3 gercek/cek.py <slug> film
Needs opencv + numpy; player cut-outs come from foto/maske/*.png (gercek/maske.py)."""
import cv2, numpy as np, json, subprocess, sys, os, re
from multiprocessing import Pool
H0=os.path.dirname(os.path.abspath(__file__)); os.chdir(H0+'/..'); slug=sys.argv[1]; D=f'videolar/{slug}/'
S=json.loads(subprocess.run(['node','gercek/bilgi.mjs',slug],capture_output=True,text=True,check=True).stdout)
W,H,OW,OH=1440,2560,1080,1920; cv2.setNumThreads(1); FI=cv2.INTER_LINEAR
cl=lambda x,a=0.,b=1.:max(a,min(b,x)); ease=lambda t:(lambda t:t*t*(3-2*t))(cl(t))
def kf(K,t,mode='e'):                         # key frames [frame, v1, v2 ...]
    if t<=K[0][0]: return K[0][1:]
    for p,q in zip(K,K[1:]):
        if t<=q[0]:
            u=(t-p[0])/max(1e-6,q[0]-p[0]); u=ease(u) if mode=='e' else u
            return [a+(b-a)*u for a,b in zip(p[1:],q[1:])]
    return K[-1][1:]
C={}
def pic(name):
    if name not in C:
        v,n=name.split('/') if '/' in name else (slug,name); im=cv2.imread(f'videolar/{v}/foto/{n}.jpg'); im=cv2.resize(im,(W,H),interpolation=cv2.INTER_LANCZOS4)
        im=cv2.addWeighted(im,1.35,cv2.GaussianBlur(im,(0,0),2.2),-.35,0); mp=f'videolar/{v}/foto/maske/{n}.png'
        C[name]=(im,cv2.resize(cv2.imread(mp,0),(W,H),interpolation=cv2.INTER_CUBIC) if os.path.exists(mp) else None)
    return C[name]
def plate(im,m):                              # stand without player / ball: filled from the same rows, far from the edges
    s=cv2.resize(im,(360,640),interpolation=cv2.INTER_AREA).astype(np.float32); q=(cv2.resize(m,(360,640),interpolation=cv2.INTER_AREA)>12).astype(np.uint8); k=cv2.dilate(q,np.ones((7,7)))
    ok=(1-cv2.dilate(q,np.ones((21,21)))).astype(np.float32); n=np.zeros_like(s); d=np.zeros((640,360,1),np.float32)
    for sx,sy,g in((14,4,1),(45,7,.05),(150,14,.001)): n+=cv2.GaussianBlur(s*ok[...,None],(0,0),sx,sigmaY=sy)*g; d+=cv2.GaussianBlur(ok,(0,0),sx,sigmaY=sy)[...,None]*g
    f=cv2.resize(n/np.maximum(d,1e-6),(W,H),interpolation=cv2.INTER_CUBIC); f+=cv2.resize(np.random.default_rng(1).normal(0,1.6,(H//12,W//12)).astype(np.float32),(W,H),interpolation=cv2.INTER_CUBIC)[...,None]
    a=cv2.GaussianBlur(cv2.resize(k*255,(W,H)),(0,0),7).astype(np.float32)[...,None]/255; return np.clip(im*(1-a)+f*a,0,255).astype(np.uint8)
def layers(i):
    if ('L',i) in C: return C['L',i]
    s=S['shots'][i]; im,m=pic(s['img']); fg=bl=None; bg=im; hole=np.zeros((H,W),np.uint8); m=m if s.get('fg') and m is not None else None
    if s.get('ball'):
        x,y,r=s['ball']['at']; cx,cy,R=int(x*W),int(y*H),int(r*W); c=np.zeros((H,W),np.uint8); cv2.circle(c,(cx,cy),R,255,-1,cv2.LINE_AA); q=int(R*1.35)
        P=cv2.copyMakeBorder(im,q,q,q,q,cv2.BORDER_REPLICATE)[cy:cy+2*q,cx:cx+2*q]; A=cv2.copyMakeBorder(cv2.GaussianBlur(c,(0,0),1.3),q,q,q,q,cv2.BORDER_CONSTANT)[cy:cy+2*q,cx:cx+2*q]; bl=(P,A,q)
        cv2.circle(hole,(cx,cy),int(R*1.1)+3,255,-1)
    if m is not None:
        a=m.copy(); a[hole>0]=0
        if s.get('fgbox'): x0,y0,x1,y1=s['fgbox']; z=np.zeros_like(a); z[int(y0*H):int(y1*H),int(x0*W):int(x1*W)]=1; a*=z
        fg=np.dstack([im,a]); hole=np.maximum(hole,a)
    if s.get('yama'):                         # net behind the ball: borrow the same net from beside it
        dx,dy=s['yama']; a=cv2.GaussianBlur(hole,(0,0),5)[...,None]/255.; bg=(im*(1-a)+np.roll(im,(-int(dy*H),-int(dx*W)),(0,1))*a).astype(np.uint8)
    elif hole.any(): bg=plate(im,hole)
    for k in [k for k in C if isinstance(k,tuple) and k[0]=='L']: del C[k]
    C['L',i]=(bg,fg,bl); return C['L',i]
A3=lambda *r:np.array([*r,[0,0,1]],np.float64)
def aff(cx,cy,s,rot,ox,oy): a=np.deg2rad(rot); c,n=np.cos(a)*s,np.sin(a)*s; return A3([c,-n,ox-c*cx+n*cy],[n,c,oy-n*cx-c*cy])
def cam(s,t,f):
    n=s['b']-s['a']; c=s['cam']; x,y,z=kf([[0,*c[0]],[n,*c[1]]],t,'l') if len(c[0])==3 else kf(c,t)
    z*=1+.10*np.exp(-t/2.6)*(s.get('kick',1)); rot=s.get('rot',.5)*np.sin(f*.045+s['a'])
    dx=5*np.sin(f*.11)+3*np.sin(f*.23+1); dy=5*np.sin(f*.093+2)+3*np.sin(f*.27)        # hand-held feel
    for h in s.get('hit',[]):
        d=t-h
        if d>=0: k=30*np.exp(-d/3.2); dx+=k*np.sin(d*2.4); dy+=k*np.cos(d*2.9); z*=1+.07*np.exp(-d/3.5)
    z=max(z,1.045); mx=.5/z*1.03+.004; my=.5/z*1.02+.004; x=cl(x,mx,1-mx) if mx<.5 else .5; y=cl(y,my,1-my) if my<.5 else .5
    return aff(x*W,y*H,OW/W*z,rot,OW/2+dx*.6,OH/2+dy*.6)
rs=np.random.default_rng(5); PH=rs.random((40,24,2)).astype(np.float32)*6.283; FR=(1.6+2.2*rs.random((40,24))).astype(np.float32)
GX,GY=np.meshgrid(np.arange(W,dtype=np.float32),np.arange(H,dtype=np.float32))
def crowd(bg,s,f):
    y0,y1,a=s['crowd']; t=f/30; d=np.sin(PH+(FR*6.283*t)[...,None])*a*2; d[...,0]*=.45; d=cv2.resize(d,(W,H),interpolation=cv2.INTER_CUBIC)
    k=np.clip((GY[:,:1]/H-y0)/.03,0,1)*np.clip((y1-GY[:,:1]/H)/.03,0,1); return cv2.remap(bg,GX+d[...,0]*k,GY+d[...,1]*k,FI,borderMode=cv2.BORDER_REFLECT)
def bulge(bg,s,t):                            # net gives way and swings back
    x,y,r,h=s['bulge'][:4]; d=t-h; k=(0 if d<0 else .5*np.exp(-d/5.)*np.sin(d*.8)) if len(s['bulge'])>4 else -.42 if d<0 else -.42*np.exp(-d/3.)*np.cos(d*.9)
    if abs(k)<.004: return bg
    X=GX-np.float32(x*W); Y=GY-np.float32(y*H); q=(np.clip(1-(X*X+Y*Y)/np.float32((r*W)**2),0,1)**2*np.float32(k)).astype(np.float32); return cv2.remap(bg,GX-X*q,GY-Y*q,FI,borderMode=cv2.BORDER_REFLECT)
def over(o,lay,M,al=1.):
    w=cv2.warpAffine(lay,M[:2],(OW,OH),flags=FI,borderMode=cv2.BORDER_CONSTANT,borderValue=(0,0,0,0)); a=w[...,3]; ys,xs=np.where(a.max(1)>0)[0],np.where(a.max(0)>0)[0]
    if len(ys)==0: return
    Y=slice(ys[0],ys[-1]+1); X=slice(xs[0],xs[-1]+1); q=a[Y,X,None].astype(np.float32)*(al/255); o[Y,X]=(o[Y,X]*(1-q)+w[Y,X,:3]*q).astype(np.uint8)
def ball(o,bl,s,t,M):
    P,A,q=bl; B=s['ball']; n=7 if B.get('blur',1) else 1; acc=None
    for j in range(n):
        x,y,k,rot=kf(B['k'],t-.75*j/n,'l'); 
        if k<=0: return
        m=(M@aff(q,q,k,rot,x*W,y*H))[:2]; a=cv2.warpAffine(A,m,(OW,OH),flags=FI).astype(np.float32)/255/n
        p=cv2.warpAffine(P,m,(OW,OH),flags=FI)*a[...,None]; acc=(p,a) if acc is None else (acc[0]+p,acc[1]+a)
    p,a=acc; o[:]=np.clip(o*(1-a[...,None])+p,0,255).astype(np.uint8)
# ---------- weather ----------
def rain_tex(seed,n,L,g):
    r=np.random.default_rng(seed); t=np.zeros((OH,OW),np.uint8)
    for _ in range(n): x,y,l=r.integers(-60,OW),r.integers(0,OH),int(L*(.6+.8*r.random())); cv2.line(t,(int(x),int(y)),(int(x+l*.12),int(y+l)),int(g*(.4+.6*r.random())),1,cv2.LINE_AA)
    return t
RT=[rain_tex(1,420,46,70),rain_tex(2,120,120,95)]
def rain(o,f,k):
    a=np.maximum(np.roll(RT[0],(f*61)%OH,0),np.roll(RT[1],(f*113)%OH,0)); cv2.add(o,cv2.merge([(a*k).astype(np.uint8)]*3),o)
def conf(o,f,cols,n):
    for i in range(n):
        r=np.random.default_rng(900+i); d=.5+2.4*r.random()**2; sp=(5+5*r.random())*d; x=(r.random()*1300-110+26*np.sin(f*.06+i)*d); y=(r.random()*2300+sp*f)%2300-190
        a=f*(.10+.2*r.random())+i; w,h=10*d,18*d*abs(np.sin(a*1.3))+2; c,q=np.cos(a),np.sin(a); pts=np.array([[-w,-h],[w,-h],[w,h],[-w,h]]); pts=np.array([[x+c*u-q*v,y+q*u+c*v] for u,v in pts]); col=np.array(cols[i%len(cols)])*(.55+.45*abs(np.sin(a*1.3)))
        if d>2: 
            x0,y0=int(x-70),int(y-70); 
            if x0<0 or y0<0 or x0+140>OW or y0+140>OH: continue
            R=o[y0:y0+140,x0:x0+140]; T=R.copy(); cv2.fillConvexPoly(T,((pts-[x0,y0])*16).astype(np.int32),col.tolist(),cv2.LINE_AA,4); m=np.zeros((140,140),np.uint8); cv2.fillConvexPoly(m,((pts-[x0,y0])*16).astype(np.int32),255,cv2.LINE_AA,4); m=cv2.GaussianBlur(m,(0,0),5)[...,None]/255.; R[:]=(R*(1-m)+col*m).astype(np.uint8)
        else: cv2.fillConvexPoly(o,(pts*16).astype(np.int32),col.tolist(),cv2.LINE_AA,4)
g=np.exp(-((np.arange(81)-40)**2)/18.); STAR=np.clip(np.outer(g,g)*1.3+np.outer(np.exp(-abs(np.arange(81)-40)/9.),np.exp(-((np.arange(81)-40)**2)/3.))*.7+np.outer(np.exp(-((np.arange(81)-40)**2)/3.),np.exp(-abs(np.arange(81)-40)/9.))*.7,0,1)
def bulbs(o,f,s,M):
    y0,y1,n=s['bulb']
    for j in range(3):
        r=np.random.default_rng((f-j)*7+s['a']+99)
        for _ in range(r.poisson(n)):
            p=M@[r.random()*W,(y0+(y1-y0)*r.random())*H,1]; x,y=int(p[0])-40,int(p[1])-40; k=(1,.55,.2)[j]*(.5+.5*r.random())
            if 0<=x<OW-81 and 0<=y<OH-81: R=o[y:y+81,x:x+81]; R[:]=np.clip(R+(STAR*255*k)[...,None],0,255).astype(np.uint8)
_n=np.random.default_rng(3); SM=sum(cv2.resize(_n.random((4*2**i,4*2**i)).astype(np.float32),(1024,1024),interpolation=cv2.INTER_CUBIC)/2**i for i in range(5)); SM=(SM-SM.min())/(SM.max()-SM.min()); SM=np.clip((SM-.42)*2.4,0,1); SM=np.hstack([SM,SM[:,::-1]]); SM=np.vstack([SM,SM[::-1]])
def smoke(o,f,c,k,y0):
    a=SM[(int(3000-f*2.2)%1024):,(int(f*3)%1024):][:640,:360]; a=cv2.resize(a,(OW,OH))*np.clip((np.arange(OH)/OH-y0)/.35,0,1)[:,None].astype(np.float32)*k; q=a[...,None]; o[:]=(o*(1-q)+np.array(c,np.float32)*q).astype(np.uint8)
NZ=[np.random.default_rng(40+i).normal(0,5.2,(OH//2,OW//2)).astype(np.float32) for i in range(6)]; NZ=[cv2.resize(n,(OW,OH)) for n in NZ]
yy,xx=np.mgrid[0:OH,0:OW].astype(np.float32); VIG=(1-.42*np.clip(((xx-540)/760)**2+((yy-900)/1300)**2-.25,0,1))[...,None]
LUT=np.array([np.clip(255*((i/255)**1.02*.8+.2*ease(i/255)*1.0)+(3 if i<90 else 0)*0,0,255) for i in range(256)]).astype(np.uint8)
def grade(o,f,s):
    b=cv2.resize(o,(OW//6,OH//6),interpolation=cv2.INTER_AREA); b=cv2.GaussianBlur(np.clip(b.astype(np.float32)-165,0,90),(0,0),9)*(1.05+.12*np.sin(f*.9)); x=cv2.LUT(o,LUT).astype(np.float32)+cv2.resize(b,(OW,OH))
    if s.get('bw'): m=x.mean(2,keepdims=True); x=x*(1-s['bw'])+m*s['bw']
    lum=x.mean(2,keepdims=True)/255; x+=(1-lum)*np.array([5,1,-3])+lum*np.array([-4,0,5]); x=x*VIG+NZ[f%6][...,None]; return x
def shot(i,f):
    s=S['shots'][i]; t=f-s['a']; bg,fg,bl=layers(i); t2=t
    if s.get('crowd'): bg=crowd(bg,s,f)
    if s.get('bulge'): bg=bulge(bg,s,t)
    if s.get('tv'): bg=tv(bg,s,t,f)
    fast=t<4 or any(0<=t-h<5 for h in s.get('hit',[])); Ms=[cam(s,t-u,f-u) for u in ((0,.33,.66) if fast else (0,))]; M=Ms[0]
    ims=[cv2.warpAffine(bg,m[:2],(OW,OH),flags=FI,borderMode=cv2.BORDER_REFLECT) for m in Ms]; o=ims[0] if len(ims)==1 else np.mean(ims,0).astype(np.uint8)
    if s.get('smoke'): smoke(o,f,*s['smoke'])
    if bl and s['ball'].get('back'): ball(o,bl,s,t,M)
    if fg is not None:
        F=s['fg']; dx,dy,k,rot=kf(F['k'],t,F.get('m','e')); ax,ay=F['at']; over(o,fg,M@aff(ax*W,ay*H,k,rot,(ax+dx)*W,(ay+dy)*H))
    if bl and not s['ball'].get('back'): ball(o,bl,s,t,M)
    if s.get('bulb'): bulbs(o,f,s,M)
    if s.get('rain'): rain(o,f,s['rain'])
    if s.get('conf'): conf(o,f,s['conf'],s.get('confn',90))
    if s.get('flip'): o=o[:,::-1].copy()
    x=grade(o,f,s); fl=s.get('flash',0)*np.exp(-t/1.8)+sum(.32*np.exp(-(t-h)/1.2) for h in s.get('hit',[]) if t>=h)
    if fl>.01: x=x+(255-x)*min(1,fl)
    return x
def tv(bg,s,t,f):
    x0,y0,x1,y1=[int(v*q) for v,q in zip(s['tv']['box'],(W,H,W,H))]; off=s['tv']['off']; o=bg.copy(); R=o[y0:y1,x0:x1].astype(np.float32); h,w=R.shape[:2]
    if t<off: R=R*(1+.05*np.sin(f*2.1)); R[(np.arange(h)+f*3)%90<16]*=1.07
    else:
        d=t-off; n=np.full_like(R,14.); k=max(0,1-d/3); hh=max(2,int(h*.5*k)) ; ww=int(w*.5*(1 if d<3 else max(0,1-(d-3)/4)))
        if ww>2: n[h//2-hh:h//2+hh,w//2-ww:w//2+ww]=(225,250,235)
        R=n; g=.62+.0*d; o=(o*np.array([.72,.72,.80])*max(g,1-d*.08)).astype(np.uint8)
    m=np.zeros((h,w),np.float32); r=26; cv2.rectangle(m,(r,r),(w-r,h-r),1,-1); m=cv2.GaussianBlur(cv2.dilate(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r-9,2*r-9))),(0,0),4)[...,None]
    o[y0:y1,x0:x1]=np.clip(o[y0:y1,x0:x1]*(1-m)+R*m,0,255).astype(np.uint8); return o
# ---------- words ----------
def groups():
    ws=S['words']; rep={int(k):v for k,v in S.get('yaz',{}).items()}; G=[]; cur=[]; i=0
    while i<len(ws):
        n,txt=rep.get(i,(1,None)); e=ws[i+n-1]['e']; raw=ws[i+n-1]['w']; txt=txt or ws[i]['w']; T=re.sub(r'[.,:]+$','',txt).replace('i','İ').upper()
        if cur and (len(' '.join(c[0] for c in cur))+len(T)+1>15 or len(cur)>=3): G.append(cur); cur=[]
        cur.append((T,round(ws[i]['s']*30),round(e*30)))
        if re.search(r'[.,:!?]$',raw): G.append(cur); cur=[]
        i+=n
    if cur: G.append(cur)
    return G
def sprites():
    L=[]; T=[]; G=groups()
    for a,q in enumerate(G):
        if any(x<=q[0][1]<y for x,y in S.get('sus',[])): continue          # a title already says it
        nxt=G[a+1][0][1] if a+1<len(G) else S['total']
        for b,(w,st,en) in enumerate(q):
            id=f'c{a}_{b}'; L.append(dict(id=id,cls='t cap',html=' '.join(f'<span class="{"y" if j==b else ""}">{x[0]}</span>' for j,x in enumerate(q)))); T.append(dict(id=id,a=st,b=q[b+1][1] if b+1<len(q) else min(nxt,en+12),y=1345,pop=b==0,maxw=900))
    for a,o in enumerate(S.get('over',[])): L.append(dict(id=f'o{a}',cls=o['cls'],html=o['html'])); T.append(dict(id=f'o{a}',a=o['a'],b=o['b'],y=o.get('y',420),pop=True,maxw=o.get('maxw',960),slam=o.get('slam',0)))
    L.append(dict(id='not',cls='not',html='<span>Temsilî görüntü</span>')); T.append(dict(id='not',a=0,b=S['total'],y=128,pop=False,maxw=500))
    p=D+'out/yazi'; os.makedirs(p,exist_ok=True); json.dump(L,open(D+'out/yazi.json','w'),ensure_ascii=False); subprocess.run(['node','gercek/yazi.mjs',D+'out/yazi.json',p],check=True); return T
def text(x,f):
    for q in TX:
        if not q['a']<=f<q['b']: continue
        if q['id'] not in C: im=cv2.imread(f"{D}out/yazi/{q['id']}.png",-1); C[q['id']]=np.dstack([im[...,:3].astype(np.float32)*(im[...,3:]/255.),im[...,3].astype(np.float32)/255])
        im=C[q['id']]; h,w=im.shape[:2]; d=f-q['a']; z=min(1,q['maxw']/w)
        if q['pop']: z*=(1+min(.9,(1000-w*z)/(w*z)+.12 if w*z>620 else .9)*np.exp(-d/1.3)) if q.get('slam') else (.72+.28*min(1,(d+1)/3)+.07*np.sin(min(1,d/6)*np.pi))
        s=cv2.warpAffine(im,aff(w/2,h/2,z,0,OW/2,q['y'])[:2],(OW,OH),flags=cv2.INTER_AREA if z<.6 else FI); ys=np.where(s[...,3].max(1)>.003)[0]; Y=slice(ys[0],ys[-1]+1); x[Y]=x[Y]*(1-s[Y,:,3:])+s[Y,:,:3]
    return x
def frame(f):
    i=max(j for j,s in enumerate(S['shots']) if s['a']<=f); return np.clip(text(shot(i,f),f),0,255).astype(np.uint8)
def job(a):
    lo,hi,p=a; e=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{OW}x{OH}','-r','30','-i','-','-c:v','libx264','-preset','veryfast','-crf','14','-pix_fmt','yuv420p',p],stdin=subprocess.PIPE)
    for f in range(lo,hi): e.stdin.write(frame(f).tobytes())
    e.stdin.close(); return e.wait()
BIG=len(sys.argv)>4
def still(f): return cv2.resize(frame(f),(540,960) if BIG else (270,480),interpolation=cv2.INTER_AREA)
if __name__=='__main__':
    os.makedirs(D+'out',exist_ok=True); TX=sprites(); N=S['total']
    if sys.argv[2]=='still':
        F=[int(v) for v in sys.argv[3].split(',')] if len(sys.argv)>3 else [min(N-1,round(s['a']+(s['b']-1-s['a'])*k)) for s in S['shots'] for k in (.06,.5,.95)]
        with Pool(4) as p: I=p.map(still,F,chunksize=3)
        for f,i in zip(F,I): cv2.putText(i,str(f),(4,474),0,.55,(0,255,255),2)
        NC=4 if BIG else 9
        while len(I)%NC: I.append(I[0]*0)
        cv2.imwrite(D+('out/buyuk.jpg' if BIG else 'out/sayfa.jpg'),np.vstack([np.hstack(I[k:k+NC]) for k in range(0,len(I),NC)]),[1,88])
    else:
        P=[(N*k//4,N*(k+1)//4,f'{D}out/p{k}.mp4') for k in range(4)]
        with Pool(4) as p: assert not any(p.map(job,P,chunksize=1))
        open(D+'out/p.txt','w').write(''.join(f"file 'p{k}.mp4'\n" for k in range(4))); name=sys.argv[3] if len(sys.argv)>3 else slug; out=f'{D}out/{name}.mp4'
        ff=lambda *a:subprocess.run(['ffmpeg','-hide_banner',*a],capture_output=True,text=True); loud=lambda p:float(re.findall(r'I:\s+(-?[\d.]+) LUFS',ff('-i',p,'-af','ebur128','-f','null','-').stderr)[-1])
        subprocess.run(['python3','ses.py',slug],check=True); g=-14-loud(D+'mix_raw.wav')
        r=ff('-y','-f','concat','-i',D+'out/p.txt','-i',D+'mix_raw.wav','-map','0:v','-map','1:a','-af',f'volume={g:.2f}dB,alimiter=limit=0.84:level=false','-ar','48000','-ac','2','-c:v','libx264','-preset','medium','-crf','21','-maxrate','9M','-bufsize','14M','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-t',f'{N/30:.3f}','-movflags','+faststart',out)
        if r.returncode: sys.exit(r.stderr[-900:])
        q=ff('-i',out,'-vf','freezedetect=n=0.0005:d=0.4,blackdetect=d=0.05','-an','-f','null','-').stderr; print('donuk/siyah:',re.findall(r'(?:freeze_start|black_start).*',q) or 'yok','| ses',loud(out),'LUFS |',N/30,'s |',os.path.getsize(out)//10**6,'MB',out)
        for k in range(4): os.remove(f'{D}out/p{k}.mp4')
