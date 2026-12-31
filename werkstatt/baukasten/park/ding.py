# ding.py : schneidet die Einzelstuecke des Parks zu. Bildgroesse, Fuss und Mitte wie im alten Bild (ding/alt), Ergebnis ding/NAME.png
import os,sys
import numpy as np
from PIL import Image
H=os.path.dirname(os.path.abspath(__file__));sys.argv=['x','-'];sys.path[:0]=[H+'/../asche/rand',H+'/../../unterblau']
from ausschneiden import frei
from klein import klein
W=dict(schonung=1,stillwasser=1,mooshang=1,pk_heide=1,pk_schnee=1,pk_kristall=1,pk_lagune=1,pk_wueste=1,pk_vulkan=1,hoehle=2,hoehle2=2,ohr=12,ansitz=2,kahn=2)
for n,z in W.items():
    a,m=frei(f'{H}/ding/roh/{n}_{z}.png',schein=60);A=Image.open(f'{H}/ding/alt/{n}.png').convert('RGBA');A=A.point(lambda v:v);q=A.split()[3].point(lambda v:255 if v>140 else 0).getbbox();x0,y0,x1,y1=q
    o=Image.fromarray(klein(a,m,(x1-x0,y1-y0),60));o=o.crop(o.getbbox());c=Image.new('RGBA',A.size);c.paste(o,(round((x0+x1-o.width)/2),y1-o.height));c.save(f'{H}/ding/{n}.png')
