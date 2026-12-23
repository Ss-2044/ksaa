"""Synthesised sound design. Usage: python3 sound.py out.wav  (timing comes from timeline.js)"""
import json, subprocess, sys, os, wave
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
SR=48000; here=os.path.dirname(os.path.abspath(__file__))
TL=json.loads(subprocess.check_output(['node','-e',"console.log(JSON.stringify(require('./timeline.js')))"],cwd=here))
rng=np.random.default_rng(11); N=int(SR*TL['DUR']); out=np.zeros((N,2)); at=lambda t:round(t*SR)
def add(s,t,g=1):
    i=at(t); s=s[:N-i]; out[i:i+len(s)]+=(s if s.ndim==2 else s[:,None])*g
filt=lambda x,f,k:sosfilt(butter(2,f,k,fs=SR,output='sos'),x)
def tick(body,f=1.,dur=.05):
    n=int(SR*dur); t=np.arange(n)/SR
    s=filt(rng.normal(size=n),[1800,9000],'band')*np.exp(-t/.0015)
    s+=sum(a*np.sin(2*np.pi*q*f*t)*np.exp(-t/d) for q,a,d in[(2900,.5,.004),(1700,.6,.006),(700,.7*body,.009),(200,body,.012)])
    s*=np.minimum(1,t/.0002); s[-400:]*=np.linspace(1,0,400); return s
for t in TL['ticks']:
    x=t/TL['FREEZE']; add(tick(.6-.3*x,.92+.45*x**2),t,.24+.22*x)
i=at(TL['FREEZE']); out[i-96:i]*=np.linspace(1,0,96)[:,None]; out[i:]=0                      # abrupt cut
t=np.arange(int(SR*.62))/SR                                                                     # one error tone (original)
tone=sum(a*np.sin(2*np.pi*f*t+.9*np.sin(2*np.pi*f*1.5*t)*np.exp(-t/.09)) for f,a in[(277.2,.55),(415.3,.3),(138.6,.45)])
tone*=np.minimum(1,t/.003)*np.exp(-t/.2)*np.cos(np.pi/2*np.clip((t-.4)/.2,0,1))**2
add(tone,TL['OPEN'],.5)
add(tick(1.2,1.15,.045),TL['CLICK'],.6); add(tick(.3,1.6,.035),TL['CLICK']+.085,.25)          # press + release
d=TL['DUR']-TL['HIT']; t=np.arange(int(SR*d))/SR                                              # impact
ph=2*np.pi*np.cumsum(38+95*np.exp(-t/.045))/SR
hit=1.15*np.sin(ph)*np.exp(-t/.62)+.5*np.sin(2*ph+.4)*np.exp(-t/.3)
hit+=sum(a*np.sin(2*np.pi*f*t+p)*np.exp(-t/q) for f,a,q,p in[(76,.4,.8,0),(121,.25,.6,1),(187,.14,.45,2)])
hit+=1.1*filt(rng.normal(size=len(t)),1400,'low')*np.exp(-t/.045)+.35*filt(rng.normal(size=len(t)),[1500,7000],'band')*np.exp(-t/.03)
hit=np.tanh(1.6*hit)*np.minimum(1,t/.001); st=[]
for _ in(0,1):
    u=np.arange(int(SR*1.8))/SR; ir=filt(rng.normal(size=len(u)),[60,1800],'band')*np.exp(-u/.5); ir/=np.sqrt((ir**2).sum())
    st.append(hit+.3*fftconvolve(hit,ir)[:len(hit)])
add(np.stack(st,1)*(np.cos(np.pi/2*np.clip((t-(d-1.1))/1.05,0,1))**2)[:,None],TL['HIT'],.62)
out*=10**(-1.5/20)/np.abs(out).max()
for a,b in[(TL['FREEZE'],TL['OPEN']),(3.2,TL['CLICK']),(8,TL['HIT'])]: assert not out[at(a):at(b)].any(),(a,b)
with wave.open(sys.argv[1],'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out*32767).round().astype('<i2').tobytes())
