# zeile.py [id ...] : setzt Haeuserzeilen in Hohenfrost aus eigenen Hausformen zusammen (haeuser/zeilen.json). Bildgroesse und Lage bleiben wie in stadt/hohenfrost/ID.png
# Je Teil: name, z (roh/NAME_Z.png), b Breite, x Mitte im Bild, dazu wahlweise h Hoehe, alt=[x0,x1] Ausschnitt aus einem schon fertigen Bild
import sys,os,json
import numpy as np
from PIL import Image
H=os.path.dirname(os.path.abspath(__file__))+'/';sys.path.insert(0,H);sys.path.insert(0,H+'..');sys.path.insert(0,H+'../../unterblau')
from ausschneiden import frei
from klein import klein
from haus_neu import bau
def teil(t):
    if 'alt' in t:
        q=bau(H[:-1],t['name'],dict(ort='hohenfrost',id=t['id'],z=t['z'],farbe=.01,hell=0,schnee=1));q=q[:,t['alt'][0]:t['alt'][1]];return Image.fromarray(q)
    a,m=frei(f"{H}haeuser/roh/{t['name']}_{t['z']}.png",**t.get('frei',{}))
    for u in t.get('weg',[]): hh,ww=m.shape;m[int(u[1]*hh):int(u[3]*hh),int(u[0]*ww):int(u[2]*ww)]=False # Beiwerk am Rand abschneiden
    Y,X=np.where(m);a=a[Y.min():Y.max()+1,X.min():X.max()+1];m=m[Y.min():Y.max()+1,X.min():X.max()+1];b=t['b'];h=t.get('h',round(b*a.shape[0]/a.shape[1]))
    q=klein(a,m,(b,h),110)
    if t.get('blau'): r,g,bl=[q[...,i].astype(int) for i in range(3)];v=(r>g)&(bl>r-12)&(bl-g>18);q[...,0]=np.where(v,(g*.9+r*.1),r).astype(np.uint8);q[...,1]=np.where(v,np.clip(g+(r-g)*.45,0,255),g).astype(np.uint8) # rosa Grund schimmert durch Glas
    return Image.fromarray(q)
if __name__=='__main__':
    for i,L in json.load(open(H+'haeuser/zeilen.json')).items():
        if len(sys.argv)>1 and i not in sys.argv[1:]: continue
        A=Image.open(f'{H}stadt/hohenfrost/{i}.png').convert('RGBA');yu=A.getbbox()[3];B=Image.new('RGBA',A.size)
        for t in L:
            q=teil(t);x=round(t['x']-q.width/2);y=yu-q.height if 'alt' not in t else 0
            if y<0 or x<0 or x+q.width>A.width: print(i,t['name'],'ragt heraus',x,y,q.size,A.size)
            k=Image.new('RGBA',A.size);k.paste(q,(x,y));B.alpha_composite(k)
        B.save(f'{H}haeuser/hohenfrost/{i}.png')
