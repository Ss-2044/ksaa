"""Restrained Najdi engraving (height map) for each digit face, inset from the edge."""
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as nd
STRETCH=1.32
f=ImageFont.truetype("../poster-300/AbrilFatface-Regular.ttf",2000)
for ch in "30":
    l,t,r,b=f.getbbox(ch); g=Image.new("L",(r-l,b-t)); ImageDraw.Draw(g).text((-l,-t),ch,font=f,fill=255)
    g=g.resize((g.width,int(g.height*STRETCH)))
    m=np.asarray(g)>127; W,H=g.size
    p=Image.new("L",(W,H),255); d=ImageDraw.Draw(p); u=H/40
    cx=W/2; y=0; row=0
    def tri(x,y,s,h,up): d.polygon([(x-s/2,y+h),(x+s/2,y+h),(x,y)] if up else [(x-s/2,y),(x+s/2,y),(x,y+h)],fill=0)
    def line(y): d.rectangle((0,y-u*.07,W,y+u*.07),fill=0)
    n=int(W/u/2)+3
    # restrained: three rows of the triangular openings seen on the palace wall
    for c in (.30,.50,.70):
        y=H*c-u*.8; line(y-u*.45); line(y+u*2.05)
        for i in range(-n,n+1): tri(cx+i*u*1.9,y,u*1.25,u*1.6,True)
    dist=nd.distance_transform_edt(np.pad(m,1))[1:-1,1:-1]
    inset=H*.030; a=np.asarray(p).astype(float)/255
    a=np.where(dist>inset+H*.006,a,1); a=np.where((dist>inset-H*.002)&(dist<=inset+H*.002),0,a)
    a=nd.gaussian_filter(a,2.2)
    Image.fromarray((a*255).astype(np.uint8)).save(f"orn{ch}.png"); print(ch,W,H)
