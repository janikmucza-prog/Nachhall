# sanduhr.py NAME ZIEL [FIGUREN] : setzt eine Kammer der grossen Sanduhr auf dem echten Raster zusammen. Nur ein Probebild, nichts davon laeuft im Spiel
import sys,json,random,os
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
from scipy import ndimage as nd
U=os.path.dirname(os.path.abspath(__file__))+'/';NAME=sys.argv[1];K_=json.load(open(U+f'karten/{NAME}.json'));SAAT=K_['saat'];P_=json.load(open(U+f'karten/{NAME}.plan.json'))
Z=P_['raster'];h,w=len(Z),len(Z[0]);W,HH=w*32,h*32;r=random.Random(SAAT);y,x=np.mgrid[:HH,:W]
bild=lambda n:Image.open(U+n+'.png').convert('RGBA')
def rausch(g,s): return nd.zoom(np.random.RandomState(s+SAAT*100).rand(HH//g+3,W//g+3),g,order=3)[:HH,:W].clip(0,1)
G=np.array([list(z) for z in Z]);m=np.pad((G!='|').astype(float),2);m=nd.gaussian_filter(nd.zoom(m,32,order=0),18 if K_['art']=='koerner' else 13)[64:-64,64:-64];raum=m>.42 if K_['art']!='koerner' else np.hypot((x-366)/332.,(y-356)/306.)<1
def ton(b,f,k,al=1.): a=np.array(b).astype(float);a[...,:3]=a[...,:3]*(1-k)+np.array(f)*k;a[...,3]*=al;return Image.fromarray(a.clip(0,255).astype(np.uint8))
def setz(im,b,X,Y): X,Y=int(X),int(Y);c=(max(0,-X),max(0,-Y));im.alpha_composite(b,(max(0,X),max(0,Y)),c) if c[0]<b.width and c[1]<b.height and X<W and Y<HH else None
fern=nd.distance_transform_edt(~raum)
# ---------- was hinter dem Glas liegt ----------
A=K_['art']
if A=='schichten':                                                          # tief im Sand: Schichten mit Fundstuecken
    t=y+rausch(170,1)*120+rausch(40,2)*16;s=(t/46).astype(int);F=np.array([(84,58,96),(104,70,102),(70,48,90),(120,82,104),(92,60,86),(62,46,88)],float);B=F[s%6]*(.92+.14*rausch(9,3))[...,None];k=(t%46);B[k<2]*=1.35;B[k>42]*=.84
    im=Image.fromarray(B.clip(0,255).astype(np.uint8)).convert('RGBA');L=[];N=['k_schale','u_graete','u_schluessel','u_truhe','g_krug2','k_horn','u_zahnrad','u_taschenuhr','k_wirbel2','u_topf'];r.shuffle(N);z=0
    for _ in range(900):
        X,Y=r.randrange(10,W-10),r.randrange(10,HH-10);b=bild(N[z%len(N)])
        if fern[Y,X]<max(b.size)*.55+20 or any(np.hypot(X-a,Y-c)<92 for a,c in L): continue
        L.append((X,Y));z+=1;b=ton(b.rotate(r.uniform(-34,34),expand=1,resample=Image.BICUBIC),(96,66,106),.42);setz(im,b,X-b.width/2,Y-b.height/2)
elif A=='raeder':                                                            # das Uhrwerk
    B=np.array([24,36,66])*(.8+.4*rausch(90,1))[...,None];im=Image.fromarray(B.clip(0,255).astype(np.uint8)).convert('RGBA');q=bild('u_rad')
    for lage in(0,1):
        L=[]
        for _ in range(500):
            X,Y=r.randrange(-20,W+20),r.randrange(-20,HH+20);g=r.choice([70,96,130,170,200]) if lage else r.choice([120,170,230])
            if any(np.hypot(X-a,Y-c)<(g+e)*(.46 if lage else .4) for a,c,e in L) or fern[min(HH-1,max(0,Y)),min(W-1,max(0,X))]<(g*.2): continue
            L.append((X,Y,g));b=q.rotate(r.uniform(0,45),expand=1,resample=Image.BICUBIC);b=b.resize((g,g),Image.LANCZOS);b=ton(b,r.choice([(64,132,140),(150,104,84),(120,116,120)]) if lage else (30,46,80),.55 if lage else .8)
            setz(im,ton(b,(10,14,34),1,.5),X-g/2+5,Y-g/2+7);setz(im,b,X-g/2,Y-g/2)
elif A=='nacht':                                                             # der Blick hinaus: Wueste bei Nacht
    t=(y/HH)[...,None];B=np.array([44,34,86])*(1-t)+np.array([176,104,140])*t;im=Image.fromarray(B.astype(np.uint8)).convert('RGBA');d=ImageDraw.Draw(im)
    for _ in range(230):
        X,Y=r.randrange(W),int(r.random()**1.3*HH*.55);d.point((X,Y),fill=(255,240,214))
        if r.random()<.2: d.line((X-2,Y,X+2,Y),fill=(255,240,214));d.line((X,Y-2,X,Y+2),fill=(255,240,214))
    d.ellipse((90,70,150,130),fill=(255,236,196));d.ellipse((108,62,164,118),fill=(66,48,98))
    for k,(ba,f) in enumerate(((.34,(112,72,122)),(.46,(140,84,122)),(.6,(104,62,110)),(.76,(76,48,98)))):
        z=np.random.RandomState(k+4);p=HH*ba+np.interp(np.arange(W),np.linspace(0,W,7),z.rand(7)*110)+np.sin(np.arange(W)/90.+k*2)*26;m_=y>p[None];a=np.array(im).astype(float);q=np.clip((y-p[None])/180,0,1)[...,None];a[...,:3]=np.where(m_[...,None],np.array(f)*(1.12-.3*q)+(np.sin((y-p[None]+x*.2)/5.)>.86)[...,None]*8,a[...,:3]);ka=m_&(y<p[None]+3);a[ka,:3]=np.array(f)*1.5;im=Image.fromarray(a.clip(0,255).astype(np.uint8))
        for _ in range(9):
            X=r.randrange(W);n=r.choice(['p_palme1','p_palme2','p_kaktus1','p_mesa1','p_mesa2','p_duene1','s_kamel','t_kamel'] if k else ['p_mesa1','p_mesa2']);b=bild(n);g=.42+.18*k;b=b.resize((round(b.width*g),round(b.height*g)),Image.LANCZOS);setz(im,ton(b,f,.62-.06*k),X-b.width/2,p[X]-b.height+8+r.randint(0,26))
else:                                                                        # unten: lauter riesige Sandkoerner
    im=Image.new('RGBA',(W,HH),(44,34,66,255));q=[bild('u_korn_'+n) for n in('gelb','rot','weiss','tuerkis','apricot','lila')]
    for j in range(-1,HH//62+2):
        for i in range(-1,W//84+2): b=r.choice(q);g=r.randint(92,122);b=ton(b.resize((g,g),Image.LANCZOS).rotate(r.uniform(0,360),resample=Image.BICUBIC),(62,44,86),.56);setz(im,b,i*84+(42 if j%2 else 0)-g/2+r.randint(-8,8),j*62-g/2+r.randint(-6,6))
B=np.array(im)[...,:3].astype(float);B*=np.clip(.72+fern/150,.72,1.04)[...,None]
# ---------- Boden: goldener Sand mit Rippeln, dazu Zifferblaetter oder Ringe ----------
bo=np.ones((HH,W,3))*np.array((246,200,122.));q=np.clip((rausch(80,11)-.45)*3,0,1);q=np.round(q*5)/5;bo=bo*(1-q[...,None]*.5)+np.array((228,164,92))*q[...,None]*.5;q=np.clip((rausch(60,12)-.55)*4,0,1)[...,None];bo=bo*(1-q*.7)+np.array((255,226,160))*q*.7
di=nd.distance_transform_edt(raum)
if K_.get('kreise'): cx,cy=[v*32 for v in K_['kreise']];ph=np.hypot(x-cx,(y-cy)*1.12)+rausch(40,14)*10
else: ph=y*.94+x*.18+rausch(64,14)*46
ri=np.sin(ph/3.);bo[ri>.62]*=.95;bo[ri<-.8]=bo[ri<-.8]*.8+np.array((255,232,176))*.2;ko=np.random.RandomState(5).rand(HH//2,W//2).repeat(2,0).repeat(2,1);bo[ko>.986]*=1.07;bo[ko<.012]*=.88
im=Image.fromarray(bo.clip(0,255).astype(np.uint8));d=ImageDraw.Draw(im)
for i,j,g in K_.get('uhren',[]):
    X,Y=i*32,j*32
    for o,f in((1,(255,232,180)),(0,(196,132,76))):
        d.ellipse((X-g,Y-g*.8+o,X+g,Y+g*.8+o),outline=f,width=2);d.ellipse((X-g+8,Y-g*.8+8+o,X+g-8,Y+g*.8-8+o),outline=f)
        for k in range(12): a=k*np.pi/6;d.line((X+np.cos(a)*(g-14),Y+np.sin(a)*(g-14)*.8+o,X+np.cos(a)*(g-20),Y+np.sin(a)*(g-20)*.8+o),fill=f,width=2)
        d.line((X,Y+o,X-g*.3,Y-g*.36+o),fill=f,width=2);d.line((X,Y+o,X+g*.05,Y-g*.55+o),fill=f,width=2)
if K_.get('kreise'):
    for g in(70,130,196,262): d.ellipse((cx-g,cy-g*.9,cx+g,cy+g*.9),outline=(204,142,84),width=2);d.ellipse((cx-g,cy-g*.9+2,cx+g,cy+g*.9+2),outline=(255,232,178))
fa=lambda j,i:Z[j][i] if 0<=j<h and 0<=i<w else '|'
for _ in range(W*HH//900):                                                   # bunte Koernchen
    X,Y=r.randrange(4,W-4),r.randrange(4,HH-4)
    if raum[Y,X] and di[Y,X]>12: f=r.choice([(255,246,224),(236,110,96),(76,186,186),(150,96,180),(255,214,90),(184,120,70)]);d.point((X,Y),fill=f);d.point((X+1,Y),fill=f);d.point((X,Y+1),fill=tuple(int(v*.7) for v in f)) if r.random()<.5 else None
def spur(L):
    for (a,b),(c,e) in zip(L,L[1:]):
        l=max(1,np.hypot(c-a,e-b)*32);s=1
        for t in np.arange(0,l,13): s=-s;px,py=-(e-b)*32/l,(c-a)*32/l;X=(a+(c-a)*t/l)*32+px*4*s;Y=(b+(e-b)*t/l)*32+py*4*s;d.ellipse((X-2,Y-3,X+2,Y+3),fill=(206,146,88))
for L in K_.get('spur',[]): spur(L)
bo=np.array(im).astype(float);q=np.clip(1-di/34,0,1)[...,None]*.5;bo=bo*(1-q)+np.array((190,120,80))*q
B[raum]=bo[raum]
# ---------- Glaswand: dick, tuerkis, mit Glanz ----------
gl=(~raum)&(fern<17);t=np.clip(fern/17,0,1);C=np.array([(255,255,255),(170,240,236),(92,206,208),(150,234,230),(64,170,184),(34,96,124)],float);F=np.dstack([np.interp(t,[0,.16,.4,.58,.82,1],C[:,i]) for i in range(3)]);nx=nd.sobel(nd.gaussian_filter(raum.astype(float),6),1);ny=nd.sobel(nd.gaussian_filter(raum.astype(float),6),0);li=np.clip((nx+ny)*9,-1,1)[...,None];F=F*(1+.12*li)+np.clip(li,0,1)*18
B[gl]=B[gl]*.12+F[gl]*.88;sch=nd.gaussian_filter((fern<20).astype(float),9)*(fern>17);B*=(1-.4*sch)[...,None];gz=gl&(np.abs(fern-10)<1.6)&(rausch(46,33)>.52);B[gz]=255
bi=Image.fromarray(B.clip(0,255).astype(np.uint8)).convert('RGBA');D=[]
# ---------- Sperren, Haufen, Sachen ----------
LU={tuple(q) for q in K_.get('luecken',[])};bk=K_.get('balken')
for j in K_.get('reihen',[]):
    i=0
    while i<w:
        if fa(j,i)!='k' or (j,i) in LU: i+=1;continue
        e=i
        while fa(j,e)=='k' and (j,e) not in LU: e+=1
        n=e-i
        if n==1 and j in K_.get('ohne_pfosten',[]): pass
        elif n==1: b=bild('u_pfosten');D.append((j*32+30,b,i*32+16-b.width//2,j*32+31-b.height))
        else:
            q=max(1,round(n/4))
            for k in range(q): X=i*32+k*n*32/q;b=bild('u_'+bk).resize((round(n*32/q)+3,28),Image.LANCZOS);D.append((j*32+29+k*.01,b,int(X)-1,j*32+31-28+(k%2)))
        i=e
for n,X,T,Y,b_,h_,um in K_['dinge']:
    q=bild(n);f=min(b_/q.width,h_/q.height)*1.04;q=q.resize((round(q.width*f),round(q.height*f)),Image.LANCZOS)
    if um: q=q.transpose(1)
    D.append((Y,q,int(X+b_/2-q.width/2),int(T+h_-q.height)))
for i,j,*_ in P_['tore']:
    if j<h/2: b=bild('u_leiter');D.append((j*32,b,i*32+16-b.width//2,j*32+18-b.height+14))
    else: b=bild('u_loch');D.append((j*32-20,b,i*32+16-b.width//2,j*32+34-b.height))
sch=Image.new('L',(W,HH));sd=ImageDraw.Draw(sch)
for Y,b,X,T in D: yy=T+b.height;sd.ellipse((X+b.width*.04,yy-6-b.width*.03,X+b.width*1.05,yy+5+b.width*.03),fill=130) if b.height<140 or 1 else None
for i,j,look,dr in json.load(open(sys.argv[3])) if len(sys.argv)>3 else []: b=Image.open(look).convert('RGBA').crop((48*3*dr,0,48*3*dr+48,56));D.append((j*32+30,b,i*32-8,j*32-26));sd.ellipse((i*32+4,j*32+21,i*32+30,j*32+33),fill=130)
sa=np.array(sch.filter(ImageFilter.GaussianBlur(3))).astype(float)/255*raum;g=np.array(bi).astype(float);g[...,:3]=g[...,:3]*(1-sa[...,None])+np.array([104,58,80])*sa[...,None];bi=Image.fromarray(g.astype(np.uint8))
for Y,b,X,T in sorted(D,key=lambda q:q[0]): setz(bi,b,X,T)
a=np.array(bi)[...,:3].astype(float);rp=np.random.RandomState(8)
for _ in range(W*HH//7000):                                                  # Glitzern
    X,Y=rp.randint(3,W-4),rp.randint(3,HH-4)
    if raum[Y,X]: a[Y,X-2:X+3]=a[Y,X-2:X+3]*.4+153;a[Y-2:Y+3,X]=a[Y-2:Y+3,X]*.4+153
Image.fromarray(a.clip(0,255).astype(np.uint8)).save(sys.argv[2])
