# vergleich.py LEER BILD [namen] : vergleicht die Formen jedes Felds mit dem alten Raum (Versatz bis 6 Punkte erlaubt) und schreibt die auffaelligsten Stellen als Paare alt|neu in BILD
import sys,os,json
import numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as nd
from multiprocessing import Pool
H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H);from fertig import raum
L=sys.argv[1];W=json.load(open(H+'/wahl.json'))
def eins(n):
    A,N=[x.convert('RGB') for x in(Image.open(f'{L}/{n}.png'),raum(n,W[n],L))];a,b=[np.array(x).astype(float) for x in(A,N)];h,w=a.shape[:2]
    hp=lambda q:nd.gaussian_filter(q,(1.5,1.5,0))-nd.gaussian_filter(q,(9,9,0));a,b=hp(a),hp(b);g=lambda q:nd.uniform_filter(q.sum(-1),45);ea,eb=g(a*a),g(b*b);best=np.full((h,w),-1.);sh=np.zeros((h,w))
    for dy in(-6,-3,0,3,6):
        for dx in(-6,-3,0,3,6):
            c=np.roll(b,(dy,dx),(0,1));k=g(a*c)/np.sqrt(ea*g(c*c)+1e3);m=k>best;best[m]=k[m];sh[m]=max(abs(dx),abs(dy))
    e=np.sqrt(np.maximum(ea,eb));s=np.median(e);r=[]
    for y in range(16,h-8,32):
        for x in range(16,w-8,32):
            st=(1-best[y,x])*min(e[y,x]/s,2.2)
            r.append((float(st),x//32,y//32,float(best[y,x])))
    r.sort(reverse=True);t=[];
    for q in r:
        if all(abs(q[1]-p[1])>1 or abs(q[2]-p[2])>1 for p in t): t.append(q)
        if len(t)>3: break
    o=[(q,n,A.crop((q[1]*32-24,q[2]*32-24,q[1]*32+56,q[2]*32+56)),N.crop((q[1]*32-24,q[2]*32-24,q[1]*32+56,q[2]*32+56))) for q in t]
    return n,float(best[16::32,16::32].mean()),float((sh[16::32,16::32]>=6).mean()),o
if __name__=='__main__':
    with Pool(4) as p: E=p.map(eins,sys.argv[3:] or list(W),chunksize=4)
    print('wenig aehnlich:',' '.join(f'{n}({m:.2f})' for n,m,_,_ in sorted(E,key=lambda e:e[1])[:25]));print('verschoben:',' '.join(f'{n}({v:.2f})' for n,_,v,_ in sorted(E,key=lambda e:-e[2])[:12]))
    T=sorted([q for e in E for q in e[3]],key=lambda q:-q[0][0])[:120];o=Image.new('RGB',(1980,12*166),(20,20,20));d=ImageDraw.Draw(o)
    for i,(q,n,a,b) in enumerate(T):
        x,y=i%10*198,i//10*166;o.paste(a.resize((97,97),0) if 0 else a.resize((97,97)),(x,y+12));o.paste(b.resize((97,97)),(x+98,y+12));d.text((x+1,y),f'{n} {q[1]},{q[2]} {q[0]:.1f}',fill='yellow')
    o=o.crop((0,0,1980,12*166))
    # enger packen
    p=Image.new('RGB',(1980,12*112));[p.paste(o.crop((0,j*166,1980,j*166+111)),(0,j*112)) for j in range(12)];p.save(sys.argv[2])
