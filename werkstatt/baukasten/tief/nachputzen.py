# nachputzen.py : nimmt bei einigen Stuecken die hellen Bodenschatten weg, die das Freistellen uebrig laesst. Nach klein.py laufen lassen
import os
import numpy as np
from PIL import Image
U=os.path.dirname(os.path.abspath(__file__))+'/'
for n,h in dict(s_faehre=8,z_tee=8,u_angel=6,e_faden=12,u_boot=6,t_sammler=4).items():
    a=np.array(Image.open(U+n+'.png').convert('RGBA'));c=a[-h:].astype(int);q=c[...,:3];m=(q.min(-1)>140)&(q.max(-1)-q.min(-1)<60)&(q[...,2]>=q[...,0]-6);print(n,int((m&(c[...,3]>0)).sum()));a[-h:][m]=0;Image.fromarray(a).save(U+n+'.png')
