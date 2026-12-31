# ausschneiden.py [namen] : schneidet die Teile vom rosa Malgrund und verkleinert sie auf Spielgroesse
import sys,os,json
import numpy as np
from PIL import Image
from scipy import ndimage as nd
H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H+'/../../unterblau')
from klein import klein
ST=json.load(open(H+'/stuecke.json'))['stuecke'];W=json.load(open(H+'/wahl.json'));nur=sys.argv[1:]
def rand(M): return set(np.unique(np.r_[M[0],M[-1],M[:,0],M[:,-1]]))-{0}
def frei(p,schein=36,unten=0,strich=0,fuell=None,kern=0,ecke=None):
    a=np.array(Image.open(p).convert('RGB')).astype(float);h,b=a.shape[:2];ro=np.minimum(a[...,0],a[...,2])-a[...,1]
    if ecke: yy,xx=np.mgrid[:h,:b];z=(xx/b/ecke[0]+yy/h/ecke[1])<1;ro[z]=200;a[z]=a[h//2,b-3]           # Lichtstrahl oben links weg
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
def rosa(o):                                                                # rosa Reste zwischen den kleinen Knochen dunkel
    q=o.astype(int);m=(np.minimum(q[...,0],q[...,2])-q[...,1]>26)&(q[...,3]>0);o[m,:3]=(74,52,56);return o
if __name__!="__main__": W={}
for n,w in W.items():
    if nur and n not in nur: continue
    k=ST[w.get('stueck',n)];a,m=frei(f"{H}/roh/{w.get('stueck',n)}_{w['z']}.png",**w.get('frei',{}));a=(a*np.array(w.get('ton',[1,1,1]))).clip(0,255);o=klein(a,m,w.get('ziel',k['ziel']),w.get('farben',52));o=rosa(o) if 'bogen' in n else o;b=Image.fromarray(o)
    if n[:7]=='k_bogen': b=b.resize((b.width,round(b.height*.74)),Image.LANCZOS)                                     # Rippenboegen flacher
    if 'duene' in n:                                                          # Duenen: weiche Kante statt schwarzem Strich, der Fuss loest sich im Sand auf
        q=np.array(b).astype(int);al=q[...,3]>0;du=al&(q[...,:3].sum(-1)<250);q[du,:3]=(158,102,88);hh,bb=al.shape;yy,xx=np.mgrid[:hh,:bb];fu=np.array([np.where(al[:,k])[0].max() if al[:,k].any() else 0 for k in range(bb)]);ab=fu[None]-yy;M=np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])[yy%4,xx%4]/16.;q[(ab<15)&(ab/15.<M+.04),3]=0;b=Image.fromarray(q.astype(np.uint8))
    if w.get('glas'): q=np.array(b).astype(int);r_,g_,b_=q[...,0],q[...,1],q[...,2];m=(np.minimum(r_,b_)-g_>12)&(b_>150);l=q[m,:3].mean(-1);q[m,:3]=np.c_[l*.86,l*1.04,l*1.1].clip(0,255);b=Image.fromarray(q.astype(np.uint8))     # rosa Grund hinter Glas wird hellblau
    if 'farbton' in w:                                                        # gleiche Form in anderer Farbe
        q=np.array(b);v=np.array(Image.fromarray(q[...,:3]).convert('HSV')).astype(int);m=(v[...,1]>60)&((v[...,0]<9)|(v[...,0]>240)|(not w.get('nur_rot')));v[...,0]=np.where(m,int(w['farbton']*255),v[...,0]);v[...,1]=np.where(m,v[...,1]*(.62 if w['farbton']>.6 else .85),v[...,1]);q[...,:3]=np.array(Image.fromarray(v.astype(np.uint8),'HSV').convert('RGB'));b=Image.fromarray(q)
    b.save(f'{H}/{n}.png')
