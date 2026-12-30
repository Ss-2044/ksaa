"""Photo at full width; its own plain sky is continued upwards into warm sand."""
import cv2, numpy as np
W,H=2160,2700
p=cv2.imread("photo-4x.png").astype(np.float32)/255; h=round(W*p.shape[0]/p.shape[1]); p=cv2.resize(p,(W,h),interpolation=cv2.INTER_CUBIC)
T=H-h; hs=lambda s:np.array([int(s[i:i+2],16)/255 for i in(4,2,0)],np.float32)
# a hair of warmth and lift, nothing else
p=np.clip(p*np.array([.955,1.0,1.045],np.float32),0,1); p=np.clip(p+.05*(p-.5)*(1-np.abs(2*p-1))*2+.008,0,1)
g=cv2.GaussianBlur(p,(0,0),1.4); p=np.clip(p+.35*(p-g),0,1)
top=cv2.GaussianBlur(p[:60],(0,0),40).mean(0); top=cv2.GaussianBlur(top[None],(0,0),260,borderType=cv2.BORDER_REPLICATE)[0]
top=top*.45+hs("DDD0B4")*.55      # keep the green very quiet
im=np.zeros((H,W,3),np.float32); im[T:]=p; im[:T]=top
y=np.arange(H,dtype=np.float32); ss=lambda a,b:(lambda t:t*t*(3-2*t))(np.clip((y-a)/(b-a),0,1))
# soften the join over the first strip of real sky (well above the towers)
b=(1-ss(T,T+420))[:,None,None]; im=im*(1-b)+top*b
# sand comes down and dissolves into the natural sky before it reaches the buildings
a=(1-ss(120,T+300))[:,None,None]; im=im*(1-a)+hs("F1E9DA")*a
im+=np.random.default_rng(3).normal(0,.0075,(H,W,1)).astype(np.float32)
cv2.imwrite("backdrop-minimal.png",(np.clip(im,0,1)*255).round().astype(np.uint8)); print("photo top",T/2)
