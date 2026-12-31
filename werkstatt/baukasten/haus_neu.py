# haus_neu.py ORDNER [namen] : macht aus den neu gemalten Haeusern (haeuser/roh) Spielbilder in genau der alten Groesse und Lage. Struktur kommt vom neuen Bild, die Farbflaechen vom alten Haus (stadt/ORT/ID.png)
import sys,os,json,warnings
from multiprocessing import Pool
warnings.filterwarnings('ignore')
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from skimage.color import rgb2lab,lab2rgb
H=os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0,H+'/frost');sys.path.insert(0,H+'/../unterblau')
from ausschneiden import frei
from klein import klein
def bau(O,n,w):
    ort=w['ort'];alt=np.array(Image.open(f"{O}/stadt/{ort}/{w['id']}.png").convert('RGBA')).astype(float);am=alt[...,3]>110;ys,xs=np.where(am);y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min()+w.get('links',0),xs.max()+1;bw,bh=x1-x0,y1-y0
    a,m=frei(f"{O}/haeuser/roh/{n}_{w['z']}.png",**w.get('frei',{}));Y,X=np.where(m);a=a[Y.min():Y.max()+1,X.min():X.max()+1];m=m[Y.min():Y.max()+1,X.min():X.max()+1]
    F=max(2,round(700/max(bw,bh)));gr=(bw*F,bh*F);a=np.array(Image.fromarray(a.astype(np.uint8)).resize(gr,Image.LANCZOS)).astype(float);m=np.array(Image.fromarray((m*255).astype(np.uint8)).resize(gr,Image.BILINEAR))>127
    k=w.get('farbe',1.08)
    if k:
        q=alt[y0:y1,x0:x1];qm=am[y0:y1,x0:x1].astype(float);lo=rgb2lab(q[...,:3]/255)*qm[...,None];s=w.get('weich',2.2);lo=np.dstack([nd.gaussian_filter(lo[...,i],s) for i in range(3)])/np.maximum(nd.gaussian_filter(qm,s),.02)[...,None];lo=np.dstack([nd.zoom(lo[...,i],F,order=1) for i in range(3)])[:gr[1],:gr[0]]
        lp=rgb2lab(a/255);mf=m.astype(float);bl=np.dstack([nd.gaussian_filter(lp[...,i]*mf,s*F) for i in range(3)])/np.maximum(nd.gaussian_filter(mf,s*F),.02)[...,None];d=lo-bl;d[...,0]=np.clip(d[...,0],-20,40)
        # Schnee ruhig halten: wo das alte Haus weiss ist, wird die Zeichnung des neuen Bildes gedaempft (sonst stehen Flockenmuster auf den Daechern)
        g=np.array(Image.fromarray(alt[y0:y1,x0:x1].astype(np.uint8)).convert('RGB').resize(gr,Image.BILINEAR));gl=rgb2lab(g/255);sn=np.clip((gl[...,0]-84)/6,0,1)*np.clip((14-np.hypot(gl[...,1],gl[...,2]))/5,0,1)*(nd.gaussian_filter((lp[...,0]>62).astype(float),F*.4))*w.get('schnee',0)
        lp[...,0]=np.clip(lp[...,0]+d[...,0]*w.get('hell',.78),0,100);wt=np.clip(lp[...,0]/22,.25,1)[...,None];lp[...,1:]=lp[...,1:]+d[...,1:]*k*wt;lp=lp*(1-sn[...,None])+(gl*.72+lp*.28)*sn[...,None] if w.get('schnee') else lp;a=(lab2rgb(lp)*255).clip(0,255)
    o=klein(a,m,(bw,bh),w.get('farben',110));z=np.zeros(alt.shape,np.uint8);h_,w_=o.shape[:2];z[y1-h_:y1,x0:x0+w_]=o[:, :z.shape[1]-x0]
    if 'schild' in w: a0,b0,a1,b1=w['schild'];z[b0:b1,a0:a1]=np.array(Image.open(f"{O}/stadt/{ort}/{w['id']}.png").convert('RGBA'))[b0:b1,a0:a1] # Ladenschild aus dem alten Bild
    return z
def eins(x):
    O,n,w=x;Image.fromarray(bau(O,n,w)).save(f"{O}/haeuser/{w['ort']}/{w['id']}.png")
if __name__=='__main__':
    O=os.path.abspath(sys.argv[1]);W=json.load(open(O+'/haeuser/wahl.json'))
    for o in {w['ort'] for w in W.values()}: os.makedirs(f"{O}/haeuser/{o}",exist_ok=True)
    with Pool(4) as p: p.map(eins,[(O,n,w) for n,w in W.items() if len(sys.argv)<3 or n in sys.argv[2:]],chunksize=4)
