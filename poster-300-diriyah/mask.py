"""Building / sky matte for the photo (255 = building)."""
import cv2, numpy as np
im=cv2.imread("photo-4x.png"); H,W=im.shape[:2]
pts=[(-5,338),(38,346),(52,240),(67,206),(100,262),(170,292),(205,285),(210,266),(232,266),(270,240),(320,215),(357,215),(369,378),(385,388),(400,350),(425,318),(470,322),(512,279),(555,290),(640,333),(722,318)]
sm=cv2.resize(im,(W//2,H//2),interpolation=cv2.INTER_AREA); h,w=sm.shape[:2]
P=np.array([[x*2,(y-17)*2] for x,y in pts],np.int32)
b=np.zeros((h,w),np.uint8); cv2.fillPoly(b,[np.vstack([P,[[w+9,h+9],[-9,h+9]]])],1)
k=cv2.getStructuringElement(2,(37,37)); inn=cv2.erode(b,k,borderValue=1); out=cv2.dilate(b,k)
m=np.where(b==1,3,2).astype(np.uint8); m[inn==1]=1; m[out==0]=0
cv2.grabCut(sm,m,None,np.zeros((1,65)),np.zeros((1,65)),4,cv2.GC_INIT_WITH_MASK)
f=((m==1)|(m==3)).astype(np.uint8)
n,l,s,_=cv2.connectedComponentsWithStats(f); f=(l==1+s[1:,4].argmax()).astype(np.uint8)       # drop floating bits
n,l,s,_=cv2.connectedComponentsWithStats(1-f); f=1-(l==1+s[1:,4].argmax()).astype(np.uint8)   # fill holes
a=cv2.resize(f.astype(np.float32),(W,H),interpolation=cv2.INTER_CUBIC)
g=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY).astype(np.float32)/255; r=(17,17); B=lambda x:cv2.blur(x,r)
mI,mp=B(g),B(a); A=(B(g*a)-mI*mp)/(B(g*g)-mI*mI+2e-4); q=B(A)*g+B(mp-A*mI)
q=np.clip((q-.25)/.5,0,1)
cv2.imwrite("photo-mask.png",(q*255).astype(np.uint8))
v=im.copy().astype(np.float32); v=v*q[...,None]+np.array([255,0,255])*(1-q[...,None])
cv2.imwrite("/tmp/claude-0/s/765494780558/scratchpad/m.png",cv2.resize(v[600:1700].astype(np.uint8),None,fx=.55,fy=.55,interpolation=cv2.INTER_AREA))
