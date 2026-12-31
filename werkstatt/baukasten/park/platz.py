# platz.py LEER : baut den Wartplatz. bilder/sg_platz_offen.png = alle Tore offen, bilder/sg_platz.png = die sechs Laendertore zu. Wo sich die beiden im alten Spiel nicht unterscheiden, sind auch die neuen Bilder gleich
import os,sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
H=os.path.dirname(os.path.abspath(__file__));os.environ['ORT']=H;L=sys.argv[1];sys.path[:0]=[H+'/../asche',H+'/..']
from fertig import karte
b=lambda n,z,**w:np.array(karte(n,z,L,**w)).astype(float);lade=lambda n:np.array(Image.open(f'{L}/{n}.png').convert('RGB')).astype(float)
auf,schnee,zu=b('sg_platz_offen',22,hell=.55,farbe=.7),b('sg_platz_offen',12,hell=.6,farbe=.8),b('sg_platz',13)
h,w=auf.shape[:2];m=np.zeros((h,w));m[400:850,0:205]=1;m=nd.gaussian_filter(m,9)[...,None];auf=auf*(1-m)+schnee*m
d=np.abs(lade('sg_platz')-lade('sg_platz_offen')).sum(-1)>12;d=nd.binary_dilation(nd.binary_opening(d,iterations=1),iterations=10);d=nd.binary_closing(d,iterations=12)|d;d=nd.gaussian_filter(d.astype(float),5)[...,None];zu=auf*(1-d)+zu*d
for n,q in(('sg_platz_offen',auf),('sg_platz',zu)): Image.fromarray(q.clip(0,255).astype(np.uint8)).quantize(255,dither=0).save(f'{H}/bilder/{n}.png',optimize=True)
