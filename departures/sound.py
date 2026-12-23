"""Synthesised sound design. Usage: python3 sound.py out.wav  (flap timing comes from timeline.js)"""
import json, subprocess, sys, os, wave
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
SR=48000; here=os.path.dirname(os.path.abspath(__file__))
TL=json.loads(subprocess.check_output(['node','-e',"const T=require('./timeline.js');console.log(JSON.stringify({hits:T.hits,TW:T.TW,DUR:T.DUR,WAVE:T.WAVE,FADE:T.FADE,GLOW:T.GLOW}))"],cwd=here))
rng=np.random.default_rng(71); N=int(SR*TL['DUR']); out=np.zeros((N,2))
filt=lambda x,f,k,o=2:sosfilt(butter(o,f,k,fs=SR,output='sos'),x)
def clack(big):                                                # plastic flap slapping its stop: snap, body, dull thud
    n=int(SR*(.09 if big else .045)); u=np.arange(n)/SR; f=rng.uniform(1500,2500)
    s=filt(rng.normal(size=n),[900,9500],'band')*np.exp(-u/(.0030 if big else .0021))
    s+=.38*np.sin(2*np.pi*f*u)*np.exp(-u/.0045)+.28*np.sin(2*np.pi*f*.43*u)*np.exp(-u/.008)
    if big: s+=.75*np.sin(2*np.pi*rng.uniform(190,250)*u)*np.exp(-u/.016)
    return s*np.minimum(1,u/.00012)*np.minimum(1,(n-np.arange(n))/200)
bank=[[clack(b) for _ in range(24)] for b in(0,1)]
def put(s,t,g,pan):
    i=round(t*SR); s=s[:N-i]
    out[i:i+len(s),0]+=s*g*np.sqrt((1-pan)/2); out[i:i+len(s),1]+=s*g*np.sqrt((1+pan)/2)
for h in TL['hits']:
    wave_=h['t']>TL['WAVE']; g=(.42 if h['last'] else .30) if wave_ else (.36 if h['last'] else .22)
    if h['c'] in(0,4): g*=.6
    put(bank[h['last']][rng.integers(24)],h['t']+rng.uniform(-.004,.004)*(not h['last']),g*rng.uniform(.8,1.15),(2-h['c'])*.28)
for a,d,g in TL['TW']: put(bank[0][3],a+.01,.10,0); put(bank[1][5],a+d,.34*g+.08,0)
u=np.arange(int(SR*.9))/SR; wet=np.zeros_like(out)              # empty hall: short, dark tail
for c in(0,1):
    ir=filt(rng.normal(size=len(u)),[180,3200],'band')*np.exp(-u/.16); ir/=np.sqrt((ir**2).sum()); wet[:,c]=fftconvolve(out[:,c],ir)[:N]
out+=.17*wet; out=np.tanh(1.1*out/np.abs(out).max()*1.5); out*=10**(-1.8/20)/np.abs(out).max()
T=np.arange(N)/SR; amb=np.zeros_like(out)                       # terminal air: low rumble and ventilation
m=filt(rng.normal(size=N),[35,160],'band'); m/=m.std()
for c in(0,1):
    a=filt(rng.normal(size=N),[150,700],'band'); amb[:,c]=(.0125*m+.0045*a/a.std())*(1+.15*np.sin(2*np.pi*.13*T+c))
amb*=(np.clip(T/.5,0,1)*(1-.55*np.clip((T-TL['FADE'][0])/.6,0,1))*np.clip((TL['DUR']-T)/.35,0,1))[:,None]
with wave.open(sys.argv[1],'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(out+amb,-1,1)*32767).round().astype('<i2').tobytes())
