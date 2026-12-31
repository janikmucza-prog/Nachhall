# schnitt.py [ZIEL] : schneidet Glockenturm, versunkene Daecher und Schornstein vom rosa Malgrund und verkleinert sie auf Spielgroesse (wahl.json)
import sys,os,json
import numpy as np
from PIL import Image
H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H+'/../../sand');sys.path.insert(0,H+'/../../../unterblau');Z=sys.argv[1] if len(sys.argv)>1 else H
from ausschneiden import frei
from klein import klein
for n,w in json.load(open(H+'/wahl.json')).items():
    a,m=frei(f"{H}/roh/{w['roh']}.png",**w.get('frei',{}));h,b=m.shape
    if 'ab' in w: m[int(h*w['ab']):]=False                                  # Dach: Waende darunter weg
    a=(a*np.array(w.get('ton',[1,1,1]))).clip(0,255);ys,xs=np.where(m);br,ho=np.ptp(xs)+1,np.ptp(ys)+1;f=min(w['ziel'][0]/br,w['ziel'][1]/ho)
    o=klein(a,m,(round(br*f),round(ho*f)),w.get('farben',72));q=o.astype(int);r=(np.minimum(q[...,0],q[...,2])-q[...,1]>w.get('rosa',45))&(q[...,3]>0);o[r]=0                    # rosa Reste zwischen den Wurzeln
    for y,x0,x1 in w.get('weg',[]): o[y:,x0:x1]=0                           # blaue Pfuetze neben der Schwelle
    if w.get('wasser'):                                                     # Wasserlinie am Fuss, helle Striche wie an den Stegen
        hh,bb=o.shape[:2];o=np.pad(o,((0,2),(3,3),(0,0)));r=np.random.default_rng(len(n));al=o[...,3]>0
        for x in range(bb+6):
            if (x//5+x//11)%4!=3 or al[hh-1,x]: o[hh+(x//7)%2,x]=(134,172,160,255) if (x//6)%3 else (72,108,104,255)
        for y in range(hh-7,hh): o[y,al[y],:3]=o[y,al[y],:3]*(.92-.07*(y-hh+7))+np.array([22,38,44])*(.08+.07*(y-hh+7))
    Image.fromarray(o).save(f'{Z}/{n}.png')
