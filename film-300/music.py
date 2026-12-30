"""Original 30 s orchestral cue (sampled orchestra: FluidR3 GM, MIT licence) + soft desert wind.
64 bpm, one bar = 3.75 s.  Bar 5 (15 s) = the number 300, bar 7 (22.5 s) = the emblem, bar 8 = final chord."""
import mido, subprocess, sys, numpy as np, wave
from scipy import signal
TMP,OUT=sys.argv[1:3]; TPB=480; BPM=64
mid=mido.MidiFile(ticks_per_beat=TPB); ev={}
def mido_name(f): k=round(69+12*np.log2(f/440)); return ['C','C#','D','Eb','E','F','F#','G','Ab','A','Bb','B'][k%12]+str(k//12-1)
def ch(c,prog,vol,pan,rev=95):
    ev[c]=[(0,mido.Message("program_change",channel=c,program=prog)),(0,mido.Message("control_change",channel=c,control=7,value=vol)),(0,mido.Message("control_change",channel=c,control=10,value=pan)),(0,mido.Message("control_change",channel=c,control=91,value=rev))]
def n(c,beat,dur,note,vel): ev[c]+=[(int(beat*TPB),mido.Message("note_on",channel=c,note=note,velocity=vel)),(int((beat+dur)*TPB)-6,mido.Message("note_off",channel=c,note=note,velocity=0))]
def swell(c,pts):                       # expression curve, (beat,value) pairs
    b=[p[0] for p in pts]; v=[p[1] for p in pts]
    for t in np.arange(0,33,.25): ev[c].append((int(t*TPB),mido.Message("control_change",channel=c,control=11,value=int(np.interp(t,b,v)))))
ch(0,48,92,58); ch(1,43,96,72); ch(2,42,100,76); ch(3,60,92,46); ch(4,52,70,64,110); ch(5,47,100,64); ch(6,46,70,40); ch(7,49,86,54); ch(8,61,70,70)
#        bar: bass, pad voicing
B=[(38,(50,57,62,65)),(34,(53,58,62,65)),(41,(53,57,60,65)),(36,(52,55,60,67)),(43,(55,58,62,70)),(34,(53,58,65,70)),(36,(55,60,64,72)),(38,(57,62,66,74))]
for i,(b,v) in enumerate(B):
    t=i*4; L=4.15 if i<7 else 5.5
    n(1,t,L,b,70+i*4); n(2,t,L,b+12,58+i*4)
    for k in v: n(0,t,L,k,52+i*6)
    if i>=4:
        for k in v[1:]: n(4,t,L,k,46+i*5); n(7,t,L,k+12,38+i*7)
# cello theme (bars 2-4), answered by horns (bars 5-7)
for t,d,k,v in [(4,3,57,66),(7,1,58,62),(8,2.5,60,70),(10.5,.5,58,62),(11,1,57,64),(12,2,55,70),(14,2,52,62)]: n(2,t,d+.08,k,v)
for t,d,k,v in [(16,1.5,62,78),(17.5,.5,65,76),(18,2,67,84),(20,1.5,65,82),(21.5,.5,67,82),(22,2,70,90),(24,2,72,96),(26,1,71,94),(27,1,72,98),(28,5,74,104)]:
    n(3,t,d+.06,k,v)
    if t>=20: n(8,t,d+.06,k-12,v-18)
for t,k in [(4,50),(6,58),(8,53),(10,60),(12,52),(14,60),(15,67),(16,55),(18,62),(20,58),(22,65),(24,60),(25,64),(26,67),(27,72),(28,50),(28.12,57),(28.24,62),(28.36,66),(28.48,69),(28.6,74)]: n(6,t,3,k,50 if t<16 else 62)
for t,k,v in [(16,43,62),(18,43,44),(20,46,68),(22,46,50),(24,36,78),(26,36,64),(28,38,100)]: n(5,t,2,k,v)
for j in range(16): n(5,26.5+j*.09,.12,36,34+j*4)   # roll into the last chord
swell(0,[(0,30),(4,58),(12,76),(16,88),(24,108),(28,122),(30,104),(32,70)]); swell(1,[(0,46),(8,72),(16,92),(28,122),(32,72)]); swell(2,[(0,40),(4,84),(16,92),(28,118),(32,70)])
swell(3,[(0,80),(16,84),(28,120),(32,70)]); swell(4,[(0,40),(16,56),(28,116),(32,72)]); swell(7,[(0,40),(16,48),(24,92),(28,118),(32,68)]); swell(8,[(0,60),(20,66),(28,112),(32,64)])
tr=mido.MidiTrack([mido.MetaMessage("set_tempo",tempo=mido.bpm2tempo(BPM))]); mid.tracks.append(tr); last=0
for t,m in sorted((e for v in ev.values() for e in v),key=lambda e:(e[0],e[1].type!="control_change")): tr.append(m.copy(time=t-last)); last=t
mid.save(TMP+"/cue.mid")
subprocess.run(["fluidsynth","-ni","-q","-r","48000","-g","0.5","-o","synth.reverb.room-size=0.85","-o","synth.reverb.width=60","-o","synth.reverb.level=0.75","-O","float","-T","raw","-F",TMP+"/cue.raw","/usr/share/sounds/sf2/FluidR3_GM.sf2",TMP+"/cue.mid"],check=True)
SR=48000; N=SR*30; x=np.fromfile(TMP+"/cue.raw",np.float32).reshape(-1,2); x=np.pad(x,((0,max(0,N-len(x))),(0,0)))[:N].astype(float)
x=signal.sosfilt(signal.butter(2,9500,"low",fs=SR,output="sos"),x,axis=0)         # take the digital edge off
x=x/np.abs(x).max()*.80
# ride the mix so the build is even and the last chord is the summit
tt=np.arange(N)/SR; x*=10**(np.interp(tt,[0,3.7,6,12,14,20,23.5,25.6,26.3,30],[8,4,2,-1.5,0,0,-3.5,-4,2.2,2.5])/20)[:,None]
# wind: slow, low band noise, fades as the orchestra rises
r=np.random.default_rng(1727); t=np.arange(N)/SR; w=np.stack([signal.sosfilt(signal.butter(2,[110,520],"band",fs=SR,output="sos"),r.normal(size=N)) for _ in"lr"],1); w/=w.std()
g=.55+.45*np.sin(2*np.pi*t/7.3+.6)*np.sin(2*np.pi*t/11.9); x+=w*(g*np.interp(t,[0,1.5,13,22,30],[0,.022,.016,.007,.004]))[:,None]
x*=np.interp(t,[0,.8,28.8,29.95,30],[0,1,1,0,0])[:,None]; x=np.tanh(x*1.05)
x=x/np.abs(x).max()*.84
with wave.open(OUT,"wb") as f: f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((x*32767).astype("<i2").tobytes())
print("peak",np.abs(x).max()); print("rms dB per 3.75s bar",[round(20*np.log10(x[int(i*3.75*SR):int((i+1)*3.75*SR)].std()+1e-9),1) for i in range(8)])
m=x.mean(1)
for i in range(8):
    q=np.abs(np.fft.rfft(m[int(i*3.75*SR):int((i+1)*3.75*SR)]*np.hanning(int(3.75*SR)))); f=np.argsort(q)[::-1][:400]*SR/int(3.75*SR); pk=[]
    for v in f:
        if v>30 and all(abs(np.log2(v/p))>.06 for p in pk): pk.append(v)
        if len(pk)==6: break
    print("bar",i+1,[mido_name(v) for v in pk])
