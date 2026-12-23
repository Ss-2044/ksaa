"""Synthesised sound design. Usage: python3 sound.py out.wav  (timing comes from timeline.js)"""
import json, subprocess, sys, os, wave
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
SR=48000; here=os.path.dirname(os.path.abspath(__file__))
TL=json.loads(subprocess.check_output(['node','-e',"const T=require('./timeline.js');console.log(JSON.stringify(T))"],cwd=here))
rng=np.random.default_rng(5); N=int(SR*TL['DUR']); out=np.zeros((N,2))
def add(sig,t,g=1,pan=0):
    i=round(t*SR); s=sig[:N-i]; out[i:i+len(s),0]+=s*g*(1-max(0,pan)); out[i:i+len(s),1]+=s*g*(1+min(0,pan))
def tick(body,dur=.05,bright=1.,seed_f=1.):
    n=int(SR*dur); t=np.arange(n)/SR
    nz=sosfilt(butter(2,[1800,9000],'band',fs=SR,output='sos'),rng.normal(size=n))*np.exp(-t/.0016)*bright
    m=sum(a*np.sin(2*np.pi*f*seed_f*t)*np.exp(-t/d) for f,a,d in[(3150,.5,.004),(1870,.6,.006),(760,.7*body,.009),(210,1.1*body,.012)])
    s=(nz+m)*np.minimum(1,t/.0002); fade=int(.008*SR); s[-fade:]*=np.linspace(1,0,fade)**2
    return s
T=TL['ticks']; stop=TL['STOP']
for i,t in enumerate(T[:-1]):
    x=t/stop; add(tick(.15+.75*x**3,seed_f=rng.uniform(.97,1.03)),t,.16+.26*x**2,rng.uniform(-.12,.12))
add(tick(1.5,.06,1.2,.82),stop,.72)                         # dry final tick
out[2*SR:4*SR]=0                                              # absolute silence
t=np.arange(int(SR*2.05))/SR                                  # low note under the line
env=np.sin(np.pi/2*np.clip(t/.8,0,1))**2*np.cos(np.pi/2*np.clip((t-1.0)/1.05,0,1))**2
add(sum(a*np.sin(2*np.pi*f*t) for f,a in[(65.4,.6),(65.7,.3),(130.8,.35),(131.1,.15),(196.2,.08),(261.6,.04)])*env,TL['LINE'],.24)
for k,l in enumerate(TL['LAND']): add(tick(.8+.12*k,.06,1.,1.06-.03*k),l,.46+.03*k,.24-.08*k)
d=TL['DUR']-TL['HIT']; t=np.arange(int(SR*d))/SR              # deep resonant hit
ph=2*np.pi*np.cumsum(46+52*np.exp(-t/.035))/SR
hit=np.sin(ph)*np.exp(-t/.75)+.35*np.sin(2*ph)*np.exp(-t/.4)
hit+=sum(a*np.sin(2*np.pi*f*t+p)*np.exp(-t/q) for f,a,q,p in[(92.6,.4,1.1,0),(147,.22,.9,1),(233,.13,.7,2),(371,.07,.45,3),(588,.035,.3,4)])
hit+=.5*sosfilt(butter(2,900,'low',fs=SR,output='sos'),rng.normal(size=len(t)))*np.exp(-t/.02)
hit*=np.minimum(1,t/.0015)
for ch in(0,1):
    n=int(SR*2.2); u=np.arange(n)/SR
    ir=sosfilt(butter(2,[70,1600],'band',fs=SR,output='sos'),rng.normal(size=n))*np.exp(-u/.55); ir/=np.sqrt((ir**2).sum())
    i=round(TL['HIT']*SR); s=(hit+.22*fftconvolve(hit,ir)[:len(hit)])
    s=s*np.cos(np.pi/2*np.clip((t-(d-.9))/.85,0,1))**2; out[i:i+len(s),ch]+=.62*s[:N-i]
out=np.tanh(out*1.05); out*=10**(-1.5/20)/np.abs(out).max()
assert not out[2*SR:4*SR].any()
with wave.open(sys.argv[1],'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out*32767).round().astype('<i2').tobytes())
