# zusammensetzen.py PLAN ZIEL : setzt die Stadt Mittendrin auf dem echten Raster zusammen (PLAN = stadt.json vom Hauptchat). Nur ein Probebild, nichts davon laeuft im Spiel
import sys,json,random,os
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
from scipy import ndimage as nd
H=os.path.dirname(os.path.abspath(__file__))+'/';U=H+'../../baukasten/unterblau/';V=H+'../../unterblau/'
P=json.load(open(sys.argv[1]));Z=P['raster'];h,w=len(Z),max(map(len,Z));W,HH=w*32,h*32;r=random.Random(11)
def bild(n):
    for d in(H,U,V):
        if os.path.exists(d+n+'.png'): return Image.open(d+n+'.png').convert('RGBA')
def rausch(g,s):
    q=np.random.RandomState(s).rand(HH//g+3,W//g+3);return nd.zoom(q,g,order=3)[:HH,:W].clip(0,1)
def kachel(n):
    t=np.array(bild(n))[...,:3].astype(float);return np.tile(t,(HH//t.shape[0]+1,W//t.shape[1]+1,1))[:HH,:W]
def feld(zeichen):  # weiche, unregelmaessige Kante statt Feldtreppe
    m=np.array([[c in zeichen for c in z.ljust(w,'#')] for z in Z],float);m=nd.zoom(m,32,order=0);m=nd.gaussian_filter(m,13);return m+(rausch(16,3)-.5)*.34+(rausch(6,4)-.5)*.16>.5
y,x=np.mgrid[:HH,:W];cx,cy=26.5*32,18.4*32;ab=np.hypot((x-cx)/1.18,y-cy)
# ---------- Boden ----------
sand=kachel('sand');sand=sand.mean((0,1))+(sand-sand.mean((0,1)))*.8;pf=kachel('seepflaster')
innen=np.clip(1-(ab-250)/330,0,1)[...,None]                                  # 1 am Markt, 0 weit draussen
kalt=np.array([128,146,196.])/sand.mean((0,1));warm=np.array([206,184,150.])/sand.mean((0,1));B=sand*(kalt*(1-innen)+warm*innen)
kp=np.array([118,132,180.])/pf.mean((0,1));wp=np.array([204,168,120.])/pf.mean((0,1));PF=pf*(kp*(1-innen)+wp*innen)
weg=feld('=');weg&=~(nd.gaussian_filter((rausch(34,9)>.72).astype(float),5)>.5)|(ab<330)   # Sand ist ueber das Pflaster geweht
kante=nd.gaussian_filter(weg.astype(float),3);B*=(1-.22*(kante*(1-weg)))[...,None];B[weg]=PF[weg];innenk=weg&~nd.binary_erosion(weg,iterations=2);B[innenk]*=.84
# runder Markt: kleine Steine in Ringen, zum Rand hin einzeln verstreut
px,py=(x-cx)/1.16,y-cy;rad=np.hypot(px,py);win=np.arctan2(py,px);R=15;ring=(rad//R).astype(int);za=np.maximum(6,np.round(2*np.pi*(ring+.5)*R/21)).astype(int);u=(win/(2*np.pi)+.5)*za+(ring%2)*.5;st=np.floor(u).astype(int)%za
zz=np.random.RandomState(8).rand(64,512);ho=zz[ring%64,st%512];fu=(u%1);fr_=(rad%R)/R;eck=np.maximum(np.abs(fu-.5)*21,np.abs(fr_-.5)*R);fuge=eck>np.where(np.abs(fu-.5)*21>np.abs(fr_-.5)*R,9.2,6.2)
grenze=262+(rausch(40,12)-.5)*50;drauf=(rad<grenze)&((rad<grenze-34)|(ho>.35)|(ring==15));hellring=(ring==15);farbe=np.where(hellring[...,None],np.array([196,206,226.]),np.array([222,176,112.])*(0.86+.24*ho[...,None])*np.array([1,.985,.96]))
fuge|=~drauf;oben=~fuge&np.roll(fuge,2,0);unten=~fuge&np.roll(fuge,-2,0);farbe=farbe*(1+.07*oben-.09*unten+(rausch(9,14)-.5)*.1)[...,None]
B=np.where((drauf&fuge)[...,None],np.array([150,112,84.]),B);B=np.where((drauf&~fuge)[...,None],farbe,B)
fels=feld('#')
# Riff am Rand: Felswand, nach aussen tief blau
rand=kachel('riffwand');rand=rand*.35+np.array([44,58,120])*.65;s=nd.gaussian_filter(fels.astype(float),7);B*=(1-.45*s*(1-fels))[...,None];B[fels]=rand[fels]
bild_=Image.fromarray(B.clip(0,255).astype(np.uint8)).convert('RGBA')
D=[]
def ding(n,X,Y,fx=None,blau=0,unter=0,f=1):
    b=bild(n)
    if f!=1: b=b.resize((round(b.width*f),round(b.height*f)),Image.LANCZOS)
    if blau: a=np.array(b).astype(float);a[...,:3]=a[...,:3]*(1-blau)+np.array([70,92,170])*blau;b=Image.fromarray(a.astype(np.uint8))
    D.append((Y+unter,b,int(X-(b.width//2 if fx is None else fx)),int(Y-b.height),n))
# ---------- Haeuser auf ihre Felder ----------
N=['muschel_rosa','glocke','amphore_ton','helm_kupfer','boje','buddel_gruen','seeigel','schnecke_blau','schnecke_tuerkis','kajuete_tuerkis','rasthaus','helm_patina','glockenhalle','grosse_glocke','boot','muschel_senf','schnecke_gross','buddel_blau','amphore_tuerkis','kajuete_rot','kramladen','truhe']
sch=Image.new('L',(W,HH));sd=ImageDraw.Draw(sch);L=[]
for n,(a,b,c,d,t,*_) in zip(N,P['haeuser']):
    X,Y=(a+c+1)*16,(d+1)*32+3;im=bild(n);m=im.split()[3];f=1
    if n=='grosse_glocke': f=.94
    ding(n,X,Y,f=f);wd=im.width*f
    s=Image.new('L',(W,HH));kl=m.resize((round(wd),round(im.height*.3))).point(lambda v:90 if v>127 else 0).transform((round(wd+im.height*.24),round(im.height*.3)),Image.AFFINE,(1,.8,-im.height*.24,0,1,0));s.paste(kl,(int(X-wd/2),Y-kl.height+4));sch=Image.fromarray(np.maximum(np.array(sch),np.array(s)))
    sd=ImageDraw.Draw(sch);sd.ellipse((X-wd*.5,Y-12,X+wd*.52,Y+9),fill=105);L.append((X,Y-26,wd*.7))
    # Bewuchs an den Ecken: das Haus steht im Riff, nicht auf einer Platte
    for s_ in(-1,1):
        for i in range(2):
            k=r.choice(['kor_kissen_lila_k','kor_finger_blau_k','kor_becher_tuerkis_k','kor_anemone_rosa_k','kor_hirn_tuerkis_k','kor_orgel_lila_k','seegras_gruen','kor_geweih_rosa_k']);X2=X+s_*(wd/2-4+i*12);fy,fx_=int(Y//32),int(X2//32)
            if 0<=fx_<w and Z[min(h-1,fy)][fx_:fx_+1] not in '=' and abs(X2-(t*32+16))>30: ding(k,X2,Y+4-i*7,unter=2)
# Kette der Grossen Glocke nach oben
for i in range(5): ding('kette',27*32-16-4,13*32-88-i*138,unter=400)
# ---------- Rand aus Korallen: drei ruhige Farbfamilien, nach aussen blauer ----------
tief=nd.distance_transform_edt(np.array([[c=='#' for c in z.ljust(w,'#')] for z in Z]))
fam=[['kor_faecher_lila','kor_orgel_lila','kor_kissen_lila','kor_geweih_lila'],['kor_becher_tuerkis','kor_hirn_tuerkis','kor_tisch_tuerkis','kor_becher_blau','kor_finger_blau'],['kor_tisch_rosa','kor_hirn_rosa','kor_geweih_rosa','kor_faecher_rosa']]
fr=rausch(230,21)
for j in range(h):
    for i in range(w):
        if Z[j].ljust(w,'#')[i]!='#': continue
        for k in range(2 if tief[j,i]<3 else 1):
            X,Y=i*32+r.randint(-6,38),j*32+30+r.randint(-10,8);g='k' if tief[j,i]<1.5 and r.random()<.5 else 'm' if tief[j,i]<2.5 else 'g'
            v=fr[min(HH-1,j*32+16),min(W-1,i*32+16)];F=fam[0 if v<.4 else 1 if v<.62 else 2];n=r.choice(F)
            if r.random()<.07: n='kor_geweih_orange'
            ding(n+'_'+g,X,Y,blau=min(.72,.1+.13*tief[j,i]))
for n,*q in P['gewaechs']:
    if n=='tang': g,a,i,j=q;ding(r.choice(['tang2_m','tang3_g']),i*32+16,j*32+30,blau=.12)
# ---------- Kleinteile ----------
LA=[]
for j in range(h):
    for i,c in enumerate(Z[j]):
        if c==',':
            for a,b_ in((0,14),(16,20),(6,30)): ding('seegras_'+('blau' if tief[max(0,j-1):j+2,max(0,i-1):i+2].any() else 'gruen'),i*32+a+8,j*32+b_)
        if c=='k' and all(abs(i-a)+abs(j-b_)>3 for a,b_ in LA) and np.hypot((i*32+16-cx)/1.16,j*32+28-cy)>215 and (i,j) not in((29,24),(30,24)): LA.append((i,j));ding('laterne',i*32+16,j*32+28);L.append((i*32+16,j*32-10,70))
        if c==':' and r.random()<.05: ding(r.choice(['kor_kissen_gelb_k','kor_hirn_gruen_k','seegras_gruen','kor_tisch_rosa_k','kor_becher_blau_k']),i*32+16,j*32+26)
ding('stand_a',20*32+4,23*32-2);ding('stand_b',31*32,22*32-2);ding('stand_c',30*32,25*32);ding('brunnen',23*32-4,23*32-6);ding('bank',45*32,11*32-6)
for a,b,c,d in((22,1.6,26,1.2),(22,4.0,26,4.0),(30,11.2,34,11),(24,25.2,28,25.4),(38,18,42,18.2),(38,21,42,21)):
    k=bild('lichterkette').resize((int((c-a)*32),40),Image.LANCZOS);D.append((int((b+3)*32)+30,k,int(a*32+16),int(b*32),'kette'))
ding('fische',7*32,14*32,unter=300);ding('fische',40*32,20*32,unter=300);ding('fische',25*32,33*32,unter=300)
# ---------- Spuren der Bewohner (spuren.json), Gaerten, und Tang im Vordergrund, der etwas ueberdeckt ----------
SP=json.load(open(H+'spuren.json'))
for L_ in [*SP['haus'].values(),SP['frei']]:
    for n,i,j in L_: ding(n,i*32,j*32,unter=3)
for n,i,j,f in(('tang2_g',15.4,38.2,1.25),('tang1_g',17,38.4,1.1),('tang3_g',33.5,38.3,1.4),('tang2_g',35,38.4,1.2),('tang1_g',3.4,38.2,1.2),('tang3_g',48.6,38.4,1.5),('tang2_g',50.4,24,1.3),('tang1_g',1.0,25,1.15)): ding(n,i*32,j*32,blau=.5,unter=600,f=f)
F=json.load(open(sys.argv[3])) if len(sys.argv)>3 else None
if F:
    for n,i,j,look,dr in F: b=Image.open(look).convert('RGBA').crop((48*3*dr,0,48*3*dr+48,56));sd.ellipse((i*32+5,j*32+21,i*32+29,j*32+32),fill=110);D.append((j*32+30,b,i*32-8,j*32-26,'figur'))
for Y,b,X,T,n in D:
    if n in('lichterkette','kette','fische','figur') or n in N or n.startswith('seegras'): continue
    sd.ellipse((X+b.width*.12,Y-7,X+b.width*1.0,Y+5),fill=80)
sa=np.array(sch.filter(ImageFilter.GaussianBlur(2.5))).astype(float)/255;g=np.array(bild_).astype(float);g[...,:3]=g[...,:3]*(1-sa[...,None]*.95)+np.array([30,34,92])*sa[...,None]*.95;bild_=Image.fromarray(g.astype(np.uint8))
for Y,b,X,T,n in sorted(D,key=lambda q:q[0]):
    c=(max(0,-X),max(0,-T));X,T=max(0,X),max(0,T)
    if c[0]<b.width and c[1]<b.height and X<W and T<HH: bild_.alpha_composite(b,(X,T),c)
# ---------- Wasser: Blauschleier nach aussen, Lichtnetz, Lichtbahnen, Lampenschein ----------
a=np.array(bild_)[...,:3].astype(float);fern=np.clip((ab-300)/620,0,1)[...,None]**1.1;a=a*(1-fern*.5)+np.array([40,66,150])*fern*.5;a*=np.array([.95,.99,1.05])
n1=rausch(46,5);n2=rausch(38,6);netz=np.clip(1-np.abs(n1-n2)*13,0,1)**3;a+=nd.gaussian_filter(netz,1.6)[...,None]*np.array([12,18,21])*(1-fern*.6)
bahn=np.zeros((HH,W));
for p,b,s in((180,70,.8),(470,46,.6),(760,110,1),(1130,60,.7),(1420,90,.9)): bahn+=s*np.exp(-(((x+y*.42)-p-200)/b)**2)
a+=(bahn*np.clip(1.05-y/HH,0,1))[...,None]*np.array([30,44,52])
warm=np.zeros((HH,W))
for X,Y,R in L: warm+=np.exp(-((x-X)**2+((y-Y)*1.25)**2)/(R*.62)**2)
a+=np.clip(warm,0,1.3)[...,None]*np.array([40,24,2]);v=np.random.RandomState(3)
o=Image.fromarray(a.clip(0,255).astype(np.uint8));d=ImageDraw.Draw(o,'RGBA')
for _ in range(90):
    X,Y,R=v.randint(0,W),v.randint(0,HH),v.choice([2,2,3,4]);d.ellipse((X-R,Y-R,X+R,Y+R),outline=(210,240,255,130));d.point((X-1,Y-1),fill=(255,255,255,200))
o.save(sys.argv[2])
