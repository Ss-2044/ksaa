"""4x enlargement of the supplied photo (Real-ESRGAN x4plus), blended with a plain
Lanczos enlargement so that texture is sharpened but nothing is redrawn.
usage: upscale.py WEIGHTS IN OUT x0,y0,x1,y1"""
import sys, torch, numpy as np
from torch import nn
from PIL import Image
import torch.nn.functional as F
class RDB(nn.Module):
    def __init__(s,n=64,g=32):
        super().__init__()
        for i in range(5): setattr(s,f"conv{i+1}",nn.Conv2d(n+i*g,g if i<4 else n,3,1,1))
    def forward(s,x):
        f=[x]
        for i in range(4): f.append(F.leaky_relu(getattr(s,f"conv{i+1}")(torch.cat(f,1)),.2))
        return s.conv5(torch.cat(f,1))*.2+x
class RRDB(nn.Module):
    def __init__(s): super().__init__(); s.rdb1,s.rdb2,s.rdb3=RDB(),RDB(),RDB()
    def forward(s,x): return s.rdb3(s.rdb2(s.rdb1(x)))*.2+x
class Net(nn.Module):
    def __init__(s):
        super().__init__(); c=lambda a,b:nn.Conv2d(a,b,3,1,1)
        s.conv_first=c(3,64); s.body=nn.Sequential(*[RRDB() for _ in range(23)]); s.conv_body=c(64,64)
        s.conv_up1=c(64,64); s.conv_up2=c(64,64); s.conv_hr=c(64,64); s.conv_last=c(64,3)
    def forward(s,x):
        l=lambda t:F.leaky_relu(t,.2); f=s.conv_first(x); f=f+s.conv_body(s.body(f))
        for u in (s.conv_up1,s.conv_up2): f=l(u(F.interpolate(f,scale_factor=2,mode="nearest")))
        return s.conv_last(l(s.conv_hr(f)))
torch.set_num_threads(4)
n=Net(); n.load_state_dict(torch.load(sys.argv[1],weights_only=True)["params_ema"]); n.eval()
im=Image.open(sys.argv[2]).convert("RGB").crop(tuple(map(int,sys.argv[4].split(",")))); W,H=im.size
x=torch.from_numpy(np.asarray(im).astype(np.float32)/255).permute(2,0,1)[None]
out=np.zeros((H*4,W*4,3),np.float32); T=180; P=12
with torch.inference_mode():
    for y in range(0,H,T):
        for z in range(0,W,T):
            a,b,c,d=max(0,y-P),min(H,y+T+P),max(0,z-P),min(W,z+T+P); y2,z2=min(H,y+T),min(W,z+T)
            o=n(x[:,:,a:b,c:d])[0].permute(1,2,0).numpy()
            out[y*4:y2*4,z*4:z2*4]=o[(y-a)*4:(y2-a)*4,(z-c)*4:(z2-c)*4]
        print(y,flush=True)
l=np.asarray(im.resize((W*4,H*4),3)).astype(np.float32)/255
Image.fromarray((np.clip(.7*out+.3*l,0,1)*255).round().astype(np.uint8)).save(sys.argv[3])
