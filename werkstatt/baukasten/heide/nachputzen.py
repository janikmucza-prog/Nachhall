# nachputzen.py : nimmt bei einigen Stuecken die hellen Bodenschatten weg, die das Freistellen uebrig laesst. Nach klein.py laufen lassen
import os
import numpy as np
from PIL import Image
U=os.path.dirname(os.path.abspath(__file__))+'/'
for n,h in dict(h_henna=16,p_ballen=6,p_kuerbis=5,p_mohn=4,s_kurbel=4,s_liege=6,n_eier=6,v_lila=5,t_sense=4,t_huette=6,t_hedda=5,t_martje=5,t_werk=6,t_matte=7,t_post=6,t_mass=5,h_heuwagen=10,s_koerbe=4,t_enna=5,s_tafel=5,t_kraeuter=8,t_elke=4).items():
    a=np.array(Image.open(U+n+'.png').convert('RGBA'));c=a[-h:].astype(int);q=c[...,:3];m=(q.min(-1)>140)&(q.max(-1)-q.min(-1)<60)&(q[...,2]>=q[...,0]-6);print(n,int((m&(c[...,3]>0)).sum()));a[-h:][m]=0;Image.fromarray(a).save(U+n+'.png')
