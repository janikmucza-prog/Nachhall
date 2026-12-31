# haus.py : schneidet die gemalten Haeuser und Sachen der Wuestenstaedte zu (haeuser/wahl.json) und setzt aus eigenen Formen neue Haeuser und Zeilen zusammen (haeuser/zeilen.json).
# Bildgroesse und Lage bleiben genau wie in stadt/ORT/ID.png. Ergebnis: haeuser/ORT/ID.png
import sys,os,json
from multiprocessing import Pool
import numpy as np
from PIL import Image
H=os.path.dirname(os.path.abspath(__file__))+'/';sys.path.insert(0,H)
import importlib.util as iu
def lade(n,p): s=iu.spec_from_file_location(n,p);m=iu.module_from_spec(s);sys.modules[n]=m;s.loader.exec_module(m);return m
sys.path.insert(0,H+'../../unterblau');A=lade('ausschneiden',H+'ausschneiden.py');from klein import klein
sys.path.insert(0,H+'..');import haus_neu as N;N.frei=A.frei;N.bau.__globals__['frei']=A.frei
def rosa(z):                                                          # letzte rosa Spuren an Glas und Kanten
    q=z.astype(int);r,g,b=q[...,0],q[...,1],q[...,2];m=(np.minimum(r,b)-g>70)&(abs(r-b)<90)&(q[...,3]>0);z[...,0]=np.where(m,(r+g)//2,r);z[...,2]=np.where(m,(b+g)//2,b);return z
def einzeln(x):
    n,w=x;z=N.bau(H[:-1],w.get('bild',n),w);Image.fromarray(z).save(f"{H}haeuser/{w['ort']}/{w['id']}.png")
def form(t):
    a,m=A.frei(f"{H}haeuser/roh/{t['name']}_{t['z']}.png",kern=t.get('kern',.02));Y,X=np.where(m);a=a[Y.min():Y.max()+1,X.min():X.max()+1];m=m[Y.min():Y.max()+1,X.min():X.max()+1]
    h=t.get('h',round(t['b']*a.shape[0]/a.shape[1]));return Image.fromarray(klein(a,m,(t['b'],h),90))
def zeile(x):
    i,L=x;alt=Image.open(f'{H}stadt/tausendtor/{i}.png').convert('RGBA');W,Hh=alt.size;yu=alt.getbbox()[3];B=Image.new('RGBA',alt.size)
    for t in L:
        if 'bogen' in t: q=Image.open(f"{H}haeuser/tausendtor/{t['bogen']}.png");q=q.crop(q.getbbox()).resize((t['b'],t['h']),Image.LANCZOS)
        else: q=form(t)
        ho=t.get('hoch',0);mx=yu-ho-2
        if q.height>mx: q=q.resize((round(q.width*mx/q.height),mx),Image.LANCZOS)
        if ho: a=np.array(q).astype(float);a[...,:3]=a[...,:3]*.86+np.array([150,104,120])*.1;q=Image.fromarray(a.astype(np.uint8))   # hintere Reihe etwas dunstiger
        X=max(0,min(W-q.width,round(t['x']-q.width/2)));k=Image.new('RGBA',alt.size);k.paste(q,(X,yu-ho-q.height));B.alpha_composite(k)
        if ho: a=np.array(B);a[yu-4:]=0;B=Image.fromarray(a)
    B.save(f'{H}haeuser/tausendtor/{i}.png')
if __name__=='__main__':
    W=json.load(open(H+'haeuser/wahl.json'));Z=json.load(open(H+'haeuser/zeilen.json'));nur=sys.argv[1:]
    for o in('tausendtor','siebenbrunn'): os.makedirs(H+'haeuser/'+o,exist_ok=True)
    with Pool(4) as p:
        p.map(einzeln,[q for q in W.items() if not nur or q[0] in nur],chunksize=3);p.map(zeile,[q for q in Z.items() if not nur or q[0] in nur],chunksize=2)
