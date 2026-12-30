"""Engraved Najdi ornament (height map) for each digit face, inset from the edge."""
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as nd
STRETCH=1.32
f=ImageFont.truetype("AbrilFatface-Regular.ttf",2000)
for ch in "30":
    l,t,r,b=f.getbbox(ch); g=Image.new("L",(r-l,b-t)); ImageDraw.Draw(g).text((-l,-t),ch,font=f,fill=255)
    g=g.resize((g.width,int(g.height*STRETCH)))
    m=np.asarray(g)>127; W,H=g.size
    p=Image.new("L",(W,H),255); d=ImageDraw.Draw(p); u=H/40
    cx=W/2; y=0; row=0
    def tri(x,y,s,h,up): d.polygon([(x-s/2,y+h),(x+s/2,y+h),(x,y)] if up else [(x-s/2,y),(x+s/2,y),(x,y+h)],fill=0)
    def line(y): d.rectangle((0,y-u*.07,W,y+u*.07),fill=0)
    n=int(W/u/2)+3
    kinds=["tri","dia","tri2","ros"]
    while y<H:
        k=kinds[row%4]; h=u*(1.6 if k in("tri","tri2") else 2.4)
        line(y)
        for i in range(-n,n+1):
            if k=="tri": tri(cx+i*u*1.6,y+u*.3,u*1.1,h-u*.6,True)
            if k=="tri2": tri(cx+i*u*1.6,y+u*.3,u*1.1,h-u*.6,False)
            if k=="dia":
                x=cx+i*u*2.4; c=y+h/2
                for q,v in((1.0,0),(.72,255),(.42,0)): d.polygon([(x-u*q,c),(x,c-u*q),(x+u*q,c),(x,c+u*q)],fill=v)
            if k=="ros":
                x=cx+i*u*2.4; c=y+h/2
                d.ellipse((x-u,c-u,x+u,c+u),fill=0); d.ellipse((x-u*.86,c-u*.86,x+u*.86,c+u*.86),fill=255)
                for a in range(6):
                    t0=a*np.pi/3; v=np.array([np.cos(t0),np.sin(t0)]); w=np.array([-v[1],v[0]])
                    P=[v*.08,v*.42+w*.17,v*.78,v*.42-w*.17]; d.polygon([(x+q[0]*u,c+q[1]*u) for q in P],fill=0)
        y+=h; row+=1
    dist=nd.distance_transform_edt(np.pad(m,1))[1:-1,1:-1]
    inset=H*.030; a=np.asarray(p).astype(float)/255
    a=np.where(dist>inset+H*.006,a,1); a=np.where((dist>inset-H*.002)&(dist<=inset+H*.002),0,a)
    a=nd.gaussian_filter(a,2.2)
    Image.fromarray((a*255).astype(np.uint8)).save(f"orn{ch}.png"); print(ch,W,H)
