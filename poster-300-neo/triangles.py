"""Builds triangles.html: 300 drawn with exactly 300 Najdi triangles, 100 per digit."""
W,H=10,14
def corner(c,l,t,outer3=True):
    X=(lambda x:x) if l else (lambda x:W-1-x); Y=(lambda y:y) if t else (lambda y:H-1-y)
    for p in ([(0,0),(1,0),(0,1)] if outer3 else [(0,0)]): c.discard((X(p[0]),Y(p[1])))
    c.add((X(3),Y(3)))
zero={(x,y) for x in range(W) for y in range(H) if x<3 or x>6 or y<3 or y>10}
for l in(0,1):
    for t in(0,1): corner(zero,l,t)
three={(x,y) for x in range(W) for y in range(H) if y<3 or y>10 or x>6 or (y in(6,7) and x>2) or (x<3 and y in(3,4,9,10))}
for t in(0,1): corner(three,0,t); corner(three,1,t,False)
print(len(three),len(zero)); assert len(three)==len(zero)==100
cw,ch=27,33; gap=2; tot=(3*W+2*gap)*cw; x0=(1080-tot)/2; y0=262
mix=lambda a,b,t:"#%02x%02x%02x"%tuple(round(p+(q-p)*t) for p,q in zip(a,b))
tri=""
n=0
for d,c in enumerate((three,zero,zero)):
    for x,y in sorted(c):
        X=x0+(d*(W+gap)+x)*cw+cw/2; Y=y0+y*ch; t=(d*(W+gap)+x)/(3*W+2*gap-1)
        tri+=f'<path fill="{mix((201,122,62),(250,226,186),t)}" d="M{X-11.6:.1f} {Y+28}h23.2L{X:.1f} {Y+2}z"/>'; n+=1
assert n==300
y=1046; edge=f"M0 1350V{y}"
for i in range(9):
    c=60+i*120; edge+=f"H{c-33}V{y-17}H{c-21}V{y-34}H{c-9}V{y-52}H{c+9}V{y-34}H{c+21}V{y-17}H{c+33}V{y}"
edge+="H1080V1350Z"
open("triangles.html","w").write(f'''<!doctype html><meta charset=utf-8><style>
@font-face{{font-family:Rx;src:url(ReadexPro.ttf);font-weight:160 700}}
body{{margin:0;width:1080px;height:1350px;background:radial-gradient(900px 800px at 50% 36%,#006440,#00472D 60%,#003623);position:relative;overflow:hidden}}
svg{{position:absolute;inset:0}} img{{position:absolute}}
p{{position:absolute;margin:0;right:{x0}px;left:{x0}px;top:772px;font:500 35px/1.65 Rx;color:#F8EBD6}}</style>
<svg width=1080 height=1350><path fill="#F5EBE1" d="{edge}"/>{tri}</svg>
<img src=title.png style="right:{x0}px;top:88px;height:112px">
<p dir=rtl>ابتداءً من 22 فبراير القادم حتى نهاية عام 2027 م<br>تحتفل المملكة بمناسبة مرور 300 عام<br>على تأسيس الدولة السعودية</p>
<img src=../poster-300/logo-cut.png style="left:{x0}px;bottom:36px;height:240px">
<img src=neo-blue.png style="right:{x0}px;bottom:40px;width:205px">''')
