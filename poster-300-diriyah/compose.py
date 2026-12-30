"""Assemble the poster.  usage: compose.py DIGITS.png OUT.png WIDTH [nologo]
Order: sky -> 300 -> sunset mist -> original buildings (untouched shapes) -> green text area -> emblem"""
import sys, cv2, numpy as np
D,OUT,W=sys.argv[1],sys.argv[2],int(sys.argv[3]); LOGO="nologo" not in sys.argv
H=W*4//3; U=W/1000; G=lambda a,s:cv2.GaussianBlur(a,(0,0),s*U)
rgb=lambda h:np.array([int(h[i:i+2],16)/255 for i in(0,2,4)],np.float32)
yy,xx=np.mgrid[0:H,0:W].astype(np.float32); xx/=U; yy/=U
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
lum=lambda a:(a@np.array([.3,.59,.11],np.float32))[...,None]
screen=lambda a,b:1-(1-np.clip(a,0,1))*(1-np.clip(b,0,1))
over=lambda b,c,a:b*(1-a)+c*a
def load(f,m=1): return cv2.imread(f,m)
ph=load("photo-4x.png")[...,::-1].astype(np.float32)/255; mk=load("photo-mask.png",0).astype(np.float32)/255
PH=round(W*ph.shape[0]/ph.shape[1]); T=round(290*U)
ph=cv2.resize(ph,(W,PH),interpolation=cv2.INTER_AREA); mk=cv2.resize(mk,(W,PH),interpolation=cv2.INTER_AREA)
# --- sky: the photo's own sky, continued upwards by a softened reflection
hole=ph.copy(); w=1-(mk>.02).astype(np.float32); w=cv2.erode(w,np.ones((9,9)))
for s in (6,30,90): # fill behind the buildings so no clay colour bleeds into the sky
    b=G(ph*w[...,None],s)/(G(w,s)[...,None]+1e-4); hole=np.where((w<.5)[...,None]&(G(w,s)>.02)[...,None]&(hole==ph),b,hole)
c=int(50*U); src=hole[c:]                                    # skip the rounded screenshot corners
up=src[:T+c][::-1]; sky=np.vstack([up,src]); sky=np.vstack([sky,np.repeat(sky[-1:],max(0,H-len(sky)),0)])[:H]
t=(ss(T-90*U,T+110*U,yy*U))[...,None]; sky=G(sky,14)*(1-t)+sky*t
L=lum(sky); warm=np.where(L<.62,over(rgb("A8743C"),rgb("EBBE74"),np.clip((L-.42)/.20,0,1)),over(rgb("EBBE74"),rgb("FFEDBE"),np.clip((L-.62)/.33,0,1)))
sky=over(sky,warm,.80); sky=np.clip(sky+1.5*(sky-G(sky,45)),0,1)
r=lambda x,y,sx,sy:np.exp(-(((xx-x)/sx)**2+((yy-y)/sy)**2))[...,None]
sky=over(sky,sky*rgb("FFE2AE"),ss(420,640,yy)[...,None]); sky=screen(sky,r(560,780,640,280)*rgb("FFB84A")*.50); sky=over(sky,rgb("FFF4DC"),np.clip(r(500,140,300,185)*1.25,0,.93))
# --- the 300, standing behind the palace
d=cv2.cvtColor(load(D,-1),cv2.COLOR_BGRA2RGBA).astype(np.float32)/65535
dw=round(935*U); dh=round(dw*d.shape[0]/d.shape[1]); pre=d[...,:3]*d[...,3:]; k=cv2.INTER_AREA if dw<d.shape[1] else cv2.INTER_CUBIC
pre=cv2.resize(pre,(dw,dh),interpolation=k); al=np.clip(cv2.resize(d[...,3],(dw,dh),interpolation=k),0,1)
x0,y0=(W-dw)//2,round(248*U); A=np.zeros((H,W,1),np.float32); C=np.zeros((H,W,3),np.float32)
A[y0:y0+dh,x0:x0+dw,0]=al; C[y0:y0+dh,x0:x0+dw]=np.clip(pre,0,1)
im=sky*(1-.10*G(A[...,0],14)[...,None]); im=im*(1-A)+C
mist=(ss(600,810,yy)*.72)[...,None]; im=over(im,over(rgb("F6CE86"),rgb("FFE3A8"),r(560,770,300,160)),mist)
# --- original buildings: colour grade only
B=np.zeros((H,W,3),np.float32); M=np.zeros((H,W,1),np.float32); n=min(PH,H-T)
B[T:T+n]=ph[:n]; M[T:T+n,:,0]=mk[:n]
if T+n<H: B[T+n:]=B[T+n-1]; M[T+n:]=1
det=B-G(B,1.6); g=B+det*.35; g=np.clip(g,0,1); g=g+.16*(g-.5)*(1-np.abs(2*g-1))*2
l=lum(g); g=over(g,l*np.array([1.22,.95,.60],np.float32),.28)
g=over(g*rgb("D9E6D2"),g*np.array([1.10,1.02,.88],np.float32),ss(.12,.5,l[...,0])[...,None])   # green in the deepest shadows, gold in the lights
sun=r(560,790,430,300); g=screen(g*(.86+.34*sun),sun*rgb("FF9E30")*.13)
wrap=G(1-M[...,0],7)[...,None]*M; g=screen(g,wrap*rgb("FFC766")*.42)
im=im*(1-M)+g*M
# --- atmosphere
hi=np.clip(im-.82,0,1); im=screen(im,G(hi,22)*.7); im=screen(im,r(565,770,250,170)*rgb("FFB548")*.20)
im*=1-.30*np.clip(((xx-500)/500)**2*.55*ss(250,900,yy)+0,0,1)[...,None]
# --- Saudi green text area under a fine gold line
im*=1-.62*(ss(960,1150,yy)[...,None]**1.3)*np.array([1,.86,.92],np.float32)      # foreground settles into shadow
gr=over(rgb("07543A"),rgb("022E1E"),np.clip(((xx-500)/620)**2+ss(1200,1420,yy)*.4,0,1)[...,None])
im=over(im,gr,np.clip((yy-1144)*U,0,1)[...,None])
ln=np.clip((yy-1142)*U,0,1)*np.clip((1145.4-yy)*U,0,1)
im=over(im,over(rgb("A9712A"),rgb("FFDF96"),r(520,1143,360,900)),ln[...,None])
im+=np.random.default_rng(300).normal(0,.008,(H,W,1)).astype(np.float32)
im=np.clip(im,0,1)
if LOGO:
    lg=load("../poster-300/logo-cut.png",-1).astype(np.float32)/255; h=round(228*U); w2=round(h*lg.shape[1]/lg.shape[0])
    p=cv2.resize(lg[...,2::-1]*lg[...,3:],(w2,h),interpolation=cv2.INTER_AREA); q=cv2.resize(lg[...,3],(w2,h),interpolation=cv2.INTER_AREA)[...,None]
    x,y=(W-w2)//2,round(34*U); im[y:y+h,x:x+w2]=im[y:y+h,x:x+w2]*(1-q)+p
cv2.imwrite(OUT,(im[...,::-1]*255).round().astype(np.uint8))
