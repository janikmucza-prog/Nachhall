# karte.py ZIEL [FIGUREN] : setzt das Leisenarchiv auf dem echten Raster zusammen. Nur ein Probebild, nichts davon laeuft im Spiel
import sys,json,random,os
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
from scipy import ndimage as nd
U=os.path.dirname(os.path.abspath(__file__))+'/';K_=json.load(open(U+'archiv.json'));Z=[''.join(z) for z in json.load(open(U+'archiv.plan.json'))['raster']];h,w=len(Z),len(Z[0]);W,HH=w*32,h*32;r=random.Random(11);y,x=np.mgrid[:HH,:W]
bild=lambda n:Image.open(U+n+'.png').convert('RGBA')
def rausch(g,s): return nd.zoom(np.random.RandomState(s).rand(HH//g+3,W//g+3),g,order=3)[:HH,:W].clip(0,1)
def feld(zeichen,weich=8):
    m=np.pad(np.array([[c in zeichen for c in z] for z in Z],float),2,mode='edge');return nd.gaussian_filter(nd.zoom(m,32,order=0),weich)[64:-64,64:-64]>.5
fa=lambda j,i:Z[j][i] if 0<=j<h and 0<=i<w else '#'
# ---------- Boden: breite alte Dielen, abgetreten, mit Astloechern ----------
rz=np.random.RandomState(3).rand(9000);zl=y//16;vs=(rz[zl%900]*190).astype(int);bn=(zl*37+(x+vs)//150)%9000;B=np.array([112,84,92.])*(.8+.36*rz[bn])[...,None]*(.92+.16*nd.zoom(np.random.RandomState(4).rand(HH//2+3,W//24+3),(2,24),order=1)[:HH,:W])[...,None]
B[(y%16==0)]*=.5;B[(y%16==1)]*=1.14;B[((x+vs)%150<2)&(y%16>0)]*=.55;na=(((x+vs)%150-7)**2+(y%16-8)**2<3);B[na]*=.68;B*=(1+(rausch(120,5)-.5)*.3)[...,None]
q=np.clip((rausch(60,6)-.6)*4,0,1)[...,None]*.4;B=B*(1-q)+np.array([146,116,112])*q
# ---------- Teppich ----------
t=feld('=',9);d=nd.distance_transform_edt(t);T=np.array([146,56,78.])*(.9+.2*rausch(4,7))[...,None]*(1+(rausch(90,8)-.5)*.24)[...,None];ra=((x+y)%22<2)|((x-y)%22<2);T[ra&(d>8)]*=1.13;T[((x+y)%22<4)&((x-y)%22<4)&(d>9)]=np.array([214,160,96])
T[(d>3)&(d<=5)]=np.array([222,170,92]);T[(d<=3)]=np.array([98,34,58]);T[(d>5)&(d<=6)]*=.7;ab=np.clip((rausch(30,9)-.66)*6,0,1)[...,None]*(d>6)[...,None]*.5;T=T*(1-ab)+np.array([176,110,104])*ab;s=nd.gaussian_filter(t.astype(float),4);B*=(1-.4*s*(1-t))[...,None];B[t]=T[t]
wand=feld('#',7);B*=(1-.5*nd.gaussian_filter(wand.astype(float),11))[...,None];B[wand]*=.45
bi=Image.fromarray(B.clip(0,255).astype(np.uint8)).convert('RGBA');db=ImageDraw.Draw(bi)
def zettel(X,Y):                                                              # flache Blaetter ohne Schrift, nur mit grauen Strichen
    w_=r.uniform(-.7,.7);c,s=np.cos(w_),np.sin(w_);P=[(X+a*c-b*s,Y+(a*s+b*c)*.72) for a,b in((-7,-5),(7,-5),(7,5),(-7,5))];db.polygon([(a+2,b+2) for a,b in P],fill=(44,28,44,255));db.polygon(P,fill=r.choice([(240,228,200,255),(226,210,186,255),(248,240,220,255)]),outline=(120,96,96,255))
    for k in(-2,0,2): db.line((X-4*c-k*s,Y+(-4*s+k*c)*.72,X+3*c-k*s,Y+(3*s+k*c)*.72),fill=(166,146,146,255))
D=[];L=[]
def ding(n,X,Y,unter=0,f=1,spiegel=0,dunkel=0):
    b=bild(n)
    if spiegel: b=b.transpose(0)
    if f!=1: b=b.resize((round(b.width*f),round(b.height*f)),Image.LANCZOS)
    if dunkel: a=np.array(b).astype(float);a[...,:3]=a[...,:3]*(1-dunkel)+np.array([30,18,44])*dunkel;b=Image.fromarray(a.astype(np.uint8))
    D.append((Y+unter,b,int(X-b.width/2),int(Y-b.height),n))
    if n=='a_regal2' and dunkel<.2: L.append((X,Y-b.height*.5,70,(16,40,44)))
    if n=='a_laterne': L.append((X,Y-46,190,(96,66,26)))
    if n in('a_pult','a_tisch'): L.append((X,Y-40,110,(70,48,20)))
    if n=='a_glaeser': L.append((X,Y-2,56,(10,18,24)))
    if n=='a_lang': L.append((X+26,Y-24,54,(44,30,12)))
# ---------- Rand: Regale in Reihen, hinten dunkler, unten niedrig ----------
fm=np.array([[c=='#' for c in z] for z in Z]);tief=nd.distance_transform_edt(np.pad(fm,3,mode='edge'))[3:-3,3:-3];ART=['a_regal1','a_regal4','a_regal2','a_regal1','a_regal3','a_regal4']
for j in range(h):
    for i in range(w):
        if not fm[j,i]: continue
        frei=next((q for q in range(1,6) if fa(j-q,i)!='#'),9);X,Y=i*32+16,j*32+31
        if frei<=1:
            if r.random()<.55: ding('a_zettel',X,Y+4,f=.62,dunkel=.15);continue
            ding(r.choice(['a_stapel','a_stapel','a_glaeser']),X+r.randint(-4,4),Y,f=r.uniform(.6,.75),dunkel=.12);continue
        if (i+j)%2 and tief[j,i]>1.2 and frei>5: continue
        n=ART[r.randrange(6)];f=min(1,(frei-.45)*32/bild(n).height)
        if frei==2: n=r.choice(['a_zettel','a_zettel','a_stapel']);f=.82
        elif frei==3: f=.74
        ding(n,X+r.randint(-3,3),Y+(r.randint(-3,2)),f=f*r.uniform(.96,1.02),dunkel=min(.45,.13*max(0,tief[j,i]-1)),spiegel=r.random()<.4)
# ---------- Kleinteile aus dem Raster ----------
for j in range(h):
    i=0
    while i<w:
        c=Z[j][i];X,Y=i*32+16,j*32+30
        if c=='M':
            n_=1
            while fa(j,i+n_)=='M': n_+=1
            if n_>=3: b=bild('a_lang');ding('a_lang' if (i+j)%4<2 else 'a_lang2',(i+n_/2)*32,Y+1,f=n_*32/b.width)
            else: ding('a_stapel',X,Y,f=1.05)
            i+=n_;continue
        if c==',':
            for a,b in((-8,-9),(7,0)): ding('a_papier',X+a+r.randint(-2,2),Y+b,f=r.uniform(.62,.82),spiegel=r.random()<.5)
        elif c=='A': ding('a_laterne',X,Y)
        elif c=='S': ding('a_schild',X,Y)
        elif c=='n': ding('a_bank',X,Y,f=.8)
        elif c=='*': ding(r.choice(['a_glaeser','a_stapel']),X,Y,f=.75);zettel(X-12,Y-2)
        elif c=='.' and r.random()<.26: zettel(X+r.randint(-9,9),Y-r.randint(4,20))
        i+=1
for n,i,j,*f in K_['gross']+K_['spuren']: ding(n,i*32,j*32,unter=2,f=f[0] if f else 1)
sch=Image.new('L',(W,HH));sd=ImageDraw.Draw(sch)
for i,j,look,dr in json.load(open(sys.argv[2])) if len(sys.argv)>2 else []: D.append((j*32+30,Image.open(look).convert('RGBA').crop((48*3*dr,0,48*3*dr+48,56)),i*32-8,j*32-26,'figur'));sd.ellipse((i*32+4,j*32+21,i*32+30,j*32+33),fill=130)
for Y,b,X,T_,n in D:
    if n!='figur': yy=T_+b.height;sd.ellipse((X+b.width*.04,yy-8,X+b.width*1.05,yy+7),fill=120)
sa=np.array(sch.filter(ImageFilter.GaussianBlur(3))).astype(float)/255;g=np.array(bi).astype(float);g[...,:3]=g[...,:3]*(1-sa[...,None])+np.array([24,14,36])*sa[...,None];bi=Image.fromarray(g.astype(np.uint8))
for Y,b,X,T_,n in sorted(D,key=lambda q:q[0]):
    c=(max(0,-X),max(0,-T_));X,T_=max(0,X),max(0,T_)
    if c[0]<b.width and c[1]<b.height and X<W and T_<HH: bi.alpha_composite(b,(X,T_),c)
# ---------- Licht: ruhiges Halbdunkel, warme Lampen, bunte Glaeser, Staub in der Luft ----------
a=np.array(bi)[...,:3].astype(float);hell=np.zeros((HH,W,3))
for X,Y,q,f in L: hell+=np.exp(-((x-X)**2+((y-Y)*1.1)**2)/(q*.62)**2)[...,None]*np.array(f)
rand=np.maximum(np.abs(x-W/2)/(W/2),np.abs(y-HH/2)/(HH/2));a*=np.array([.80,.76,.90])*(1.04-.3*np.clip(rand*1.8-.8,0,1))[...,None]*(1+hell/150);a+=hell*.34
st=sum(q*np.exp(-(((x-y*.5)-p)/b_)**2) for p,b_,q in((120,46,.8),(330,70,1),(560,40,.7)));a+=(st*np.clip(1-y/HH,0,1)*(.5+.6*rausch(50,12)))[...,None]*np.array([26,22,24])
rp=np.random.RandomState(8)
for _ in range(150): X,Y=rp.randint(2,W-3),rp.randint(2,HH-3);a[Y,X:X+2]=a[Y,X:X+2]*.5+np.array([250,232,190])*.5
Image.fromarray(a.clip(0,255).astype(np.uint8)).save(sys.argv[1])
