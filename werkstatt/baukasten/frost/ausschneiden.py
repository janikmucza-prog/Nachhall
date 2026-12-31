# ausschneiden.py [namen] : schneidet die Teile vom rosa Malgrund (Schnee ist weiss, darum kein weisser Grund) und verkleinert sie auf Spielgroesse
import sys,os,json
import numpy as np
from PIL import Image
from scipy import ndimage as nd
H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H+'/../../unterblau')
from klein import klein
ST=json.load(open(H+'/stuecke.json'))['stuecke'];W=json.load(open(H+'/wahl.json'));nur=sys.argv[1:]
def rand(M): return set(np.unique(np.r_[M[0],M[-1],M[:,0],M[:,-1]]))-{0}
def frei(p,schein=36,unten=0,strich=0,fuell=None,kern=0):
    a=np.array(Image.open(p).convert('RGB')).astype(float);h,b=a.shape[:2];ro=np.minimum(a[...,0],a[...,2])-a[...,1]
    if unten: ro[unten:]=200;a[unten:]=a[2,2]
    m0=ro>schein;L,_=nd.label(m0);g=np.isin(L,list(rand(L)));to=np.median(a[g],0);inn,n=nd.label((np.abs(a-to).max(-1)<44)&(ro>70)&~g)      # Loecher haben genau die Grundfarbe
    for i,s in enumerate(nd.find_objects(inn)):
        q=inn[s]==i+1
        if q.sum()>60: g|=nd.binary_dilation(np.isin(L,[v for v in np.unique(L[s][q]) if v]) if False else np.pad(q,((s[0].start,h-s[0].stop),(s[1].start,b-s[1].stop))),iterations=3)&m0
    m=~g
    if strich:                                                             # duenne Bodenlinie neben dem Fuss weg
        z=nd.binary_opening(m,np.ones((9,1)));m&=z|(np.arange(h)[:,None]<h*strich)
    m=nd.binary_opening(m,iterations=1);L,n=nd.label(m);q=nd.sum(m,L,range(1,n+1));m=np.isin(L,[i+1 for i,v in enumerate(q) if v>q.max()*(kern or .003)])
    nah=m&(nd.distance_transform_edt(m)<7);ue=np.clip(ro,0,None)*nah;a[...,0]-=ue*.95;a[...,2]-=ue*.75                                        # rosa Saum entfaerben
    if fuell:                                                              # Luecke hinter dem Eistor dunkelblau schliessen
        zu=nd.binary_fill_holes(m)&~m;zu=nd.binary_dilation(zu,iterations=3)&~m;y=np.arange(h)[:,None,None]/h;a=np.where(zu[...,None],np.array(fuell)*(.7+.7*y),a);m|=zu
    return a.clip(0,255),m
os.makedirs(H+'/gross',exist_ok=True)
for n,w in W.items():
    if nur and n not in nur: continue
    k=ST[w.get('stueck',n)];a,m=frei(f"{H}/roh/{w.get('stueck',n)}_{w['z']}.png",**w.get('frei',{}));a=(a*np.array(w.get('ton',[1,1,1]))).clip(0,255);o=klein(a,m,w.get('ziel',k['ziel']),w.get('farben',52));Image.fromarray(o).save(f'{H}/{n}.png')
