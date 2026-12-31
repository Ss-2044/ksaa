"""Two alternative original 30 s cues (FluidR3 GM samples).  usage: music_alt.py heritage|piano TMPDIR OUT.wav
72 bpm, bar = 3.333 s: bar 6 (16.7 s) = 300, bar 8 (23.3 s) = emblem, bar 9 (26.7 s) = last chord."""
import mido, subprocess, sys, numpy as np, soundfile as sf
from scipy import signal
KIND,TMP,OUT=sys.argv[1:4]; TPB=480; BPM=72; ev={}; R=np.random.default_rng(7)
M=mido.Message
def ch(c,prog,vol,pan,rev=80,bend=0):
    ev[c]=[(0,M("program_change",channel=c,program=prog)),(0,M("control_change",channel=c,control=7,value=vol)),(0,M("control_change",channel=c,control=10,value=pan)),(0,M("control_change",channel=c,control=91,value=rev)),(0,M("pitchwheel",channel=c,pitch=bend))]
def n(c,b,d,k,v):
    b=max(0,b+R.normal(0,.008)); ev[c]+=[(int(b*TPB),M("note_on",channel=c,note=k,velocity=int(np.clip(v+R.normal(0,2),1,127)))),(int((b+d)*TPB),M("note_off",channel=c,note=k,velocity=0))]
def swell(c,pts):
    for t in np.arange(0,37,.2): ev[c].append((int(t*TPB),M("control_change",channel=c,control=11,value=int(np.interp(t,*zip(*pts))))))
def line(cs,L,off=0,leg=.05):
    for t,d,k,v in L:
        for c in cs: n(c,t,d+leg,k+off,v)
if KIND=="heritage":            # maqam Hijaz on D: D Eb F# G A Bb C
    ch(0,24,112,58,70,-90); ch(1,24,96,64,70,110)          # two slightly detuned gut courses = oud character
    ch(2,77,84,78,110); ch(3,48,78,54,100); ch(4,43,96,70,90); ch(5,116,92,64,85); ch(6,15,56,40,95); ch(7,42,84,76,95); ch(8,52,58,64,110)
    oud=[(.3,1.6,50,74),(2,.5,57,66),(2.5,.5,58,64),(3,1.3,57,70),(4.5,.5,55,64),(5,.5,54,66),(5.5,.5,51,62),(6,2,50,74),
         (8,.5,57,70),(8.5,.5,58,66),(9,.5,60,70),(9.5,.5,58,64),(10,1.5,57,74),(11.5,.5,55,62),(12,.5,54,68),(12.5,.5,55,64),(13,1,57,70),(14,.5,55,64),(14.5,.5,54,62),(15,1,51,68),
         (16,1,50,74),(17,.5,54,66),(17.5,.5,57,68),(18,1,62,76),(19,.5,60,68),(19.5,.5,58,66)]
    line((0,1),oud,0,.5)
    for b in range(5,8):
        for i,k in enumerate(((50,57,62,57,54,57,62,57),(55,58,62,58,55,58,62,58),(48,55,60,55,51,55,58,55))[b-5]): n(0,b*4+i*.5,.9,k,62); n(1,b*4+i*.5,.9,k,56)
    line((2,),[(8,1.5,69,64),(9.5,.5,70,60),(10,2,69,66),(12,1,67,62),(13,.5,66,60),(13.5,2.3,67,66),(16,3.5,62,64),
               (20,1.5,69,80),(21.5,.5,70,76),(22,1.5,74,84),(23.5,.5,72,76),(24,1.5,70,80),(25.5,.5,69,76),(26,2,67,80),(28,1,69,82),(29,1,70,84),(30,1,72,86),(31,1,70,84),(32,4,74,88)])
    line((7,),[(20,2,50,78),(22,2,57,80),(24,3,58,82),(27,1,57,78),(28,2,55,82),(30,2,51,84),(32,4,50,90)])
    H=[(38,(50,57)),(38,(50,57)),(38,(50,57,62)),(43,(55,58,62)),(38,(50,54,57,62)),(38,(54,57,62,66)),(43,(55,58,62,67)),(36,(55,60,63,67)),(38,(57,62,66,69))]
    for i,(b,v) in enumerate(H):
        L=4.1 if i<8 else 4.6
        n(4,i*4,L,b,58+i*5)
        if i>=2:
            for k in v: n(3,i*4,L,k,44+i*6)
        if i>=5:
            for k in v[1:]: n(8,i*4,L,k,50+i*4)
    for b in range(2,8):         # slow, dignified frame-drum pulse
        s=34+b*7
        for t,k,a in((0,38,1),(1.5,50,.42),(2,38,.72),(3,50,.45),(3.5,50,.32)): n(5,b*4+t,1,k,s*a+14)
    n(5,32,3,36,104); [n(5,30.6+j*.115,.12,38,26+j*5) for j in range(12)]
    for j,k in enumerate((62,66,69,74,78,81)): n(6,32+j*.09,3,k,62)
    swell(3,[(0,30),(8,58),(20,92),(32,122),(35,90)]); swell(2,[(0,90),(20,104),(32,118),(35,60)]); swell(4,[(0,60),(20,96),(35,96)]); swell(7,[(0,70),(32,116),(35,80)]); swell(8,[(0,40),(20,70),(32,112),(35,70)])
    lp=8500
else:                            # intimate piano, then strings; F major with a D minor heart
    ch(0,0,104,60,95); ch(1,49,84,58,105); ch(2,42,94,76,95); ch(3,43,88,70,90); ch(4,48,72,46,105); ch(5,60,70,48,100); ch(6,47,74,64,90); ch(7,52,54,64,115)
    H=[(38,(57,62,65,69)),(34,(53,58,62,65)),(41,(57,60,65,69)),(36,(55,60,64,67)),(38,(57,62,65,69)),(34,(58,62,65,70)),(41,(57,60,65,72)),(36,(55,60,64,72)),(41,(57,60,65,69))]
    for i,(b,v) in enumerate(H):
        t=i*4; s=40+i*4
        n(0,t,3.9,b+(12 if b<36 else 0),s+6)
        if i<8:
            for j,k in enumerate((v[0],v[1],v[2],v[1],v[3],v[2],v[1],v[2])): n(0,t+j*.5,1.4,k,s-6+(4 if j==0 else 0))
        else:
            for j,k in enumerate((41,53,60,65,69,72,77)): n(0,t+j*.07,4.2,k,74)
        if i>=2:
            for k in v[:3]: n(1,t,4.15,k,42+i*6)
            n(3,t,4.1,b,50+i*5)
        if i>=5:
            for k in v[1:]: n(4,t,4.15,k+12,40+i*6); n(7,t,4.15,k,48+i*4)
    line((0,),[(4,1.5,77,58),(5.5,.5,76,50),(6,2,74,56),(8,1.5,72,58),(9.5,.5,74,54),(10,2,69,58),(12,1,72,60),(13,1,74,60),(14,2,67,58),(16,3,69,60)],0,.4)
    line((2,),[(12,2,55,62),(14,2,60,66),(16,2,62,70),(18,2,65,74),(20,3,62,80),(23,1,65,80),(24,3,69,86),(27,1,67,82),(28,2,64,86),(30,2,67,88),(32,4,65,92)])
    line((5,),[(20,2,65,66),(22,2,70,70),(24,4,72,76),(28,2,72,78),(30,2,76,82),(32,4,77,86)],-12)
    for t,k,v in((20,34,52),(24,41,58),(28,36,66),(32,41,92)): n(6,t,2,k,v)
    swell(1,[(0,40),(8,60),(20,94),(32,120),(35,80)]); swell(2,[(0,70),(20,100),(32,120),(35,70)]); swell(3,[(0,60),(20,90),(35,90)]); swell(4,[(0,40),(20,66),(32,116),(35,70)]); swell(5,[(0,70),(32,110),(35,70)]); swell(7,[(0,40),(20,66),(32,108),(35,70)])
    lp=11000
mid=mido.MidiFile(ticks_per_beat=TPB); tr=mido.MidiTrack([mido.MetaMessage("set_tempo",tempo=mido.bpm2tempo(BPM))]); mid.tracks.append(tr); last=0
for t,m in sorted((e for v in ev.values() for e in v),key=lambda e:(e[0],e[1].type.startswith("note"))): tr.append(m.copy(time=t-last)); last=t
P=f"{TMP}/{KIND}"; mid.save(P+".mid")
subprocess.run(["fluidsynth","-ni","-q","-r","48000","-g","0.45","-o","synth.reverb.room-size=0.82","-o","synth.reverb.width=60","-o","synth.reverb.level=0.7","-O","float","-T","raw","-F",P+".raw","/usr/share/sounds/sf2/FluidR3_GM.sf2",P+".mid"],check=True)
SR=48000; N=SR*30; B=N//9; x=np.fromfile(P+".raw",np.float32).reshape(-1,2).astype(float); x=np.pad(x,((0,max(0,N-len(x))),(0,0)))[:N]
x=signal.sosfilt(signal.butter(2,lp,"low",fs=SR,output="sos"),x,axis=0)
# even build: each bar is steered to a planned loudness, last chord is the summit
goal=np.array([-25,-24,-22.5,-21.5,-20.5,-18.5,-17,-15.8,-14.6]); lv=np.array([20*np.log10(x[i*B:(i+1)*B].std()+1e-9) for i in range(9)]); t=np.arange(N)/SR
g=np.interp(t,(np.arange(9)+.5)*30/9,np.clip(goal-lv,-24,24)); x*=10**(g/20)[:,None]
if KIND=="heritage":
    r=np.random.default_rng(3); w=np.stack([signal.sosfilt(signal.butter(2,[110,520],"band",fs=SR,output="sos"),r.normal(size=N)) for _ in"lr"],1); w/=w.std(); x+=w*(np.interp(t,[0,1.5,13,22,30],[0,.014,.010,.004,.002])*(.6+.4*np.sin(t*.9)))[:,None]
x*=np.interp(t,[0,.25,28.6,29.95,30],[0,1,1,0,0])[:,None]; x=np.tanh(x*1.3); x*=.84/np.abs(x).max(); sf.write(OUT,x,SR,subtype="PCM_16")
print(KIND,"bars dB",[round(float(20*np.log10(x[i*B:(i+1)*B].std())),1) for i in range(9)]); nm=['C','C#','D','Eb','E','F','F#','G','Ab','A','Bb','B']; m=x.mean(1)
for i in range(9):
    q=np.abs(np.fft.rfft(m[i*B:(i+1)*B]*np.hanning(B))); c=np.zeros(12)
    for f in np.argsort(q)[::-1][:300]:
        h=f*SR/B
        if 60<h<1200: c[round(69+12*np.log2(h/440))%12]+=q[f]
    print(i+1,[nm[k] for k in np.argsort(c)[::-1][:4]],end=" ")
print()
