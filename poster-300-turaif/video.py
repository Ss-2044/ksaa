"""12 s film of the minimal poster; the last frames are the poster itself.  usage: video.py LAYERDIR OUT.mp4"""
import sys, subprocess, shutil, cv2, numpy as np
D,OUT=sys.argv[1:3]; W,H,FPS,SEC=1080,1350,30,12
try: FF=shutil.which("ffmpeg") or __import__("imageio_ffmpeg").get_ffmpeg_exe()
except ImportError: sys.exit("ffmpeg missing")
Z=1.09; bg=cv2.resize(cv2.imread("backdrop-minimal.png"),(round(W*Z),round(H*Z)),interpolation=cv2.INTER_AREA).astype(np.float32)/255
lay={}
for k in("emblem","num","phrase","neo"):
    a=cv2.imread(f"{D}/L_{k}.png",-1).astype(np.float32)/255; ys,xs=np.where(a[...,3]>0); s=np.s_[ys.min():ys.max()+1,xs.min():xs.max()+1]
    lay[k]=(s,a[s][...,:3],a[s][...,3:])
ease=lambda t:t*t*t*(t*(6*t-15)+10); seg=lambda t,a,d:ease(min(1,max(0,(t-a)/d)))
START=dict(emblem=(3.0,1.8),num=(4.8,1.8),phrase=(5.9,1.6),neo=(7.4,1.6))
yy,xx=np.mgrid[0:H,0:W].astype(np.float32); sand=np.array([218,233,241],np.float32)/255
dusk=np.array([.54,.62,.69],np.float32)
p=subprocess.Popen([FF,"-y","-loglevel","error","-f","rawvideo","-pix_fmt","bgr24","-s",f"{W}x{H}","-r",str(FPS),"-i","-","-c:v","libx264","-preset","medium","-crf","15","-pix_fmt","yuv420p","-colorspace","bt709","-color_primaries","bt709","-color_trc","bt709","-vf","scale=out_color_matrix=bt709","-movflags","+faststart",OUT],stdin=subprocess.PIPE)
cx,cy=W/2,H*.72
for f in range(FPS*SEC):
    t=f/FPS; z=1+.08*(1-seg(t,-3.2,12.6)); s=z/Z                       # slow pull back, settles on the poster framing
    im=cv2.warpAffine(bg,np.float32([[s,0,cx-z*cx],[0,s,cy-z*cy]]),(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    # first light: crosses the walls from right to left, then evens out
    k=seg(t,.4,5.6); edge=1.25-3.35*k; m=np.clip((xx/W+.18*(yy/H)-edge)/2.0,0,1); m=(m*m*(3-2*m))[...,None]
    im=im*(dusk*(1-m)+m)
    im=sand*.0+im*seg(t,-.35,1.5)+sand*(1-seg(t,-.35,1.5))
    for n,(sl,c,a) in lay.items():
        o=seg(t,*START[n])
        if o>0: im[sl]=im[sl]*(1-a*o)+c*a*o
    p.stdin.write((np.clip(im,0,1)*255+.5).astype(np.uint8).tobytes())
p.stdin.close(); sys.exit(p.wait())
