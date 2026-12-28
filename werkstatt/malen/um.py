# um.py ein.png aus.png hoehe farben : freistellen, verkleinern, Farben buendeln, Aussenlinie
import sys,numpy as np
from PIL import Image,ImageDraw
im=Image.open(sys.argv[1]).convert('RGB');H=int(sys.argv[3]);F=int(sys.argv[4])
t=im.copy();W,Ho=t.size
M=(255,0,255)
for x in range(0,W,8):
    for p in((x,0),(x,Ho-1),(0,min(x,Ho-1)),(W-1,min(x,Ho-1))):
        if min(t.getpixel(p))>205: ImageDraw.floodfill(t,p,M,thresh=70)
a=np.array(t);m=~((a==M).all(-1));n=np.array(im).astype(float)
ys,xs=np.where(m);y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1
s=min(H/(y1-y0),122/(x1-x0));h,w=round((y1-y0)*s),round((x1-x0)*s)
n,m=n[y0:y1,x0:x1],m[y0:y1,x0:x1]
o=np.zeros((h,w,4),np.uint8)
for j in range(h):
    for i in range(w):
        A=slice(int(j/s),max(int((j+1)/s),int(j/s)+1)),slice(int(i/s),max(int((i+1)/s),int(i/s)+1))
        q=m[A]
        if q.size and q.mean()>=.5: o[j,i,:3]=np.median(n[A][q],0);o[j,i,3]=255
al=o[...,3]>0
px=Image.fromarray(o[al][:,:3].reshape(1,-1,3)).quantize(F,method=Image.Quantize.MEDIANCUT,kmeans=3).convert('RGB');o[al,:3]=np.array(px)[0]
P=np.pad(al,1);rand=al&~(P[:-2,1:-1]&P[2:,1:-1]&P[1:-1,:-2]&P[1:-1,2:])
c=o[al][:,:3];dk=c[c.sum(1).argmin()];o[rand,:3]=dk
b=Image.new('RGBA',(128,128));b.paste(Image.fromarray(o),((128-w)//2,118-h));b.save(sys.argv[2]);print(w,h,len(set(map(tuple,c))))
