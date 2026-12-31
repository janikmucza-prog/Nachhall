# kalt.py : leitet aus den fertigen Kratern die Fassung vor dem Ende der Geschichte ab (alles mit grauer Asche bestaeubt, der Kratersee ist eine kalte Kruste)
import os,sys,json
import numpy as np
from PIL import Image
from scipy import ndimage as nd
H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H+'/..')
from rueck import zurecht
yc=lambda im:np.array(im.convert('YCbCr')).astype(float)
for n in('krater1','krater2','krater4'):
    im=Image.open(f'{H}/bilder/{n}.png').convert('RGB');R=np.array(im).astype(float);Y=R@[.3,.59,.11];r,g,b=R[...,0],R[...,1],R[...,2]
    glut=np.clip((r-np.maximum(g*1.25,b*1.6)-35)/50,0,1)*(r>120)*(g>b);laub=(r>90)&(b>g*.55)&(g<r*.45);glut[laub]=0;m=np.zeros(Y.shape,bool)
    for q,x,t,_ in json.load(open(f'{H}/kruste/{n}.json'))['rand']:                 # Laub und Pilze gluehen nicht
        if q[0]=='b' and q!='b6' or q in('k5','k6','k8'): w,h=Image.open(f'{H}/rand/{q}.png').size;m[max(0,t-4):max(0,t+h),max(0,x-4):max(0,x+w+4)]=1
    m[:90]=m[-110:]=1;m[:,:80]=m[:,-80:]=1
    glut[m&((g<r*.42)|(b>g*.6)|(Y<150))]=0;glut=nd.gaussian_filter(glut,.8)
    weg=np.clip((r-b-14)/22,0,1)*(g>b)*(g<r)*(abs(r-g)<45);k=np.where(m,.26,.1)+.4*weg;asche=np.array([108,98,115])/104;h=(Y*.86+20)[...,None]*asche
    korn=(nd.gaussian_filter(np.random.default_rng(3).normal(0,1,Y.shape),.7)*7)[...,None];K=h*(1-k[...,None])+R*k[...,None]*.95+korn*(Y[...,None]>50);K=K*(1-glut[...,None])+R*glut[...,None]
    if n=='krater4':
        A=yc(Image.open(H+'/kruste/alt.png'));N=yc(Image.open(H+'/roh/kruste_1.png').resize(im.size,Image.LANCZOS));N,*m=zurecht(N,A);print(m);C=np.array(Image.fromarray(N.clip(0,255).astype(np.uint8),'YCbCr').convert('RGB')).astype(float)
        see=(r>180)&(g<r*.8)&(b<g*.8);see=nd.binary_closing(see,iterations=3);L,q=nd.label(see);see=L==1+np.argmax(nd.sum(see,L,range(1,q+1)));insel=nd.binary_fill_holes(see)&~see;L,q=nd.label(insel);z=nd.sum(insel,L,range(1,q+1));see=nd.binary_fill_holes(see)&~np.isin(L,[i+1 for i,v in enumerate(z) if v>4000])
        s=nd.gaussian_filter(nd.binary_dilation(see,iterations=2).astype(float),1.2)[...,None];K=K*(1-s)+C*s
    Image.fromarray(K.clip(0,255).astype(np.uint8)).quantize(220,dither=0).save(f'{H}/bilder/{n}_kalt.png',optimize=True)
