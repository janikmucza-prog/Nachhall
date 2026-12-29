# planken.py ZIEL : nahtlose Stegflaeche 192x128 (Bretter quer, Hoehe 16) aus den gemalten Planken von Stelzenried
import sys,os,numpy as np
from PIL import Image
from scipy import ndimage as nd
H=os.path.dirname(os.path.abspath(__file__));p=np.array(Image.open(H+'/../../haeuser/stelzenried/roh/planken_1.png').convert('RGB').resize((192,160),Image.LANCZOS)).astype(float);r=np.random.default_rng(3)
z=p.mean((1,2));g=nd.minimum_filter1d(z,9);f=[i for i in range(160) if z[i]==g[i] and z[i]<z.mean()-12];B=[np.array(Image.fromarray(p[a+1:c].astype(np.uint8)).resize((192,15),Image.BOX)).astype(float) for a,c in zip(f,f[1:]) if 12<c-a<30]
o=np.zeros((128,192,3))
for y in range(8):
    x=int(r.integers(0,60));s=[x,x+int(r.integers(80,112))]
    for a,c in((s[0],s[1]),(s[1],s[0]+192)):
        q=np.roll(B[r.integers(len(B))],int(r.integers(192)),1)*(.94+r.random()*.12)*np.array([1.03,1.02,.93]);i=np.arange(a,c)%192;o[y*16:y*16+15,i]=q[:,i];o[y*16,i]*=1.13;o[y*16+14,i]*=.86;o[y*16:y*16+15,a%192]=[44,30,26]
        for e in(a+3,c-3): o[y*16+4,e%192]=o[y*16+10,e%192]=[52,38,34]
    o[y*16+15]=[40,28,26]
Image.fromarray(o.clip(0,255).astype(np.uint8)).save(sys.argv[1])
