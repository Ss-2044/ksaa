"""Supplied card, enlarged 2x, with the NEO CAPTA logo (one-colour blue) bottom right."""
import numpy as np
from PIL import Image
A="../mahd-promo/assets/"; BG=np.array([245,235,225]); BLUE=(40,66,165)
b=Image.open("card-source.jpg").convert("RGB"); b=b.resize((b.width*2,b.height*2),Image.Resampling.LANCZOS)
a=np.asarray(b).astype(int); a=np.where((np.abs(a-BG).max(-1)<9)[...,None],BG,a)   # clear JPEG speckle
a[:,-16:]=BG; a[:,:16]=BG; a[:16]=BG; a[-16:]=BG                                 # faint light rim of the source
b=Image.fromarray(a.astype(np.uint8))
m=np.zeros((700,1010))
for f in("neo.png","capta.png","runner.png"):
    x=np.asarray(Image.open(A+f).convert("RGBA"))[...,3].astype(float); x/=np.percentile(x[x>128],50)
    m=np.maximum(m,np.clip((x-.25)/.7,0,1))
L=Image.fromarray((m*255).astype(np.uint8)); L=L.crop(L.point(lambda v:255*(v>60)).getbbox())
w=760; L=L.resize((w,round(w*L.height/L.width)),Image.Resampling.LANCZOS)
b.paste(BLUE,(2992-w,3786-L.height),L); b.save("poster-300-neo-capta.png"); print(b.size,L.size)
b.resize((1639,2048),1).save("/tmp/claude-0/s/765494780558/scratchpad/z.png"); b.crop((2050,3050,3278,4096)).save("/tmp/claude-0/s/765494780558/scratchpad/z2.png")
