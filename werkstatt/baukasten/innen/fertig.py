# fertig.py LEER ZIEL [namen] : verkleinert die gewaehlten Rohbilder (wahl.json: name -> Startzahl) auf Spielgroesse, holt die grobe Farbe des alten Raums zurueck und schreibt ZIEL/NAME.png
import sys,os,json
import numpy as np
from PIL import Image,ImageFilter
from scipy import ndimage as nd
H=os.path.dirname(os.path.abspath(__file__));ST=json.load(open(H+'/stuecke.json'))['stuecke'];sys.path.insert(0,H+'/..');from rueck import zurecht
def farbe(neu,alt,treu):                                                   # grobe Farbflecken (Unschaerfe) zum Teil vom alten Raum, feine Zeichnung vom neuen
    A=np.array(alt.convert('YCbCr')).astype(float);N=np.array(neu.convert('YCbCr')).astype(float);w=(.55,.75,.75) if treu else (.3,.15,.15)
    for i in range(3):
        g=lambda q:nd.gaussian_filter(q[...,i],5 if i else 14,mode='nearest');N[...,i]+=w[i]*(g(A)-g(N))
    N[...,1:]=128+(N[...,1:]-128)*(1.04 if treu else 1.1);return Image.fromarray(N.clip(0,255).astype(np.uint8),'YCbCr').convert('RGB')
def merken(neu,alt,n,LEER):                                                # Ausgang (helles Feld) und dunkle Schaechte in den schlichten Raeumen so hell oder dunkel lassen wie im alten Raum
    K=json.load(open(f'{LEER}/{n}.json'));z=K['z'];A,N=[np.array(q).astype(float) for q in(alt,neu)];M=np.zeros(A.shape[:2]);T={(t[0],t[1]) for t in K.get('tore') or []}
    for y,r in enumerate(z):
        for x,c in enumerate(r):
            if ((x,y) in T and c=='m') or (n=='stollen' and c=='|' and 0<x<len(r)-1 and 0<y<len(z)-2): M[y*32:y*32+32,x*32:x*32+32]=1
    if not M.any(): return neu
    M=nd.gaussian_filter(M,1.2)[...,None];g=lambda q:nd.gaussian_filter(q,(2.5,2.5,0));N+=M*(g(A)-g(N))*.92;return Image.fromarray(N.clip(0,255).astype(np.uint8))
def raum(n,z,LEER,farben=230):
    alt=Image.open(f'{LEER}/{n}.png').convert('RGB');neu=Image.open(f'{H}/roh/{n}_{z}.png').convert('RGB').resize(alt.size,Image.LANCZOS);y=lambda q:np.array(q.convert('YCbCr')).astype(float);N,*_=zurecht(y(neu),y(alt),True);neu=Image.fromarray(N.clip(0,255).astype(np.uint8),'YCbCr').convert('RGB')     # das Malprogramm verschiebt die Bilder
    neu=farbe(neu,alt,ST[n]['art']=='treu')
    if ST[n]['art']=='schlicht': neu=merken(neu,alt,n,LEER)
    neu=neu.filter(ImageFilter.UnsharpMask(.7,70,0));return neu.quantize(farben,dither=0)
if __name__=='__main__':
    W=json.load(open(H+'/wahl.json'));os.makedirs(sys.argv[2],exist_ok=True)
    for n in sys.argv[3:] or W: raum(n,W[n],sys.argv[1]).save(f'{sys.argv[2]}/{n}.png',optimize=True)
