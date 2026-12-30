"""Grade the render and place the emblem.  usage: compose.py RENDER OUT"""
import sys, numpy as np
from PIL import Image
import bpy
from scipy import ndimage as nd
b=bpy.data.images.load(sys.argv[1]); b.colorspace_settings.name="Non-Color"
W,H=b.size; a=np.empty(W*H*4,np.float32); b.pixels.foreach_get(a); im=a.reshape(H,W,4)[::-1,:,:3].copy()
yy,xx=np.mgrid[0:H,0:W].astype(np.float32); x=xx/W-.5; y=yy/H
# highlight bloom (quarter size is enough for a wide blur)
s=im[::4,::4]; hi=np.clip(s-.80,0,1)*(s.max(-1,keepdims=True)>.8)
gl=nd.gaussian_filter(hi,(W/4*.02,W/4*.02,0))
gl=np.dstack([np.asarray(Image.fromarray(gl[...,c]).resize((W,H),2)) for c in range(3)])
im=1-(1-np.clip(im,0,1))*(1-np.clip(gl*.7,0,1))
# gentle contrast + vignette, strongest at the lower corners
im=im+.10*(im-.5)*(1-np.abs(2*im-1))*2
v=np.clip((x**2*1.3+np.clip(y-.66,0,1)**2*1.3),0,1); v=v*np.clip((y-.45)*4,.25,1)
im*=(1-.85*v)[...,None]
im+=np.random.default_rng(300).normal(0,.006,(H,W,1)).astype(np.float32)
P=Image.fromarray((np.clip(im,0,1)*255).round().astype(np.uint8)).convert("RGBA")
lg=Image.open("logo-cut.png"); lh=round(H*.262); lw=round(lh*lg.width/lg.height)
P.alpha_composite(lg.resize((lw,lh),Image.Resampling.LANCZOS),((W-lw)//2,round(H*.05)))
P=P.convert("RGB"); P.save(sys.argv[2],dpi=(W/19.685,)*2)
