"""Fix the Arabic text in the generated Mahd video.
- Card scene: cover the misspelled lines with a clean plate and draw the correct lines, following the original fade timing.
- End card: replace with the original NEO CAPTA logo animation and the correct tagline.
Usage: python3 compose.py <src.mp4> <workdir> <out.mp4>
"""
import sys, subprocess, numpy as np
from PIL import Image, ImageFilter
src, wd, out = sys.argv[1:4]
W, H = 1080, 1920; K = 1.5  # source is 720x1280
dec = subprocess.Popen(['ffmpeg','-loglevel','error','-i',src,'-vf',f'scale={W}:{H}:flags=lanczos','-f','rawvideo','-pix_fmt','rgb24','-'],stdout=subprocess.PIPE)
enc = subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r','24','-i','-','-i',src,
    '-map','0:v','-map','1:a','-c:v','libx264','-preset','slow','-crf','18','-profile:v','main','-level:v','4.0','-pix_fmt','yuv420p',
    '-movflags','+faststart','-c:a','copy','-shortest',out],stdin=subprocess.PIPE)
rows = [Image.open(f'{wd}/{n}_c.png') for n in ('r1','r2','r3')]
S = 0.93
rows = [r.resize((round(r.width*S), round(r.height*S)), Image.LANCZOS) for r in rows]
centers = [600.5*K, 692.5*K, 773.5*K]; right = 567*K
bands = [(575,625),(655,730),(735,815)]; full = [2300,4500,3970]
X0, X1, Y0, Y1 = 250, 930, 835, 1255  # patch area (1080 coords)
mask = Image.new('L',(W,H),0); mask.paste(255,(X0+14,Y0+14,X1-14,Y1-14)); mask = mask.filter(ImageFilter.GaussianBlur(9))
plate = None; logo_start = None; n = 0; card_on = False
while True:
    buf = dec.stdout.read(W*H*3)
    if len(buf) < W*H*3: break
    fr = np.frombuffer(buf,np.uint8).reshape(H,W,3)
    im = Image.fromarray(fr)
    small = np.asarray(im.convert('L').resize((720,1280)))
    if n == 488: plate = im.copy()
    if logo_start is None and n > 560 and small.mean() < 40: logo_start = n
    if logo_start is not None:
        im = Image.open(f'{wd}/logo/L{n-logo_start:04d}.png').convert('RGB')
    elif n >= 488 and plate is not None:
        alphas = [min(1.0, (small[a:b,200:600] < 120).sum()/(0.95*f)) for (a,b),f in zip(bands,full)]
        im = Image.composite(plate, im, mask)
        for r, cy, al in zip(rows, centers, alphas):
            if al <= 0.01: continue
            rr = r.copy(); rr.putalpha(Image.fromarray((np.asarray(r.getchannel('A'))*al).astype(np.uint8)))
            im.paste(rr, (round(right - rr.width), round(cy - rr.height/2)), rr)
    enc.stdin.write(im.tobytes()); n += 1
enc.stdin.close(); enc.wait()
print('frames', n, 'logo_start', logo_start)
