# stumpf.py : nach fertig.py EINMAL laufen lassen. Kuerzt die Saeulen in Licht- und Farbentempel auf ihr eigenes Feld, sonst liegen Feuer, Wasser und Platten vom Feld darueber auf der Saeule
import json,os
import numpy as np
from PIL import Image
from scipy import ndimage as nd
H=os.path.dirname(os.path.abspath(__file__));MA=set('|=');ST=np.array(Image.open(H+'/stumpf.png').convert('RGB')).astype(float)
for n,P in json.load(open(H+'/plan.json')).items():
    if 'wurzel' in n: continue
    P=P['plan'];p=f'{H}/bilder/{n}.png';a=np.array(Image.open(p).convert('RGB')).astype(float);w=len(P[0]);k=lambda x,y:P[y][x] in MA or(P[y][x] in'pq' and x in(0,w-1))
    for y,z in enumerate(P):
        for x,c in enumerate(z):
            if c!='o': continue
            for d in(2,-2,3,-3,4,-4):                                      # Nachbarspalte mit gleichem Untergrund
                if 0<x+d<w-1 and all(k(x+d,y-j)==k(x,y-j) for j in(0,1,2)) and P[y][x+d]!='o' : break
            else: raise SystemExit(f'{n} {x},{y} kein Nachbar')
            X,Y=x*32-6,y*32-58;h=min(94,len(a)-Y);q=a[Y:Y+h,X:X+44].copy();s=a[Y:Y+h,X+d*32:X+44+d*32].copy();m=np.zeros((h,44));m[3:-4,3:-3]=1;m=np.minimum(1,nd.gaussian_filter(m,1)*1.1)[...,None];a[Y:Y+h,X:X+44]=q*(1-m)+s*m
            T=ST if 'licht' in n else ST.mean(-1,keepdims=True)*[1.04,1.02,1.04]+10
            for i in range(5): a[y*32+16:y*32+31,x*32+32+i]*=.72+.055*i     # Schatten
            a[y*32-1:y*32+31,x*32:x*32+32]=T[:,2:34]
    Image.fromarray(a.clip(0,255).astype(np.uint8)).save(p)
