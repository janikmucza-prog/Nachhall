# flicken.py LEER : bessert bilder/hammerglut.png nach (nach fertig.py laufen lassen): Mulde um den Kessel ohne Lava, Wegweiser scharf vom alten Bild
import os,sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
H=os.path.dirname(os.path.abspath(__file__));p=H+'/bilder/hammerglut.png';N=np.array(Image.open(p).convert('RGB')).astype(float);A=np.array(Image.open(sys.argv[1]+'/hammerglut.png').convert('RGB')).astype(float)
glut=lambda q,g:(q[...,0]>g)&(q[...,0]>q[...,2]*1.75)&(q[...,0]-q[...,1]>38)
yy,xx=np.mgrid[0:N.shape[0],0:N.shape[1]];mulde=(((xx-712)/180)**2+((yy-655)/110)**2<1)
alt=nd.binary_dilation(nd.binary_opening(glut(A,150)|(A.sum(-1)>430),iterations=1),iterations=6);m=mulde&nd.binary_dilation(glut(N,95),iterations=3)&~alt
g=N.mean(-1);b=np.array([74,54,48.]);k=.72+.28*np.clip(g/np.maximum(nd.gaussian_filter(g,6),1),.6,1.5);w=nd.gaussian_filter(m.astype(float),1)[...,None];N=N*(1-w)+(b*k[...,None])*w
y0,y1,x0,x1=1236,1326,852,910;a=A[y0:y1,x0:x1];d=(a.max(-1)-a.min(-1)>26)|(a.sum(-1)>520);d=nd.binary_fill_holes(nd.binary_closing(d,iterations=2));L,n=nd.label(d);d=L==1+np.argmax(nd.sum(d,L,range(1,n+1)));d=nd.binary_dilation(d,iterations=1)
# Geist des Wegweisers erst mit Pflaster von links ueberdecken
z=nd.gaussian_filter(np.pad(np.ones((y1-y0-12,x1-x0+6)),6),3)[...,None];Y0,X0=y0,x0-6+6;q=N[y0:y1,x0-6:x1+12].copy();f=N[y0-0:y1-0,x0-6+74:x1+12+74];N[y0:y1,x0-6:x1+12]=q*(1-z)+f*z
N[y0:y1,x0:x1][d]=a[d]
Image.fromarray(N.clip(0,255).astype(np.uint8)).quantize(255,dither=0).save(p,optimize=True)
