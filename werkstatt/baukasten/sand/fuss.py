# fuss.py : ragt ein neues Haus unten auf begehbare Felder, wo das alte frei war?
import json,os
import numpy as np
from PIL import Image
U=os.path.dirname(os.path.abspath(__file__))+'/'
for o in('tausendtor','siebenbrunn'):
    Z=json.load(open(U+f'karten/{o}.plan.json'))['raster'];n=0
    for q in json.load(open(U+f'stadt/{o}.json')):
        i=q[0]
        if isinstance(i,str) or not os.path.exists(U+f'haeuser/{o}/{i}.png'): continue
        x,y=int(q[1]),int(q[2]);A,B=[np.array(Image.open(U+f'{k}/{o}/{i}.png').convert('RGBA'))[...,3]>110 for k in('stadt','haeuser')]
        if A.shape!=B.shape: print(o,i,'Groesse anders',A.shape,B.shape);continue
        yu=np.where(A.any(1))[0].max()+1;D={}
        for u in range(A.shape[1]):
            c=((x+u)//32,(y+yu-6)//32);d=D.setdefault(c,[0,0]);d[0]+=A[max(0,yu-14):yu,u].any();d[1]+=B[max(0,yu-14):yu,u].any()
        for c,(a,b) in D.items():
            if 0<=c[1]<len(Z) and 0<=c[0]<len(Z[0]) and Z[c[1]][c[0]] not in '|WRDkF#~' and b>a+6: print(o,i,c,Z[c[1]][c[0]],'vorher',a,'jetzt',b);n+=1
    print(o,'Stellen',n)
