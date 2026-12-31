# boden_hell.py : nimmt die dunklen Durchgangskaesten der alten Torbauten aus dem Boden von Hohenfrost und schreibt haeuser/hohenfrost/boden.png
import os
import numpy as np
from PIL import Image
from scipy import ndimage as nd
H=os.path.dirname(os.path.abspath(__file__))+'/';q=np.array(Image.open(H+'stadt/hohenfrost/boden.png').convert('RGBA')).astype(float)
for x0,x1,y0,y1,l,r in((1280,1344,256,350,40,40),(512,576,1184,1248,40,40),(384,448,96,192,18,18)):
    i=q[y0:y1,x0:x1,:3].mean(1);a=np.concatenate([q[y0:y1,x0-l:x0-2,:3],q[y0:y1,x1+2:x1+r,:3]],1);a=np.median(a,1);f=nd.gaussian_filter1d(a/i,5,axis=0,mode='nearest');f=np.clip(f,1,1.75);q[y0:y1,x0:x1,:3]=np.clip(q[y0:y1,x0:x1,:3]*f[:,None],0,255)
Image.fromarray(q.astype(np.uint8)).save(H+'haeuser/hohenfrost/boden.png')
