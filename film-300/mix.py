"""Narration + music.  usage: mix.py OUT.wav"""
import sys, numpy as np, soundfile as sf
from scipy import signal
SR=48000; N=30*SR; START=[1.8,5.6,9.9,17.8,22.6]
v=np.zeros(N); act=np.zeros(N)
for k,s in enumerate(START):
    a,sr=sf.read(f"narration/line{k+1}.wav"); a=signal.resample_poly(a,160,147) if sr==44100 else a
    a=a/np.sqrt((a[np.abs(a)>.02]**2).mean())*.11; f=int(.02*SR); a[:f]*=np.linspace(0,1,f); a[-f:]*=np.linspace(1,0,f)
    i=int(s*SR); v[i:i+len(a)]+=a; act[i-int(.15*SR):i+len(a)]=1; print("line",k+1,s,"->",round(s+len(a)/SR,2))
v=signal.sosfilt(signal.butter(2,70,"high",fs=SR,output="sos"),v)
b=signal.sosfilt(signal.butter(1,[110,260],"band",fs=SR,output="sos"),v); v=v+.22*b            # a little chest warmth
e=np.sqrt(signal.sosfiltfilt(signal.butter(1,12,"low",fs=SR,output="sos"),v**2).clip(1e-9)); v*=np.minimum(1,(.13/e.clip(.13))**.5)  # gentle compression
r=np.random.default_rng(5); L=int(1.5*SR); q=np.arange(L)/SR
ir=[signal.sosfilt(signal.butter(1,[250,4200],"band",fs=SR,output="sos"),r.normal(size=L)*np.exp(-q*4.6)*(q>.022)) for _ in"lr"]
wet=np.stack([signal.fftconvolve(v,i/np.sqrt((i**2).sum()))[:N] for i in ir],1); voice=v[:,None]+.13*wet
m,_=sf.read("music.wav"); g=signal.sosfiltfilt(signal.butter(1,.9,"low",fs=SR,output="sos"),act).clip(0,1)
# keep the music a constant step below the voice while it speaks, whatever its own level
lv=np.sqrt(signal.sosfiltfilt(signal.butter(1,.5,"low",fs=SR,output="sos"),(m**2).mean(1)).clip(1e-8)); duck=np.minimum(1,.030/lv)
m=m*(1-g+g*duck)[:,None]*.80; x=voice+m
sp=act>0; print("voice over music while speaking: %.1f dB"%(20*np.log10(voice[sp].std()/m[sp].std())))
x=np.tanh(x*1.15/.95)*.95; x=x/np.abs(x).max()*.86; sf.write(sys.argv[1],x,SR,subtype="PCM_16")
