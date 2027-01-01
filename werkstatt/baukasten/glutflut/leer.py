# leer.py : baut aus plan.json die Vorlagen leer/NAME.png (Boden aus tempel1 und tempel2, Mauern, Wurzeln, Saeulen). Wurzeln liegen nur auf Mauern, damit kein Gehfeld verdeckt wird
import json,os,random,math
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
H=os.path.dirname(os.path.abspath(__file__));os.makedirs(H+'/leer',exist_ok=True);T1,T2=[Image.open(f'{H}/../innen/bilder/tempel{i}.png').convert('RGB') for i in(1,2)]
k=lambda b,x,y,w=32,h=32:b.crop((x,y,x+w,y+h))
B=[k(T1,x*32,y*32) for x,y in((2,3),(3,3),(4,3),(4,4),(3,4),(10,2),(8,2),(9,2),(1,10),(3,10),(6,10),(3,11),(5,11),(7,11),(12,11),(15,11),(13,10),(3,8),(2,8),(1,7))];MO=[k(T1,x*32,y*32) for x,y in((9,4),(11,10),(7,10),(15,7),(4,2))]
TON={'gf_wurzel1':((118,84,52),(70,92,44)),'gf_wurzel2':((98,84,74),(52,96,92)),'gf_wurzel3':((136,92,70),(104,84,50)),'gf_wurzel4':((150,112,62),(120,104,48))}
def ziegel(d,x,y,w,h,c,R):
    for r in range(h//11+1):
        for i in range(-1,w//22+2):
            a=x+i*22+(r%2)*11;t=R.randint(-9,9);q=(max(a,x),y+r*11,min(a+20,x+w-1),min(y+r*11+9,y+h-1))
            if q[2]>q[0] and q[3]>q[1]: d.rectangle(q,fill=tuple(v+t for v in c))
for n,P in json.load(open(H+'/plan.json')).items():
    p=P['plan'];h,w=len(p),len(p[0]);R=random.Random(n);o=Image.new('RGB',(w*32,h*32));d=ImageDraw.Draw(o);W=lambda x,y:not(0<=x<w and 0<=y<h) or p[y][x]=='|';rc,mc=TON[n]
    for y in range(h):
        for x in range(w):
            if W(x,y): continue
            f=R.choice(B);f=f.transpose(0) if R.random()<.5 else f;o.paste(R.choice(MO) if R.random()<.11 and p[y][x]=='_' else f,(x*32,y*32))
            if W(x,y-1): s=Image.new('RGBA',(32,10));ImageDraw.Draw(s).rectangle((0,0,32,10),fill=(20,22,16,110));o.paste(s.convert('RGB'),(x*32,y*32),s.split()[3])
    for y in range(h):
        for x in range(w):
            if not W(x,y): continue
            X,Y=x*32,y*32;vorn=not W(x,y+1);d.rectangle((X,Y,X+31,Y+31),fill=(24,28,26));ziegel(d,X,Y,32,32,(44,50,46) if not vorn else (112,108,88),R)
            if vorn: d.rectangle((X,Y,X+31,Y+7),fill=(146,142,116));d.line((X,Y+8,X+31,Y+8),fill=(40,38,30))
            for a,b,q in((-1,0,(X,Y,X+3,Y+31)),(1,0,(X+28,Y,X+31,Y+31)),(0,-1,(X,Y,X+31,Y+4))):
                if not W(x+a,y+b): d.rectangle(q,fill=(128,126,104))
    M=[(x,y) for y in range(h) for x in range(w) if W(x,y)];eng={(x+a,y+b) for y in range(h) for x in range(w) if p[y][x]!='m' and not W(x,y) and W(x-1,y) and W(x+1,y) for a in(-1,0,1) for b in(-1,0,1)}   # Engstellen und Tore bleiben frei von Wurzeln
    WM=[q for q in M if q not in eng];maske=Image.new('L',o.size);md=ImageDraw.Draw(maske)
    for x,y in M: md.rectangle((x*32,y*32,x*32+31,y*32+31),fill=255)
    L=o.copy();l=ImageDraw.Draw(L)
    for i in range(len(M)//8):                                              # dicke Wurzeln laufen die Mauern entlang
        x,y=R.choice(WM);g=R.choice([13,11,9,7]);weg=[(x*32+16,y*32+16)];war={(x,y)};r=R.choice([(1,0),(-1,0),(0,1),(0,-1)])
        for j in range(R.randint(5,11)):
            Z=[q for q in((r[0],r[1]),(r[1],r[0]),(-r[1],-r[0])) if 0<=x+q[0]<w and 0<=y+q[1]<h and W(x+q[0],y+q[1]) and (x+q[0],y+q[1]) not in war and (x+q[0],y+q[1]) not in eng]
            if not Z: break
            r=Z[0] if R.random()<.88 else R.choice(Z);x+=r[0];y+=r[1];war.add((x,y));weg.append((x*32+16+R.randint(-8,8),y*32+16+R.randint(-8,8)))
        if len(weg)<3: continue
        Q=[]
        for a,b,c in zip(weg,weg[1:],weg[2:]+[weg[-1]]):
            m0=((a[0]+b[0])/2,(a[1]+b[1])/2);m1=((b[0]+c[0])/2,(b[1]+c[1])/2)
            Q+=[((1-t)**2*m0[0]+2*t*(1-t)*b[0]+t*t*m1[0],(1-t)**2*m0[1]+2*t*(1-t)*b[1]+t*t*m1[1]) for t in np.linspace(0,1,24)]
        for s,c in((2,(34,24,16)),(0,rc),(-3,tuple(min(255,v+34) for v in rc))):
            for j,(a,b) in enumerate(Q): e=g*(1-.65*j/len(Q))+s;e=max(e,1 if s<0 else 2);v=-e*.35 if s<0 else 0;l.ellipse((a-e+v,b-e+v,a+e+v,b+e+v),fill=c)
    for i in range(len(M)//2):
        x,y=R.choice(M);a,b=x*32+R.randint(0,31),y*32+R.randint(0,31);e=R.randint(4,10)
        for _ in range(5): q,v,t=a+R.randint(-e,e),b+R.randint(-e,e),R.randint(-14,26);l.ellipse((q-4,v-4,q+4,v+3),fill=tuple(c+t for c in mc))
    o.paste(L,(0,0),maske)
    for y in range(h):
        for x in range(w):
            if p[y][x]=='m': o.paste(k(T1,288,384),(x*32,y*32));o.paste(k(T1,288,416),(x*32,y*32+32))
            if p[y][x]=='o': o.paste(k(T1,64,182,32,72),(x*32,y*32-42))
    o.save(f'{H}/leer/{n}.png');json.dump({'D':[],'z':p},open(f'{H}/leer/{n}.json','w'))
