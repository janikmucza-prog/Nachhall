# ding.py : schneidet die beweglichen Einzelstuecke zu. Bildgroesse, Fuss und Mitte bleiben wie im alten Bild (ding/alt), Ergebnis in ding/NAME.png
import os,sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
H=os.path.dirname(os.path.abspath(__file__));sys.argv=['x','-'];sys.path[:0]=[H+'/rand',H+'/../../unterblau']
from ausschneiden import frei
from klein import klein
W=dict(schale=2,spiegel=2,prisma=2,windspiel=2,winde=2,decke=2,decke2=2,schiff=2,burg=2,staffelei=1,mann=1,nest=1,nest2=1,perle=1,glutnest=2,haufen=1)
alt=lambda n:Image.open(f'{H}/ding/alt/{n}.png').convert('RGBA');aus=lambda n,im:im.save(f'{H}/ding/{n}.png')
F={}
for n,z in W.items():
    a,m=frei(f'{H}/ding/roh/{n}_{z}.png',schein=60);
    if n=='windspiel':                                                       # nur das groesste Stueck behalten (Lichtfleck weg)
        l,k=nd.label(m>.3 if m.dtype!=bool else m);g=l==1+np.argmax(nd.sum(l>0,l,range(1,k+1)));m=m*nd.binary_dilation(g,iterations=2)
    A=alt(n);x0,y0,x1,y1=A.getbbox();o=Image.fromarray(klein(a,m,(x1-x0,y1-y0),60));c=Image.new('RGBA',A.size);b=o.getbbox();o=o.crop(b);c.paste(o,(round((x0+x1-o.width)/2),y1-o.height));F[n]=c;aus(n,c)
arr=lambda n:np.array(alt(n)).astype(int)
def dazu(c,w,maske): q=np.array(c);q[maske]=w[maske];return Image.fromarray(q.astype(np.uint8))
yy,xx=np.mgrid[0:62,0:64];rund=np.hypot(xx-31.5,yy-33.5)<8.5                 # Zeichen auf der Glutschale: 0 Mond, 1 Tropfen/Blatt, 2 Stern, 3 Flamme, Reihenfolge wie im Spiel
Z=[arr(f'zeichen{i}') for i in range(4)]
for i in range(4): aus(f'schale{i}',dazu(F['schale'],Z[i],rund&(Z[i][...,:3].sum(-1)>330)))
s=np.array(F['spiegel']).astype(float);b=(s[...,2]>s[...,0]*1.12)&(s[...,3]>0)&(np.arange(84)[:,None]<62);g=s[...,:3]@[.3,.59,.11];s[b,:3]=np.clip(np.c_[g[b]*.35+165,g[b]*.45+138,g[b]*.75+55],0,255);aus('spiegel_sonne',Image.fromarray(s.astype(np.uint8)))
s=np.array(F['prisma']).astype(float);b=(np.arange(96)[:,None]<62)&(s[...,3]>0)&(s[...,2]>=s[...,0]);g=s[...,:3]@[.3,.59,.11];s[b,:3]=np.clip(np.c_[g[b]*1.0+118,g[b]*1.0+116,g[b]*.95+98],0,255);aus('prisma_hell',Image.fromarray(s.astype(np.uint8)))
for n in('burg','staffelei','mann'): w=arr(n+'_warm');d=np.abs(w-arr(n)).sum(-1)>40;d&=w[...,3]>140;aus(n+'_warm',dazu(F[n],w,d))
