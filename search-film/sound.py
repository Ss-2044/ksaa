"""Synthesised sound design. Usage: python3 sound.py out.wav  (timing comes from timeline.js)"""
import json, subprocess, sys, os, wave
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
SR=48000; here=os.path.dirname(os.path.abspath(__file__))
TL=json.loads(subprocess.check_output(['node','-e',"console.log(JSON.stringify(require('./timeline.js')))"],cwd=here))
rng=np.random.default_rng(19); N=int(SR*TL['DUR']); out=np.zeros((N,2)); T=np.arange(N)/SR
filt=lambda x,f,k,o=2:sosfilt(butter(o,f,k,fs=SR,output='sos'),x)
def put(s,t,g,pan=0):
    i=round(t*SR); s=s[:N-i]; out[i:i+len(s),0]+=s*g*np.sqrt((1-pan)/2); out[i:i+len(s),1]+=s*g*np.sqrt((1+pan)/2)
def key(space):                                                # press: tick + body + bottom-out; soft release after
    n=int(SR*.13); u=np.arange(n)/SR; f=rng.uniform(.93,1.08)*(.72 if space else 1)
    s=filt(rng.normal(size=n),[1800,10500],'band')*np.exp(-u/.0022)*1.1+.30*np.sin(2*np.pi*2350*f*u)*np.exp(-u/.0035)+.42*np.sin(2*np.pi*430*f*u)*np.exp(-u/.010)+.25*np.sin(2*np.pi*165*f*u)*np.exp(-u/.018)
    r=int(SR*rng.uniform(.055,.075)); v=np.arange(n-r)/SR; s[r:]+=.22*filt(rng.normal(size=n-r),[2500,9000],'band')*np.exp(-v/.0018)
    return s*np.minimum(1,u/.0002)*np.minimum(1,(n-np.arange(n))/300)
for i,k in enumerate(TL['keys']): put(key(k['c']==' '),k['t'],.42*rng.uniform(.8,1.15),.25-.5*i/len(TL['keys']))
put(filt(key(True),3500,'low'),TL['PRESS'],.55,-.2)              # the button, softer than the keys
n=int(SR*2.2); u=np.arange(n)/SR                                 # the one deep soft hit
hit=np.sin(2*np.pi*np.cumsum(47+34*np.exp(-u/.07))/SR)*np.exp(-u/.42)+.30*np.sin(2*np.pi*np.cumsum(94+50*np.exp(-u/.05))/SR)*np.exp(-u/.22)+.16*filt(rng.normal(size=n),[90,600],'band')*np.exp(-u/.07)
put(np.tanh(1.3*hit)*np.minimum(1,u/.006)*np.minimum(1,(n-np.arange(n))/(SR*.7)),TL['HIT'],.62)
u=np.arange(int(SR*.4))/SR; wet=np.zeros_like(out)
for c in(0,1):
    ir=filt(rng.normal(size=len(u)),[250,5000],'band')*np.exp(-u/.07); ir/=np.sqrt((ir**2).sum()); wet[:,c]=fftconvolve(out[:,c],ir)[:N]
out+=.10*wet; out*=10**(-2/20)/np.abs(out).max()
room=np.stack([filt(rng.normal(size=N),[70,900],'band') for _ in(0,1)],1); room*=.0038/room.std()
env=np.clip(T/.25,0,1)*(1-np.clip((T-6.6)/1.3,0,1))**2           # room tone sinks into real silence after the hit
out=(out+room*env[:,None])*(1-np.clip((T-7.7)/.3,0,1))[:,None]
with wave.open(sys.argv[1],'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(out,-1,1)*32767).round().astype('<i2').tobytes())
