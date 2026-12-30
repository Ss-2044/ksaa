"""30 s vertical documentary built only from the supplied photographs.
usage: film.py OUT.mp4 WIDTH [nostatement] | film.py --sheet OUT.png t1 t2 ...
Buildings are never redrawn: photos are enlarged, graded, and moved; only plain sky is continued upwards."""
import sys, subprocess, cv2, numpy as np
from multiprocessing import Pool
FPS,SEC=30,30
SHEET=sys.argv[1]=="--sheet"; OUT=sys.argv[2] if SHEET else sys.argv[1]; W=432 if SHEET else int(sys.argv[2]); H=W*16//9; U=W/2160
STATEMENT="nostatement" not in sys.argv
cv2.setNumThreads(1 if not SHEET else 4)
hx=lambda s:np.array([int(s[i:i+2],16) for i in(4,2,0)],np.float32)
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
ease=lambda t:t*t*t*(t*(6*t-15)+10); seg=lambda t,a,b:float(ease(min(1,max(0,(t-a)/(b-a)))))
lerp=lambda a,b,k:a+(b-a)*k
def grade(p,gain,sat=1.0,con=.10):
    p=p.astype(np.float32)/255*np.array(gain,np.float32); g=(p@np.array([.11,.59,.30],np.float32))[...,None]
    p=np.clip(g+(p-g)*sat,0,1); p=p+con*(p-.5)*(1-np.abs(2*p-1))*2
    return p
def sky_up(p,ext,y0,mirror):
    """continue the plain sky above row y0"""
    h,w=p.shape[:2]; c=np.zeros((h+ext,w,3),np.float32); c[ext:]=p; T=ext+y0
    row=cv2.GaussianBlur(cv2.resize(p[y0:y0+90],(w,1),interpolation=cv2.INTER_AREA),(0,0),w/9,borderType=cv2.BORDER_REPLICATE)
    if mirror:
        m=p[y0:y0+T] if y0+T<=h else np.vstack([p[y0:],np.repeat(p[-1:],T-(h-y0),0)]); m=cv2.GaussianBlur(m[::-1],(0,0),45)
        k=ss(0,430,np.arange(T,dtype=np.float32)[::-1])[:,None,None]; up=m*(1-k)+row*k
    else: up=np.repeat(row,T,0)
    c[:T]=up; n=380; k=ss(0,n,np.arange(n,dtype=np.float32))[:,None,None]; c[T:T+n]=up[-1:]*(1-k)+c[T:T+n]*k
    return c
u8=lambda a:(np.clip(a,0,1)*255+.5).astype(np.uint8)
EA,EC=2100,1500
A=u8(sky_up(grade(cv2.imread("sunset-4x.png"),[.97,1.0,1.02]),EA,200,False))
Bp=grade(cv2.imread("windows-4x.png"),[.86,.985,1.03],.90)
# the one cool element, the sky, is brought into the film's evening palette (building pixels excluded by hue)
raw=cv2.imread("windows-4x.png").astype(np.float32); m=cv2.GaussianBlur(ss(-14,8,raw[...,0]-raw[...,2]),(0,0),1.5)[...,None]*(np.arange(raw.shape[0])<1100)[:,None,None]
l=(Bp@np.array([.11,.59,.30],np.float32))[...,None]; Bp=Bp*(1-m)+(l*np.array([.80,.95,1.05],np.float32)*1.0)*m; B=u8(Bp)
fg=np.zeros(B.shape[:2],np.uint8); pts=[(134,0),(131,50),(130,120),(135,190),(136,300),(140,400),(142,600),(146,650),(145,800),(145,973)]
cv2.fillPoly(fg,[np.array([[0,0]]+[[(x-3)*4,y*4] for x,y in pts]+[[0,3892]],np.int32)],255); fg=cv2.GaussianBlur(fg,(0,0),4)
Cp=grade(cv2.imread("../poster-300-diriyah/photo-4x.png"),[.98,1.0,1.02],.92); C=u8(sky_up(Cp,EC,210,True))
# evening tone in the upper sky only, so the pale number reads without any effect on it
Cq=1-.24*np.exp(-((np.arange(C.shape[1])[None]-1835)/1500.)**2-((np.arange(C.shape[0])[:,None]-EC-380)/820.)**2).astype(np.float32)
Cm=np.zeros(C.shape[:2],np.uint8); Cm[EC:]=cv2.imread("../poster-300-diriyah/photo-mask.png",0)
Cq=Cq+(1-Cq)*(Cm/255.).astype(np.float32); C=(C*Cq[...,None]+.5).astype(np.uint8)
def rgba(f,h=None,w=None):
    a=cv2.imread(f,-1).astype(np.float32); y,x=np.where(a[...,3]>0); a=a[y.min():y.max()+1,x.min():x.max()+1]; al=a[...,3:]/255; pre=np.dstack([a[...,:3]*al,al*255])
    k=(h/a.shape[0]) if h else (w/a.shape[1] if w else 1); return cv2.resize(pre,(round(a.shape[1]*k),round(a.shape[0]*k)),interpolation=cv2.INTER_AREA if k<1 else cv2.INTER_CUBIC)
# "300" lives in the sky plate itself, behind the walls, so it moves with the scene
num=rgba("t_num.png",w=1240)[...,3]/255; nh,nw=num.shape; Cn=np.zeros(C.shape[:2],np.float32); nx,ny=1835-nw//2,EC+175; Cn[ny:ny+nh,nx:nx+nw]=num
fall=np.ones_like(Cn); fall[ny:ny+nh]=np.linspace(1,.90,nh)[:,None]; Cn=u8(Cn*fall*(1-Cm/255.))
def cam(p,cx,cy,w,flags=cv2.INTER_LINEAR):
    s=W/w
    if s<.5: # preview only
        q=cv2.resize(p,None,fx=.25,fy=.25,interpolation=cv2.INTER_AREA); return cam(q,cx/4,cy/4,w/4)
    return cv2.warpAffine(p,np.float32([[s,0,W/2-cx*s],[0,s,H/2-cy*s]]),(W,H),flags=cv2.INTER_CUBIC if s>1.05 else flags,borderMode=cv2.BORDER_REPLICATE)
def mix(a,b,m): # uint8 blend, m uint8 mask or scalar
    if np.isscalar(m): return cv2.addWeighted(a,1-m,b,m,0)
    m3=cv2.merge([m]*3); return cv2.add(cv2.multiply(a,255-m3,scale=1/255),cv2.multiply(b,m3,scale=1/255))
def sc1(t): # slow push towards the palace
    k=.5*seg(t,-2.5,8.5)+.5*np.clip((t+.5)/7.6,0,1); return cam(A,lerp(1545,1300,k),EA+lerp(890,1130,k),lerp(2080,1560,k))
def sc2(t): # lateral move; the near wall slides in front of the courtyard (true parallax, only ever covering)
    k=np.clip((t-5.6)/(10.4-5.6),0,1); k=.35*ease(k)+.65*k; cx=lerp(1915,1330,k); w=1950; L0=1915-w/2; s=.38*(1915-cx); cy=1945
    im=cam(B,cx,cy,w); return mix(im,cam(B,cx-s,cy,w),cam(fg,cx-s,cy,w))
def sc3(t): # along the brickwork, then one continuous widening to the skyline and the number
    a=seg(t,9.0,14.5); b=.5*seg(t,12.2,21.8)+.5*seg(t,12.8,20.4); w=lerp(1270,2050,b); bot=lerp(2560,2690,b)
    cx=lerp(lerp(2150,1530,a),1826,b); cy=EC+bot-w*8/9; im=cam(C,cx,cy,w)
    o=seg(t,16.7,18.9)*.97
    if o>0:
        m=cam(Cn,cx,cy,w); im=mix(im,np.full_like(im,(226,243,252)),cv2.convertScaleAbs(m,alpha=o))
    return im
SAND=hx("EBDFC9"); yy=(np.arange(H,dtype=np.float32)/U)[:,None]
low=np.repeat(u8(ss(1010,1540,yy)),W,1); sand=np.full((H,W,3),SAND,np.uint8)
emb=rgba("../poster-300/logo-cut.png",h=round(860*U)); l1=rgba("t_line1.png"); l2=rgba("t_line2.png"); neo=rgba("neo-brown.png",w=round(270*U))
if U!=1: l1,l2=[cv2.resize(q,None,fx=U,fy=U,interpolation=cv2.INTER_AREA) for q in(l1,l2)]
def put(im,q,yc,o):
    h,w=q.shape[:2]; x,y=(W-w)//2,round(yc*U)-h//2; r=im[y:y+h,x:x+w].astype(np.float32); im[y:y+h,x:x+w]=(r*(1-q[...,3:]/255*o)+q[...,:3]*o+.5).clip(0,255).astype(np.uint8)
def sc4(t): # settle
    k=seg(t,17.5,29.0); w=lerp(2330,2500,k); im=cam(A,1335,EA+lerp(300,330,k)+w*8/9-lerp(130,150,k),w); im=mix(im,sand,low)
    o=seg(t,21.7,23.4)
    if o: put(im,emb,1985,o)
    if STATEMENT:
        for q,y,a in((l1,2620,22.9),(l2,2800,25.0)):
            o=seg(t,a,a+1.7)
            if o: put(im,q,y,o)
    return im
X=np.arange(W,dtype=np.float32)/W-.5; Y=np.arange(H,dtype=np.float32)/H-.5
vig=1-.30*np.clip((X[None]**2*1.6+Y[:,None]**2*1.1),0,1); vig=cv2.merge([vig]*3)
R=np.random.default_rng(300); grain=cv2.GaussianBlur(R.normal(0,1,(H+64,W+64)).astype(np.float32),(0,0),max(.4,.8*U)); grain/=grain.std(); gp,gn=[cv2.merge([np.clip(s*grain*2.0,0,255).round().astype(np.uint8)]*3) for s in(1,-1)]
SC=[(sc1,0,6.6),(sc2,5.8,10.2),(sc3,9.3,22.2),(sc4,20.9,99)]
def frame(i):
    t=i/FPS; im=None
    for f,a,b in SC:
        if a<=t<b:
            n=f(t); im=n if im is None else mix(im,n,seg(t,a,pb))
        pb=b
    v=1-seg(t,20.9,23); 
    im=cv2.multiply(im,(vig*v+(1-v)),dtype=cv2.CV_8U) if v>0 else im
    a,b=np.random.default_rng(i).integers(0,64,2); s=np.s_[a:a+H,b:b+W]; im=cv2.subtract(cv2.add(im,gp[s]),gn[s])
    h,w=neo.shape[:2]; x,y=round(130*U),round(300*U); r=im[y:y+h,x:x+w].astype(np.float32); o=.92*seg(t,1.4,3.2)   # quiet corner mark, whole film
    im[y:y+h,x:x+w]=(r*(1-neo[...,3:]/255*o)+neo[...,:3]*o+.5).clip(0,255).astype(np.uint8)
    f=seg(t,.15,2.4); return im if f>=1 else cv2.convertScaleAbs(im,alpha=f)
def part(a):
    n,i,j=a; o=f"{OUT}.{n}.mp4"
    p=subprocess.Popen(["ffmpeg","-y","-loglevel","error","-f","rawvideo","-pix_fmt","bgr24","-s",f"{W}x{H}","-r",str(FPS),"-i","-","-vf","scale=out_color_matrix=bt709:out_range=tv","-c:v","libx264","-preset","veryfast","-crf","18","-threads","1","-pix_fmt","yuv420p","-colorspace","bt709","-color_primaries","bt709","-color_trc","bt709",o],stdin=subprocess.PIPE)
    for f in range(i,j): p.stdin.write(frame(f).tobytes())
    p.stdin.close(); assert p.wait()==0; print("part",n,flush=True); return o
if __name__=="__main__":
    if SHEET: cv2.imwrite(OUT,np.hstack([frame(round(float(t)*FPS)) for t in sys.argv[3:]]))
    else:
        cuts=[0,110,220,330,440,550,660,750,825,900]
        jobs=[(n,a,b) for n,(a,b) in enumerate(zip(cuts,cuts[1:]))]; base=[x[5:] for x in sys.argv if x.startswith("from=")]
        if base: jobs=jobs[4:]                       # re-render only from 14.7 s, the opening shots are unchanged
        with Pool(4) as po: P=po.map(part,jobs,chunksize=1)
        if base: P=[f"{base[0]}.{n}.mp4" for n in range(4)]+P
        open(OUT+".txt","w").write("".join(f"file '{p}'\n" for p in P))
        subprocess.run(["ffmpeg","-y","-loglevel","error","-f","concat","-safe","0","-i",OUT+".txt","-i","music.wav","-c:v","copy","-c:a","aac","-b:a","256k","-shortest","-movflags","+faststart",OUT],check=True)
