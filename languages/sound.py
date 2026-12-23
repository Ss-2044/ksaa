"""Synthesised sound design. Usage: python3 sound.py out.wav  (timing comes from timeline.js)"""
import json, subprocess, sys, os, wave
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
SR=48000; here=os.path.dirname(os.path.abspath(__file__))
TL=json.loads(subprocess.check_output(['node','-e',"console.log(JSON.stringify(require('./timeline.js')))"],cwd=here))
rng=np.random.default_rng(21); N=int(SR*TL['DUR']); out=np.zeros((N,2)); at=lambda t:round(t*SR)
def add(s,t,g=1):
    i=at(t); s=s[:N-i]; out[i:i+len(s)]+=(s if s.ndim==2 else s[:,None])*g
filt=lambda x,f,k:sosfilt(butter(2,f,k,fs=SR,output='sos'),x)
def clack(body=1.,f=1.,dur=.09,pre=.05):
    """Panel flip: a short air swish leading into a latch (two close contacts)."""
    k=int(SR*pre); n=int(SR*dur); t=np.arange(n)/SR
    sw=filt(rng.normal(size=k),[900,5200],'band')*np.linspace(0,1,k)**2.5*.22
    def hit(b):
        s=filt(rng.normal(size=n),[1500,8500],'band')*np.exp(-t/.0018)*.9
        s+=sum(a*np.sin(2*np.pi*q*f*t)*np.exp(-t/d) for q,a,d in[(2350,.45,.005),(1240,.6,.008),(520,.8*b,.012),(165,1.2*b,.018)])
        return s*np.minimum(1,t/.0002)
    s=np.zeros(k+n); s[:k]=sw; s[k:]+=hit(body); j=int(SR*.013); s[k+j:]+=.35*hit(body*.4)[:n-j]
    s[-600:]*=np.linspace(1,0,600); return s,pre
def flip(t,g,**k): s,p=clack(**k); add(s,t-p,g*.5)
flip(.13,.75,body=1.5,f=.85)                                             # opening slam
F=TL['flips']
for t in F[:3]: flip(t,.6)
gaps=np.diff(F[2:])
for t,gap in zip(F[3:],gaps):                                            # tighter and lighter as they pile up
    k=min(1,gap/.18); flip(t,.2+.34*k,body=.35+.5*k,f=1.25-.25*k,dur=max(.025,.08*k),pre=max(.004,.04*k))
i=at(TL['STOP']); out[i:]=0; out[i-48:i]*=np.linspace(1,0,48)[:,None]
quiet=TL['L1']-.02-TL['STOP']                                             # the one deep hit
t=np.arange(int(SR*1.15))/SR; ph=2*np.pi*np.cumsum(41+80*np.exp(-t/.04))/SR
hit=1.1*np.sin(ph)*np.exp(-t/.42)+.45*np.sin(2*ph+.3)*np.exp(-t/.24)
hit+=sum(a*np.sin(2*np.pi*f*t+p)*np.exp(-t/q) for f,a,q,p in[(83,.4,.5,0),(131,.24,.4,1),(208,.12,.3,2)])
hit+=.8*filt(rng.normal(size=len(t)),1100,'low')*np.exp(-t/.03); hit=np.tanh(1.4*hit)*np.minimum(1,t/.001); st=[]
for _ in(0,1):
    u=np.arange(int(SR*.9))/SR; ir=filt(rng.normal(size=len(u)),[60,1500],'band')*np.exp(-u/.3); ir/=np.sqrt((ir**2).sum())
    st.append(hit+.25*fftconvolve(hit,ir)[:len(hit)])
add(np.stack(st,1)*(np.cos(np.pi/2*np.clip((t-.25)/.85,0,1))**2)[:,None],TL['STOP'],.95)
flip(TL['L1HIT'],.5)
a,b=at(6.95),at(TL['L2HIT']-.03); out[a-2400:a]*=np.linspace(1,0,2400)[:,None]; out[a:b]=0      # silence before the last word
flip(TL['L2HIT'],.72,body=1.4,f=.88,pre=.028)
out*=10**(-1.5/20)/np.abs(out).max()
with wave.open(sys.argv[1],'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out*32767).round().astype('<i2').tobytes())
