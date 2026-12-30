"""Builds similar.html: original flat design in the same calm palette."""
import numpy as np
from PIL import Image
from shapely.geometry import box as rect, Polygon
from shapely.ops import unary_union
# --- transparent assets
s=Image.open("card-source.jpg").convert("RGB").crop((1140,175,1510,370)); s=s.resize((s.width*3,s.height*3),Image.Resampling.LANCZOS)
a=np.asarray(s).astype(float); bg=np.array([245,235,225.]); ink=bg-np.array([218,143,86.])
al=np.clip(((bg-a)@ink)/(ink@ink),0,1); al[al<.06]=0
t=Image.new("RGBA",s.size,(218,143,86,0)); t.putalpha(Image.fromarray((al*255).astype(np.uint8))); t=t.crop(t.getchannel("A").getbbox()); t.save("title.png")
m=np.zeros((700,1010))
for f in("neo.png","capta.png","runner.png"):
    x=np.asarray(Image.open("../mahd-promo/assets/"+f).convert("RGBA"))[...,3].astype(float); x/=np.percentile(x[x>128],50); m=np.maximum(m,np.clip((x-.25)/.7,0,1))
L=Image.new("RGBA",(1010,700),(40,66,165,0)); M=Image.fromarray((m*255).astype(np.uint8)); L.putalpha(M); L.crop(M.point(lambda v:255*(v>60)).getbbox()).save("neo-blue.png")
# --- 300: three bands, one per century
W,H,B,G=268,470,31,11; ST=3*B+2*G
rr=lambda x0,y0,x1,y1,r:rect(x0+r,y0+r,x1-r,y1-r).buffer(r,quad_segs=48)
def ring(x0,y0,x1,y1,r,k):
    o=k*(B+G); i=o+B
    return rr(x0+o,y0+o,x1-o,y1-o,r-o).difference(rr(x0+i,y0+i,x1-i,y1-i,r-i))
zero=[ring(0,0,W,H,W/2-.01,k) for k in range(3)]
R=130; mid=H/2; cut=rect(-999,-999,8,999); up=(-170,0,W,mid+ST/2); lo=(-170,mid-ST/2,W,H)
keep=rr(*lo,R).buffer(G); arm=rect(-999,mid-ST/2-1,75,mid+ST/2+1)
three=[unary_union([ring(*lo,R,k).difference(cut).difference(arm),ring(*up,R,k).difference(cut).difference(keep)]) for k in range(3)]
def path(g):
    o=""
    for q in getattr(g,"geoms",[g]):
        for r in [q.exterior,*q.interiors]: o+="M"+"L".join(f"{x:.2f} {y:.2f}" for x,y in r.coords)+"Z"
    return o
C=["#00572D","#DA8F56","#6B3204"]
dig=lambda b,x:f'<g transform="translate({x},0)">'+"".join(f'<path fill="{c}" fill-rule="evenodd" d="{path(p)}"/>' for p,c in zip(b,C))+"</g>"
sp=36; num=dig(three,0)+dig(zero,W+sp)+dig(zero,2*(W+sp)); NW=3*W+2*sp
# --- low Najdi wall with stepped crenellations and triangular openings
y=1010; wall=f'<path d="M0 1350V{y}H1080V1350Z"/>'
for i in range(9):
    cx=60+i*120
    for w,h in((62,16),(40,32),(18,48)): wall+=f'<rect x="{cx-w/2}" y="{y-h}" width="{w}" height="{h+1}"/>'
tri="".join(f'<path d="M{x-7} {y+38}h14l-7 -13z"/>' for x in range(30,1080,30))
open("similar.html","w").write(f'''<!doctype html><meta charset=utf-8><style>
@font-face{{font-family:Rx;src:url(ReadexPro.ttf);font-weight:160 700}}
body{{margin:0;width:1080px;height:1350px;background:#F5EBE1;position:relative;overflow:hidden}}
svg{{position:absolute;inset:0}} img{{position:absolute}}
p{{position:absolute;margin:0;left:80px;right:80px;top:762px;text-align:center;font:600 37px/1.62 Rx;color:#00572D}}</style>
<svg width=1080 height=1350><g fill="#EBDCCA">{wall}</g><g fill="#F5EBE1">{tri}</g><g transform="translate({(1080-NW)/2},238)">{num}</g></svg>
<img src=title.png style="right:{(1080-NW)/2}px;top:78px;height:104px">
<p dir=rtl>ابتداءً من 22 فبراير القادم حتى نهاية عام 2027 م<br>تحتفل المملكة بمناسبة مرور 300 عام<br>على تأسيس الدولة السعودية</p>
<img src=../poster-300/logo-cut.png style="left:{(1080-NW)/2}px;bottom:42px;height:240px">
<img src=neo-blue.png style="right:{(1080-NW)/2}px;bottom:44px;width:190px">''')
