"""Synthesised sound design. Usage: python3 sound.py out.wav  (timing comes from timeline.js)"""
import json, subprocess, sys, os, wave
import numpy as np
from scipy.signal import butter, sosfilt
SR=48000; here=os.path.dirname(os.path.abspath(__file__))
TL=json.loads(subprocess.check_output(['node','-e',"console.log(JSON.stringify(require('./timeline.js')))"],cwd=here))
rng=np.random.default_rng(8); N=int(SR*TL['DUR']); T=np.arange(N)/SR; at=lambda t:round(t*SR)
filt=lambda x,f,k:sosfilt(butter(2,f,k,fs=SR,output='sos'),x)
room=np.stack([filt(rng.normal(size=N),[90,900],'band')+.25*filt(rng.normal(size=N),[900,4000],'band') for _ in(0,1)],1)
room*=.012/np.sqrt((room**2).mean())
gate=np.zeros(N)                                                  # room tone plays only between these times
for a,b,fi,fo in[(0,TL['TYPE1'][1],.25,.03),(TL['TYPE2'][0],TL['NO']+.12,.12,.10)]:
    gate=np.maximum(gate,np.clip((T-a)/fi,0,1)*np.clip((b-T)/fo,0,1))
out=room*gate[:,None]
def add(s,t,g): i=at(t); s=s[:N-i]; out[i:i+len(s)]+=s[:,None]*g
def pop(f,dur=.11):                                               # soft bubble: short rising sine with a felt-like tap
    t=np.arange(int(SR*dur))/SR; ph=2*np.pi*np.cumsum(f*(1+.55*(1-np.exp(-t/.018))))/SR
    s=np.sin(ph)*np.exp(-t/.022)+.25*np.sin(2*ph)*np.exp(-t/.010)+.25*filt(rng.normal(size=len(t)),[500,2600],'band')*np.exp(-t/.004)
    return s*np.minimum(1,t/.0012)*np.clip((dur-t)/.03,0,1)
add(pop(330),TL['ASK'],.42); add(pop(262),TL['NUMBER'],.34); add(pop(330),TL['DOUBT'],.42); add(pop(262),TL['NO'],.42)
t=np.arange(int(SR*1.45))/SR; ph=2*np.pi*np.cumsum(47+34*np.exp(-t/.05))/SR   # one deep, soft hit
hit=np.sin(ph)*np.exp(-t/.42)+.42*np.sin(2*ph+.2)*np.exp(-t/.26)+.18*np.sin(3*ph)*np.exp(-t/.14)
add(np.tanh(1.2*hit)*np.minimum(1,t/.006)*np.cos(np.pi/2*np.clip((t-.6)/.85,0,1))**2,TL['NUMBER'],.8)
out*=10**(-2/20)/np.abs(out).max()
for a,b in[(TL['TYPE1'][1],TL['TYPE2'][0]),(TL['NO']+.13,TL['DUR'])]: assert not out[at(a):at(b)].any(),(a,b)
with wave.open(sys.argv[1],'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out*32767).round().astype('<i2').tobytes())
