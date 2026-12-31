# pruefen.py NAME FIGUREN : steht ein neues Teil auf Weg, Wasser, Fluss oder einer Figur, und bleibt jedes Feld erreichbar, wenn seine Fussfelder gesperrt werden?
import sys,json,os
from PIL import Image
U=os.path.dirname(os.path.abspath(__file__))+'/';k=sys.argv[1];K=json.load(open(U+f'karten/{k}.json'));P=json.load(open(U+f'karten/{k}.plan.json'));Z=[''.join(z) for z in P['raster']];F={(a,b) for a,b,*_ in json.load(open(sys.argv[2]))};ST={tuple(map(int,q.split(','))) for q in K.get('strom',{})};n_=0;S=set()
FREI='=.,_:%B*T' if any('|' in z and '_' in z for z in Z) else '=.,:%B*T|L';H=len(Z);W=len(Z[0]);T=[(q,0) for q in K.get('spuren',[])]+[(q[:3]+([q[3]['f']] if len(q)>3 and 'f' in q[3] else []),1) for q in K.get('gross',[])]
for (n,x,y,*f),g in T:
    if n in('p_haufen','h_bogen','h_koenig','r_tor','k_block'): continue
    b=Image.open(U+n+'.png');b_=b.width*(f[0] if f else 1);x0,x1=x*32-b_/2+5,x*32+b_/2-5;y1=y*32-1
    for i in range(max(0,int(x0//32)),min(W-1,int(x1//32))+1):
        for j in range(int((y1-12)//32),min(H-1,int(y1//32))+1):
            c=Z[j][i]
            if c in '=T~%B' and not(c=='%' and g) or (i,j) in F or (i,j) in ST: n_+=1;print(k,n,(i,j),c,'Figur' if (i,j) in F else '')
            if c in FREI: S.add((i,j))
def fuell(sp):
    st=[(i,j) for j in range(H) for i in range(W) if Z[j][i] in '=_' and (i,j) not in sp];ges=set();best=set()
    for a in st:
        if a in ges: continue
        q=[a];g={a}
        while q:
            i,j=q.pop()
            for p in((i+1,j),(i-1,j),(i,j+1),(i,j-1)):
                if 0<=p[0]<W and 0<=p[1]<H and p not in g and p not in sp and Z[p[1]][p[0]] in FREI: g.add(p);q.append(p)
        ges|=g;best=max(best,g,key=len)
    return best
a,b=fuell(F),fuell(F|S);ab=a-b-S
print(k,'Treffer',n_,'abgeschnitten',sorted(ab)[:8],'| sperren:',' '.join(f'{i},{j}' for i,j in sorted(S)))
