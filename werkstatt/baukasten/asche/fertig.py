# fertig.py LEER ZIEL [namen] : setzt die gewaehlten Versuche (wahl.json) zu ganzen Karten zusammen, holt grobe Farbe und Helligkeit zum Teil vom alten Bild zurueck und schreibt ZIEL/NAME.png
import sys,os,json
import numpy as np
from PIL import Image,ImageFilter
from scipy import ndimage as nd
A_=os.path.dirname(os.path.abspath(__file__));H=os.environ.get('ORT') or A_;sys.path.insert(0,A_+'/..');from rueck import zurecht
K=json.load(open(H+'/stuecke.json'))['karten']
W0=dict(hell=.78,farbe=.65,plus=8,satt=1.22,kraft=1.1)
if os.path.exists(H+'/werte.json'): W0=json.load(open(H+'/werte.json'))
SP='stauchen' if A_!=H else False                                                                    # andere Orte: leere Raender aus dem neuen Bild fuellen
def karte(n,z,LEER,zwei=0,**w):
    w={**W0,**w};alt=Image.open(f'{LEER}/{n}.png').convert('RGB');B,h=K[n]['mass'];T=K[n]['teile'];S=np.zeros((h,B,3));M=np.zeros((h,B,1));A=np.array(alt.convert('YCbCr')).astype(float);z=z if isinstance(z,(list,tuple)) else [z]*len(T)
    for i,(x,y,b,c) in enumerate(T):
        N=np.array(Image.open(f'{H}/roh/{n}{"" if len(T)==1 else f"_{i}"}_{z[i]}.png').convert('RGB').resize((b,c),Image.LANCZOS).convert('YCbCr')).astype(float);a=A[y:y+c,x:x+b]
        for j in range(3):
            g=lambda q:nd.gaussian_filter(q[...,j],22 if j==0 else 9);N[...,j]+=(w['hell'] if j==0 else w['farbe'])*(g(a)-g(N)+(w['plus'] if j==0 else 0))
        m=np.ones((c,b));u,v=np.arange(b),np.arange(c)
        if len(T)>1:
            ub,vb=2*b-B,2*c-h;f=lambda t,l,q:np.clip((t-l/2)/40+.5,0,1) if q else np.clip((l/2-(t-(b if t is u else c)+l))/40+.5,0,1);m=np.minimum(f(u,ub,x>0)[None],f(v,vb,y>0)[:,None])+1e-4
        S[y:y+c,x:x+b]+=N*m[...,None];M[y:y+c,x:x+b]+=m[...,None]
    N=S/M;N,m1,x1=zurecht(N,A,SP)
    if zwei:                                                                    # zweiter Durchgang: feiner Boden, Lava und Wasser bleiben vom ersten
        E=N;N=np.array(Image.open(f'{H}/zwei/roh/{n}_{zwei}.png').convert('RGB').resize((B,h),Image.LANCZOS).convert('YCbCr')).astype(float);N,m2,x2=zurecht(N,E,SP);print(n,zwei,'',m1,x1,m2,x2)
        for j in range(3): s=26 if j==0 else 7;N[...,j]+=.8*(nd.gaussian_filter(E[...,j],s)-nd.gaussian_filter(N[...,j],s))
        SCH=w.get('schutz',[]);R=np.array(Image.fromarray(E.clip(0,255).astype(np.uint8),'YCbCr').convert('RGB')).astype(float);l=(R[...,0]>185)&(R[...,1]<R[...,0]*.78)&(R[...,2]<R[...,1]*.75)|(R[...,2]>R[...,0]*1.7)&(R[...,0]<60);l=nd.binary_opening(nd.binary_closing(l,iterations=2),iterations=3);L,q=nd.label(l);g=nd.sum(l,L,range(1,q+1)) if q else [];l=np.isin(L,[i+1 for i,v in enumerate(g) if v>2500]);
        for x0,y0,x1_,y1_ in SCH: l[y0:y1_,x0:x1_]=True
        l=nd.gaussian_filter(l.astype(float),1.2)[...,None];N=N*(1-l)+E*l
    if os.path.exists(f'{LEER}/{n}.json'):                                     # Schilder scharf vom alten Bild (sonst erfindet das Malprogramm Schrift)
        q=np.zeros((h,B))
        for d in json.load(open(f'{LEER}/{n}.json'))['D']:
            p=f"{H}/kruste/{d.get('k')}.png"
            if os.path.exists(p) and d['k']!='alt':
                a=np.array(Image.open(p).convert('RGBA'))[...,3]>90;x,y=d['x'],d['t'];y0,x0,y1,x1=max(0,y),max(0,x),min(h,y+a.shape[0]),min(B,x+a.shape[1]);q[y0:y1,x0:x1]=np.maximum(q[y0:y1,x0:x1],a[y0-y:y1-y,x0-x:x1-x])
        q=nd.gaussian_filter(nd.binary_dilation(q>0,iterations=2).astype(float),.8)[...,None];N=N*(1-q)+A*q
    y=N[...,0];g=nd.gaussian_filter(y,30);N[...,0]=g+(y-g)*w['kraft']
    N[...,1:]=128+(N[...,1:]-128)*w['satt'];return Image.fromarray(N.clip(0,255).astype(np.uint8),'YCbCr').convert('RGB').filter(ImageFilter.UnsharpMask(.7,50,0))
if __name__=='__main__':
    W=json.load(open(H+'/wahl.json'));os.makedirs(sys.argv[2],exist_ok=True)
    for n in sys.argv[3:] or W: karte(n,W[n]['z'],sys.argv[1],**{k:v for k,v in W[n].items() if k!='z'}).quantize(250,dither=0).save(f'{sys.argv[2]}/{n}.png',optimize=True)
