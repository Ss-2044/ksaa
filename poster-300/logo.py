"""Cut the supplied emblem off its white background. Shapes, proportions and
colours stay as supplied: only the white is removed, then a plain Lanczos resize."""
import numpy as np
from PIL import Image
from scipy import ndimage as nd
K=3
src=np.asarray(Image.open("logo-source.jpg").convert("RGB")).astype(np.float32)
ys,xs=np.where(src.min(-1)<200); y0,y1,x0,x1=ys.min()-6,ys.max()+7,xs.min()-6,xs.max()+7
print("emblem box",x0,y0,x1,y1); im=src[y0:y1,x0:x1]
PAL=np.array([[2,88,45],[26,65,44],[216,142,87],[102,51,10]],np.float32)
ink=255-PAL
dist=np.abs(im[:,:,None,:]-PAL).sum(-1); solid=dist.min(-1)<45
lab=np.where(solid,dist.argmin(-1),-1)
# one colour per connected shape, except orange/green contacts stay separate
warm=(im[...,0]>im[...,1]+12)
for grp in (warm,~warm):
    cc,n=nd.label((im.min(-1)<215)&grp,np.ones((3,3)))
    for i in range(1,n+1):
        s=cc==i; v=lab[s&(lab>=0)]
        if len(v): lab[s]=np.bincount(v).argmax()
idx=nd.distance_transform_edt(lab<0,return_distances=False,return_indices=True); lab=lab[idx[0],idx[1]]
I=ink[lab]; a=np.clip(((255-im)*I).sum(-1)/(I**2).sum(-1),0,1); a[a<.05]=0
H,W=a.shape
up=np.asarray(Image.fromarray(a.astype(np.float32)).resize((W*K,H*K),Image.Resampling.LANCZOS))
A=np.clip((up-.5)*1.35+.5,0,1); A[up<.04]=0
L=np.asarray(Image.fromarray(lab.astype(np.uint8)).resize((W*K,H*K),0))
o=Image.fromarray(np.dstack([PAL[L],A*255]).round().astype(np.uint8),"RGBA")
w=Image.new("RGBA",o.size,"white"); w.alpha_composite(o); w=w.convert("RGB")
b=np.asarray(w.resize((W,H),Image.Resampling.BOX)).astype(float)
print("mean abs diff vs source",np.abs(b-im).mean(),"p99.9",np.percentile(np.abs(b-im),99.9),o.size)
o.save("logo-cut.png")
c=Image.new("RGB",(w.width*2,w.height)); c.paste(Image.fromarray(im.astype(np.uint8)).resize(w.size,3),(0,0)); c.paste(w,(w.width,0))
c.save("logo-compare.png")
