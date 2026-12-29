# klein.py : macht aus den gewaehlten grossen Bildern (wahl.json: name -> datei) Spielbilder in Zielgroesse, freigestellt, mit wenigen Farben, dazu liste.json
import json,os,sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
H=os.environ.get('ORDNER',os.path.dirname(os.path.abspath(__file__)));ST=json.load(open(f'{H}/stuecke.json'))['stuecke'];W=json.load(open(f'{H}/wahl.json'))
def frei(p,loecher=True,unten=None,schein=False,ab=70,dicht=0):
    a=np.array(Image.open(p).convert('RGB')).astype(float)
    if unten: a[unten:]=a[2,2]                                            # Bodenbrett abschneiden
    if schein: a[(a[...,1]>205)&(a[...,2]>205)]=a[2,2]                     # heller Schein zwischen den Teilen weg
    hell=a.min(-1)>228;bunt=a.max(-1)-a.min(-1)<16
    weiss=hell&bunt;F,n=nd.label(weiss);rand=set(np.unique(np.r_[F[0],F[-1],F[:,0],F[:,-1]]))-{0};grund=np.isin(F,list(rand))
    if dicht:                                                             # heller Rand am Bild: Luecken im Umriss nicht durchlassen
        eng=nd.binary_erosion(weiss,iterations=dicht,border_value=1);F2,_=nd.label(eng);r2=set(np.unique(np.r_[F2[0],F2[-1],F2[:,0],F2[:,-1]]))-{0};grund=nd.binary_dilation(np.isin(F2,list(r2)),iterations=dicht)&weiss
    ton=np.median(a[grund],0);innen,k=nd.label((np.abs(a-ton).max(-1)<7)&~grund)      # eingeschlossene Stellen in genau der Grundfarbe sind Loecher
    for i,s in enumerate(nd.find_objects(innen)):
        g=innen[s]==i+1
        if loecher is not False and (loecher is True or any(innen[y,x]==i+1 for x,y in loecher)) and g.sum()>ab and a[s][g].std(0).max()<3: grund[s]|=nd.binary_dilation(g)
    schatten=(a.min(-1)>196)&(a.max(-1)-a.min(-1)<30)                     # blasser Bodenschatten haengt am Grund
    G,n=nd.label(schatten|grund);u=set(np.unique(G[grund]))-{0};S=np.isin(G,list(u));S=nd.binary_opening(S,iterations=3)|grund
    if dicht: S=grund
    m=~S;m=nd.binary_opening(m,iterations=1);L,n=nd.label(m);g=nd.sum(m,L,range(1,n+1));m=np.isin(L,[i+1 for i,q in enumerate(g) if q>g.max()*.004])
    return a,m
def wenige(c,al,n):  # wenige Farben, seltene kraeftige Toene zaehlen mit, sonst werden lila Korallen grau
    v=c[al].astype(float);u,z=np.unique((v//10).astype(int),axis=0,return_counts=True);u=u*10+5.;g=z**.5*(1+(u.max(1)-u.min(1))/90)
    M=[u[(g*(u.sum(1)<500)).argmax()]]
    d=((u-M[0])**2).sum(1)
    for _ in range(n-1): M.append(u[(d*g).argmax()]);d=np.minimum(d,((u-M[-1])**2).sum(1))
    M=np.array(M)
    for _ in range(12):
        q=((u[:,None]-M[None])**2).sum(-1).argmin(1)
        for i in range(n):
            if (q==i).any(): M[i]=np.average(u[q==i],axis=0,weights=g[q==i])
    o=c.astype(float).copy();o[al]=M[((v[:,None]-M[None])**2).sum(-1).argmin(1)];return o.round().clip(0,255).astype(np.uint8)
def klein(a,m,ziel,farben):
    ys,xs=np.where(m);a=a[ys.min():ys.max()+1,xs.min():xs.max()+1];m=m[ys.min():ys.max()+1,xs.min():xs.max()+1];h,w=m.shape;f=min((ziel[0]-2)/w,(ziel[1]-2)/h);W2,H2=round(w*f),round(h*f)
    # Umriss vor dem Verkleinern verstaerken, damit er eine volle Punktbreite behaelt
    k=max(1,round(.55/f));rand=m&~nd.binary_erosion(m,iterations=k,border_value=0);b=a.copy();b[rand]=b[rand]*.35+np.array([26,18,36])*.65
    q=np.dstack([b*m[...,None],m*255.]);r=np.dstack([np.array(Image.fromarray(q[...,i].astype(np.float32)).resize((W2,H2),Image.BOX)) for i in range(4)])
    al=r[...,3]/255;c=(r[...,:3]/np.maximum(al,.01)[...,None]).clip(0,255);al=al>.5
    g=c+ (c-nd.gaussian_filter(c,(1,1,0)))*.55                            # etwas schaerfer, sonst wirkt es weich neben den Haeusern im Spiel
    c=g.clip(0,255).astype(np.uint8);c=wenige(c,al,farben)
    o=np.zeros((H2+2,W2+2,4),np.uint8);o[1:-1,1:-1,:3]=c;o[1:-1,1:-1,3]=al*255;o[o[...,3]==0]=0;return o
def allein(m):  # nur das groesste zusammenhaengende Stueck behalten (Nachbarn am Bildrand weg)
    L,n=nd.label(m);g=nd.sum(m,L,range(1,n+1));return L==1+int(np.argmax(g))
def faerben(a,w):  # dreh: Farbton drehen (Grad), satt: Saettigung, reihe: Helligkeit auf eine eigene Farbreihe legen
    if w.get('reihe'):
        r=np.array(w['reihe'],float);l=(a@np.array([.35,.5,.15])/255).clip(0,1);x=np.linspace(0,1,len(r));return np.dstack([np.interp(l,x,r[:,i]) for i in range(3)])
    if not w.get('dreh') and not w.get('satt'): return a
    y=a@np.array([.299,.587,.114]);u=np.radians(w.get('dreh',0));i=a@np.array([.596,-.274,-.322]);q=a@np.array([.211,-.523,.312]);s=w.get('satt',1);i2=(i*np.cos(u)-q*np.sin(u))*s;q2=(i*np.sin(u)+q*np.cos(u))*s
    return np.dstack([y+.956*i2+.621*q2,y-.272*i2-.647*q2,y-1.106*i2+1.703*q2]).clip(0,255)
if __name__=='__main__':
    os.makedirs(f'{H}/gross',exist_ok=True);liste=[]
    nur=set(sys.argv[1:])
    if nur: liste=[e for e in json.load(open(f'{H}/liste.json')) if e['name'] not in nur]          # klein.py name ... : nur diese neu, der Rest der Liste bleibt
    for n,w in W.items():
        if nur and n not in nur: continue
        k=ST[w.get('stueck',n)];ziel=w.get('ziel',k['ziel']);a,m=frei(f'{H}/{w["datei"]}',w.get('loch',True),w.get('unten'),w.get('schein'),w.get('ab',70),w.get('dicht',0));m=allein(m) if w.get('nur') else m;a=faerben(a,w)*np.array(w.get('ton',[1,1,1]));o=klein(a.clip(0,255),m,ziel,w.get('farben',56));Image.fromarray(o).save(f'{H}/{n}.png')
        g=np.dstack([a.astype(np.uint8),(m*255).astype(np.uint8)]);ys,xs=np.where(m);Image.fromarray(g[ys.min():ys.max()+1,xs.min():xs.max()+1]).save(f'{H}/gross/{n}.png')
        h,b=o.shape[:2];tuer=w.get('tuer');x=round((tuer-xs.min())/(xs.max()+1-xs.min())*(b-2)+1) if tuer else b//2
        liste.append(dict(name=n,datei=n+'.png',gross=f'gross/{n}.png',breite=b,hoehe=h,fuss=[x,h-1]));print(n,b,h,x)
    json.dump(liste,open(f'{H}/liste.json','w'),ensure_ascii=False,indent=1)
