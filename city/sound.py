"""Synthesised sound design. Usage: python3 sound.py out.wav  (timing and data come from timeline.js and data.js)"""
import json, subprocess, sys, os, wave
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
SR=48000; here=os.path.dirname(os.path.abspath(__file__))
TL,D=json.loads(subprocess.check_output(['node','-e',"console.log(JSON.stringify([require('./timeline.js'),require('./data.js').DATA]))"],cwd=here))
rng=np.random.default_rng(31); N=int(SR*TL['DUR']); T=np.arange(N)/SR; out=np.zeros((N,2)); vm=max(D)
filt=lambda x,f,k:sosfilt(butter(2,f,k,fs=SR,output='sos'),x)
ss=lambda a,b,x:(lambda u:u*u*(3-2*u))(np.clip((x-a)/(b-a),0,1))
dry=np.zeros((N,2)); n=int(SR*.75); t=np.arange(n)/SR                 # one soft tone per day, a rising whole-tone-ish climb
for i,(at,v) in enumerate(zip(TL['day'],D)):
    f=196*2**(i*1.05/12); a=.30+.70*(v/vm)
    s=sum(g*np.sin(2*np.pi*f*k*t)*np.exp(-t/d) for k,g,d in[(1,1,.20),(2,.22,.11),(3.01,.07,.06)])*np.minimum(1,t/.008)*np.clip((.75-t)/.1,0,1)
    j=round(at*SR); p=.5+.32*((i+2)%7-3)/3                             # pan follows the column: Sunday right
    dry[j:j+n,0]+=s*a*np.sqrt(p); dry[j:j+n,1]+=s*a*np.sqrt(1-p)
for c in(0,1):
    u=np.arange(int(SR*1.4))/SR; ir=filt(rng.normal(size=len(u)),[250,5000],'band')*np.exp(-u/.35); ir/=np.sqrt((ir**2).sum())
    out[:,c]+=.16*(dry[:,c]+.35*fftconvolve(dry[:,c],ir)[:N])
g=ss(2,4.6,T)*(1-ss(5.3,7.6,T))                                       # rumble while the towers grow
low=filt(rng.normal(size=N),[28,95],'band'); low/=low.std()
out+=(g*(.085*low+.10*np.sin(2*np.pi*(38*T+1.2*T**2*.5))+.045*np.sin(2*np.pi*76.5*T)))[:,None]
h=ss(TL['WIN'][0],TL['WIN'][1],T)*(1-ss(8.7,9.6,T))+.10*ss(8.7,9.6,T)*(1-ss(11.2,12,T))   # electric hum, then almost nothing
hum=sum(a*np.sin(2*np.pi*f*T+p) for f,a,p in[(100,.5,0),(200,.42,1),(300,.2,2),(400,.13,.5),(600,.06,1.5)])*(1+.10*np.sin(2*np.pi*.9*T))
out+=(h*(.085*hum+.010*filt(rng.normal(size=N),[2500,7000],'band')))[:,None]
out[-96:]=0; out*=10**(-2/20)/np.abs(out).max()
with wave.open(sys.argv[1],'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out*32767).round().astype('<i2').tobytes())
