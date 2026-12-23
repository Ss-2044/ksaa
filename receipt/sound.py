"""Synthesised sound design. Usage: python3 sound.py out.wav  (timing comes from timeline.js)"""
import json, subprocess, sys, os, wave
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
SR=48000; here=os.path.dirname(os.path.abspath(__file__))
TL=json.loads(subprocess.check_output(['node','-e',"console.log(JSON.stringify(require('./timeline.js')))"],cwd=here))
rng=np.random.default_rng(44); N=int(SR*TL['DUR']); out=np.zeros(N)
filt=lambda x,f,k,o=2:sosfilt(butter(o,f,k,fs=SR,output='sos'),x)
def add(s,t,g=1): i=round(t*SR); s=s[:N-i]; out[i:i+len(s)]+=s*g
def buzz(a,b,rate,kind):                                       # stepper motor + print head, chopped by each paper jerk
    n=int(SR*(b-a)); t=np.arange(n)/SR; k=max(1,round((b-a)*rate)); x=t/(b-a)*k; f=x%1
    f0={'total':262,'tired':150,'tail':330,'logo':318}.get(kind,300); sag=1-(.16*np.linspace(0,1,n) if kind=='tired' else 0)
    p=2*np.pi*np.cumsum(f0*sag*(1+.035*np.sin(2*np.pi*f)))/SR
    s=sum(np.sin(p*h+h*h*.7)*g for h,g in[(1,.5),(2,.62),(3,.42),(4,.34),(5,.22),(7,.17),(9,.12),(12,.08)])
    s=np.tanh(1.3*s)*.62+filt(rng.normal(size=n),[2200,7800],'band')*.42*(.6+.4*np.sin(p*2))
    env=np.clip(f/.05,0,1)*np.where(f<.66,1,np.exp(-(f-.66)/.09)*.86+.14)
    s=filt(s*env,[170,6800],'band')*np.clip(t/.008,0,1)*np.clip((b-a-t)/.012,0,1)
    for j in range(k):                                        # gear tick at every jerk
        i=int(j/k*n); m=min(n-i,1400); u=np.arange(m)/SR; s[i:i+m]+=.55*(np.sin(2*np.pi*1450*u)*np.exp(-u/.003)+.6*rng.normal(size=m)*np.exp(-u/.0012))
    return s
def click(f,g,d=.006,n=4000):
    u=np.arange(n)/SR; return g*(np.sin(2*np.pi*f*u)*np.exp(-u/d)+.6*np.sin(2*np.pi*f*2.63*u)*np.exp(-u/(d*.5))+.7*filt(rng.normal(size=n),[900,8000],'band')*np.exp(-u/.002))*np.minimum(1,u/.0002)
add(click(620,.55,.012),.50); add(click(900,.22),.57)           # wake-up relay
for a,b,_,rate,kind in TL['FEED']: add(buzz(a,b,rate,kind),a,.36 if kind!='tired' else .30); add(click(480,.30,.010),b)
c=TL['CUT']; n=int(SR*.09); u=np.arange(n)/SR                    # blade run-up, then the snap
add(filt(rng.normal(size=n),[2500,9000],'band')*np.linspace(0,1,n)**2*.5+.12*np.sin(2*np.pi*np.cumsum(500+900*u/.09)/SR)*np.linspace(0,1,n),c-.09,.5)
n=int(SR*.25); u=np.arange(n)/SR
snap=1.5*filt(rng.normal(size=n),[1400,12000],'band')*np.exp(-u/.0045)+.9*np.sin(2*np.pi*2100*u)*np.exp(-u/.007)+.7*np.sin(2*np.pi*3370*u)*np.exp(-u/.010)+1.1*np.sin(2*np.pi*170*u)*np.exp(-u/.022)
add(snap*np.minimum(1,u/.00015),c,.8)
n=int(SR*.4); u=np.arange(n)/SR; add(filt(rng.normal(size=n),[1800,7000],'band')*np.exp(-u/.10)*(.5+.5*np.sin(2*np.pi*13*u)**2),c+.05,.05)   # paper settling
u=np.arange(int(SR*.35))/SR; st=[]
for _ in(0,1):
    ir=filt(rng.normal(size=len(u)),[200,6000],'band')*np.exp(-u/.06); ir/=np.sqrt((ir**2).sum()); st.append(out+.16*fftconvolve(out,ir)[:N])
out=np.stack(st,1); T=np.arange(N)/SR
room=np.stack([filt(rng.normal(size=N),[80,1100],'band') for _ in(0,1)],1); room*=.0045/room.std()
out=np.tanh(1.25*out); out*=10**(-2/20)/np.abs(out).max(); out=out*.99+room*np.clip(T/.2,0,1)[:,None]*np.clip((TL['DUR']-T)/.25,0,1)[:,None]
with wave.open(sys.argv[1],'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(out,-1,1)*32767).round().astype('<i2').tobytes())
