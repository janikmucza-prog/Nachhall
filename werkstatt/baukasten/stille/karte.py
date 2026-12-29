# karte.py NAME ZIEL [FIGUREN] : setzt eine der drei stillen Karten (schonung, stillwasser, mooshang) auf dem echten Raster zusammen. Nur ein Probebild, nichts davon laeuft im Spiel
import sys,json,random,os
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
from scipy import ndimage as nd
U=os.path.dirname(os.path.abspath(__file__))+'/';NAME=sys.argv[1];K_=json.load(open(U+f'karten/{NAME}.json'));WELT=K_['welt']
Z=json.load(open(U+f'karten/{NAME}.plan.json'))['raster'];Z=[''.join(z) for z in Z];h,w=len(Z),len(Z[0]);W,HH=w*32,h*32;r=random.Random(7);y,x=np.mgrid[:HH,:W]
FARBE={'bambus':dict(g1=(108,164,66),g2=(84,146,62),weg=(226,206,160),wald=(.42,.55,.5),licht=(1.03,1.02,.93)),'see':dict(g1=(138,164,112),g2=(116,148,112),weg=(186,164,134),wald=(.5,.62,.68),licht=(.97,1.,1.03)),'moos':dict(g1=(78,132,70),g2=(58,112,72),weg=(150,158,150),wald=(.4,.5,.58),licht=(.96,1.02,1.))}[WELT]
def bild(n):
    if '/' in n: return Image.open(U+'../'+n+'.png').convert('RGBA')
    return Image.open(U+n+'.png').convert('RGBA')
def rausch(g,s):
    q=np.random.RandomState(s).rand(HH//g+3,W//g+3);return nd.zoom(q,g,order=3)[:HH,:W].clip(0,1)
def kachel(n,farbe,kraft=1.):
    t=np.array(bild(n))[...,:3].astype(float);l=t.mean(-1);l=l/l.mean();t=np.array(farbe,float)*(1+(l[...,None]-1)*kraft)*(.9+.1*t/t.mean(-1,keepdims=True).clip(1));return np.tile(t,(HH//t.shape[0]+1,W//t.shape[1]+1,1))[:HH,:W]
nass=lambda j,i:Z[j][i]=='A' and sum(Z[j+a][i+b] in '~B' for a,b in((0,1),(0,-1),(1,0),(-1,0)))>2                      # Laterne steht im Wasser
ZW=[''.join('~' if WELT=='see' and nass(j,i) else c for i,c in enumerate(z)) for j,z in enumerate(Z)]
def feld(zeichen,weich=12,un=.34):
    m=np.pad(np.array([[c in zeichen for c in z] for z in ZW],float),2,mode='edge');m=nd.zoom(m,32,order=0);m=nd.gaussian_filter(m,weich)[64:-64,64:-64];return m+(rausch(16,3)-.5)*un+(rausch(6,4)-.5)*un*.45>.5
def misch(q,farbe):
    global B
    q=np.clip(q,0,1)[...,None];B=B*(1-q)+np.array(farbe)*q
# ---------- Boden ----------
g1,g2=kachel('gruenwirr/gras',FARBE['g1'],.75),kachel('gruenwirr/gras2',FARBE['g2'],.8);mi=np.clip((rausch(110,5)-.45)*5,0,1)[...,None];B=g1*(1-mi)+g2*mi
if WELT=='moos': g3=kachel('moor/gras2',(70,120,58),.9);m3=np.clip((rausch(84,8)-.5)*6,0,1)[...,None];B=B*(1-m3)+g3*m3
B*=(1+(rausch(150,6)-.5)*.3)[...,None]*(1.06-.12*y/HH)[...,None]
fels=feld('#',10,.32);wasser=feld('~B',11,.5) if WELT=='see' else np.zeros((HH,W),bool);weg=feld('=',9,.3)&~wasser
if WELT=='see': weg|=feld('=B',9,.2)&~wasser&feld('=',14,.2)
sw=kachel('stufen/weg' if WELT=='moos' else 'moor/weg',FARBE['weg'],.95 if WELT=='moos' else .55)
if WELT!='moos': sw=sw*.55+np.array(FARBE['weg'])*.45*(.9+.2*rausch(7,14)[...,None])
s=nd.gaussian_filter(weg.astype(float),5);B*=(1-.28*s*(1-weg))[...,None];B[weg]=sw[weg]
if WELT=='moos':                                                             # Moos waechst in den Fugen, einzelne Steine fehlen
    he=sw.mean(-1);q=(he<nd.uniform_filter(he,17)*.93)|(rausch(15,15)>.74);B[weg&q]=(np.array([70,116,56])*(.8+.4*rausch(5,16)[...,None]))[weg&q]
else:                                                                        # ausgetretene Mitte, heller als der Rand
    di=nd.distance_transform_edt(weg);misch(np.clip(di/16-.25,0,1)*weg*.35,np.array(FARBE['weg'])*1.1)
kn=weg&~nd.binary_erosion(weg,iterations=2);B[kn]*=.78
gr=rausch(4,17);ueb=nd.binary_dilation(~weg&~wasser&~fels,iterations=4)&weg&(gr>.6);B[ueb]=np.array(FARBE['g1'])*.95                       # Halme greifen in den Weg
# ---------- See: tiefes ruhiges Wasser, heller Saum, Spiegelungen ----------
if WELT=='see':
    d=nd.distance_transform_edt(wasser);t=np.clip(d/70,0,1);t=np.round((t+(rausch(20,18)-.5)*.14).clip(0,1)*7)/7;F=np.array([[110,164,156],[70,136,144],[46,112,124],[34,92,108],[28,76,94]],float);ws=np.dstack([np.interp(t,np.linspace(0,1,5),F[:,i]) for i in range(3)])
    ws*=(1+(rausch(48,19)-.5)*.16)[...,None];B[wasser]=ws[wasser]
    st=(nd.zoom(np.random.RandomState(20).rand(HH//3+2,W//26+3),(3,26),order=1)[:HH,:W]>.86)&(y%6<2)&wasser&(d>8);B[st]=B[st]*.72+np.array([170,214,214])*.28
    B[wasser&(d<2.6)]=np.array([206,226,206]);B[wasser&(d>=2.6)&(d<5)]=B[wasser&(d>=2.6)&(d<5)]*.55+np.array([150,196,184])*.45
    ob=wasser&~np.roll(wasser,9,0);B[ob]=B[ob]*.62+np.array([52,58,48])*.38       # Uferkante wirft Schatten
    dl=nd.distance_transform_edt(~wasser);misch(np.clip(1-dl/20,0,1)*(~wasser)*(~weg)*.4,(92,104,72))
# ---------- Stege: helle Bretter sind still, dunkle knarren ----------
D=[];L=[];steg=np.array([[c=='B' for c in z] for z in Z]);KN={tuple(map(int,q.split(','))) for q in K_.get('bretter','').split()}
fa=lambda j,i:Z[j][i] if 0<=j<h and 0<=i<w else '#'
sr=np.random.RandomState(5).rand(4000)
for j in range(h):
    for i in range(w):
        if not steg[j,i]: continue
        X,Y=i*32,j*32
        if fa(j+1,i)=='~': B[Y+32:Y+46,X+4:X+36]*=.6
        quer=fa(j,i-1) in 'B=' or fa(j,i+1)=='B' or fa(j,i-1)=='B'
        yy,xx=np.mgrid[:32,:32];l_=(X+xx) if quer else (Y+yy);nr=(l_//8+(0 if quer else 700)+(j*37 if quer else i*37))%4000
        kn_=(i,j) in KN;f=np.array([112,84,72] if kn_ else [190,170,146])*(.84+.3*sr[nr][...,None])*np.where(l_%8<1,.55,np.where(l_%8<2,1.12,1.))[...,None]
        if kn_: q=(rausch(5,23)[Y:Y+32,X:X+32]>.72);f[q]*=.6
        B[Y:Y+32,X:X+32]=f
        for a,b_,ra in((0,-1,'l'),(0,1,'r'),(-1,0,'o'),(1,0,'u')):
            if fa(j+a,i+b_) in '~^':
                sl={'l':np.s_[Y:Y+32,X:X+3],'r':np.s_[Y:Y+32,X+29:X+32],'o':np.s_[Y:Y+3,X:X+32],'u':np.s_[Y+28:Y+32,X:X+32]}[ra];B[sl]=np.array([104,82,74])
                if (i+j)%2==0: cx,cy={'l':(X+1,Y+16),'r':(X+30,Y+16),'o':(X+16,Y+1),'u':(X+16,Y+30)}[ra];B[max(0,cy-9):cy+5,cx-3:cx+4]=np.array([70,54,52]);B[max(0,cy-8):cy+3,cx-2:cx+3]=np.array([176,152,130])
rd=nd.gaussian_filter(fels.astype(float),10);B*=(1-.42*rd*(1-fels))[...,None];wl=B*np.array(FARBE['wald']);B[fels]=wl[fels]
# ---------- duerres Laub: liegt flach, knackt beim Betreten ----------
bi=Image.fromarray(B.clip(0,255).astype(np.uint8)).convert('RGBA');db=ImageDraw.Draw(bi)
for q in K_.get('laub','').split():
    i,j=map(int,q.split(','))
    for _ in range(46):
        X,Y=i*32+16+r.gauss(0,8),j*32+17+r.gauss(0,6.5);w_=r.uniform(0,6.28);a,b_=np.cos(w_)*5,np.sin(w_)*3.4;c=r.choice([(196,140,70),(170,108,52),(222,176,96),(146,92,50),(204,158,84)])
        db.polygon([(X-a,Y-b_),(X+b_*.6,Y-a*.35),(X+a,Y+b_),(X-b_*.6,Y+a*.35)],fill=c+(255,),outline=tuple(int(v*.62) for v in c)+(255,))
        db.line((X-a*.6,Y-b_*.6,X+a*.6,Y+b_*.6),fill=tuple(min(255,int(v*1.18)) for v in c)+(255,))
def ding(n,X,Y,unter=0,f=1,spiegel=0,dunkel=0,ton=None,flach=0):
    b=bild(n)
    if spiegel: b=b.transpose(0)
    if f!=1: b=b.resize((max(1,round(b.width*f)),max(1,round(b.height*f))),Image.LANCZOS)
    if dunkel or ton:
        a=np.array(b).astype(float);a[...,:3]*=np.array(ton or (1,1,1));a[...,:3]=a[...,:3]*(1-dunkel)+np.array([22,40,48])*dunkel;b=Image.fromarray(a.clip(0,255).astype(np.uint8))
    D.append((-1 if flach else Y+unter,b,int(X-b.width/2),int(Y-b.height),n))
GT=dict(bambus=(1.,1.05,.85),see=(1.05,1.,.95),moos=(.72,.9,.8))[WELT]          # kleine Halme aus dem Dschungel, umgefaerbt
halm=lambda X,Y,f=.8:ding(r.choice(['gruenwirr/halme1','gruenwirr/halme2','gruenwirr/halme3']),X,Y,f=f,ton=GT)
# ---------- Rand ----------
fm=np.array([[c=='#' for c in z] for z in Z]);tief=nd.distance_transform_edt(np.pad(fm,3,mode='edge'))[3:-3,3:-3];art=rausch(140,21)
WALD=dict(bambus=[(.42,'b_bambus1'),(.72,'b_bambus2'),(1.2,'b_bambus3')],see=[(.38,'w_weide'),(.68,'w_erle'),(.8,'w_birke'),(1.2,'w_erle')],moos=[(.55,'m_tanne'),(1.2,'m_baum')])[WELT]
KLEIN=dict(bambus=['b_busch','b_busch','b_bambus3'],see=['w_schilf','moor/busch','w_schilf'],moos=['m_fels','moor/sumpffarn','m_wand2'])[WELT]
FREI=K_.get('rand_frei',[])
for j in range(h):
    for i in range(w):
        if not fm[j,i] or any(a<=i<c and b<=j<d_ for a,b,c,d_ in FREI): continue
        for q in range(2 if tief[j,i]<2.2 and WELT=='bambus' else 1):
            v=art[min(HH-1,j*32+16),min(W-1,i*32+16)]+r.uniform(-.13,.13);n=next(n_ for g_,n_ in WALD if v<g_);f=r.uniform(.88,1.04)
            frei=next((q_ for q_ in range(1,5) if fa(j-q_,i)!='#'),9)          # unter begehbaren Feldern bleibt der Rand niedrig
            X,Y=i*32+r.randint(0,32),j*32+30+r.randint(-10,6)
            if frei==1: n=r.choice(KLEIN);f=.62 if n=='b_bambus3' else .9
            elif frei<5: f=min(f,(frei-.35)*32/bild(n).height)
            if frei==2 and f<.45: n=r.choice(KLEIN);f=.62 if n=='b_bambus3' else 1
            if fa(j,i-1)=='=': X=i*32+24
            if fa(j,i+1)=='=': X=i*32+8
            ding(n,X,Y,f=f,dunkel=min(.28,.06*max(0,tief[j,i]-1)),spiegel=r.random()<.5)
        if fa(j+1,i) not in '#~=B':
            if r.random()<.6: ding(r.choice(KLEIN),i*32+r.randint(4,28),j*32+36,unter=3,f=.5 if WELT=='bambus' else .7)
            halm(i*32+r.randint(2,30),j*32+38)
for n,i,j,*q_ in K_.get('gross',[]): ding(n,i*32,j*32,**(q_[0] if q_ else {}))
# ---------- Kleinteile aus dem Raster ----------
LEER={tuple(map(int,q.split(','))) for q in K_.get('leer','').split()};BANK={'bambus':'b_bank','see':'moor/bank','moos':'moor/bank'}[WELT];LOCK=dict(bambus='b_schale',see='m_stein',moos='m_stein')[WELT]
for j in range(h):
    for i,c in enumerate(Z[j]):
        X,Y=i*32+16,j*32+30;q=r.random()
        if (i,j) in LEER: continue
        if c==',': [halm(X+a,Y+b,r.choice([.6,.75])) for a,b in((-9,-12),(8,-5))]
        elif c=='u': ding(dict(bambus='b_busch',see='w_schilf',moos='moor/sumpffarn')[WELT],X,Y,f=.8 if WELT=='bambus' else .9)
        elif c=='^':
            if WELT=='moos': ding(r.choice(['m_wand','m_wand2','m_fels','m_wand']) if fa(j,i-1)=='^' and fa(j,i+1)=='^' else r.choice(['m_fels','m_wand2']),X+r.randint(-4,4),Y+r.randint(-3,4),f=r.uniform(.8,.98) if fa(j-1,i)=='^' else r.uniform(.66,.78),spiegel=r.random()<.5) if (i+j)%2==0 or fa(j,i-1)!='^' or fa(j,i+1)!='^' else None
            else: ding('w_schilf',X,Y+2,spiegel=r.random()<.5)
        elif c=='A':
            n=dict(bambus='w_laterne',see='w_laterne',moos='m_pilzlampe')[WELT];ding(n,X,Y);L.append((X,Y-(50 if n=='w_laterne' else 38),62))
        elif c=='S': ding('moor/schild',X,Y)
        elif c=='n': ding(BANK,X,Y)
        elif c=='L': ding('m_stufe',X,Y-4,f=.85)
        elif c=='q': ding(LOCK,X,Y,f=.95);L.append((X,Y-14,24)) if WELT!='bambus' else None
        elif c=='*':
            for a,b in((-8,3),(7,8),(2,-3)): ding(r.choice(dict(bambus=['gruenwirr/blume1','gruenwirr/blume2','gruenwirr/blume3'],see=['moor/wollgras','moor/halme1'],moos=['moor/pilze','moor/halme2'])[WELT]),X+a,Y-b,f=.8)
        elif c=='.' and q<.16: halm(X+r.randint(-9,9),Y-r.randint(0,10),.6)
        elif c=='.' and q<.20: ding(r.choice(dict(bambus=['gruenwirr/blume2','gruenwirr/steine'],see=['moor/wollgras','gruenwirr/steine'],moos=['moor/pilze','gruenwirr/steine'])[WELT]),X,Y,f=.75)
        elif c=='~' and WELT=='see' and q<K_.get('rosen',.1):
            if all(fa(j+a,i+b) in '~' for a in(-1,0,1) for b in(-1,0,1)): ding('w_seerosen',X+r.randint(-8,8),Y+r.randint(-6,6),f=r.choice([.7,.85,1]),spiegel=r.random()<.5,flach=1)
        if c=='~' and WELT=='see' and any(fa(j+a,i+b) in '.,*u' for a,b in((1,0),(-1,0),(0,1),(0,-1))) and r.random()<.22: ding('w_schilf',X+r.randint(-6,6),Y,f=r.uniform(.6,.9),spiegel=r.random()<.5)
SP=K_['spuren']
for g in [*SP['haus'].values(),SP['frei']]:
    for n,i,j,*f in g: ding(n,i*32,j*32,unter=3,f=f[0] if f else 1)
# ---------- Schatten, Figuren, Reihenfolge ----------
sch=Image.new('L',(W,HH));sd=ImageDraw.Draw(sch)
for i,j,look,dr in json.load(open(sys.argv[3])) if len(sys.argv)>3 else []:
    b=Image.open(look).convert('RGBA').crop((48*3*dr,0,48*3*dr+48,56));D.append((j*32+30,b,i*32-8,j*32-26,'figur'));sd.ellipse((i*32+4,j*32+21,i*32+30,j*32+33),fill=120)
for Y,b,X,T,n in D:
    if n=='figur' or 'halme' in n or 'blume' in n or n=='w_seerosen': continue
    yy=T+b.height;sd.ellipse((X+b.width*.12,yy-7-b.width*.03,X+b.width*1.02,yy+5+b.width*.03),fill=95)
if WELT=='see': wa=np.array(sch).astype(float);wa[wasser]*=.5;sch=Image.fromarray(wa.astype(np.uint8))
sa=np.array(sch.filter(ImageFilter.GaussianBlur(2))).astype(float)/255;g=np.array(bi).astype(float);g[...,:3]=g[...,:3]*(1-sa[...,None])+np.array([24,38,50])*sa[...,None];bi=Image.fromarray(g.astype(np.uint8))
for Y,b,X,T,n in sorted(D,key=lambda q:q[0]):
    c=(max(0,-X),max(0,-T));X,T=max(0,X),max(0,T)
    if c[0]<b.width and c[1]<b.height and X<W and T<HH: bi.alpha_composite(b,(X,T),c)
# ---------- Licht ----------
a=np.array(bi)[...,:3].astype(float)*np.array(FARBE['licht'])
kr=rausch(74,41)*.6+rausch(26,42)*.4;offen=1-nd.gaussian_filter(fels.astype(float),30)
if WELT=='bambus':                                                           # Sonne faellt in Streifen durch die Halme
    st=sum(q*np.exp(-(((x-y*.6)-p)/b_)**2) for p,b_,q in((-380,40,.8),(-120,70,1),(60,26,.7),(300,60,.9),(520,30,.7),(760,70,1),(980,34,.6)));a+=(st*(.35+.65*rausch(60,43))*(.4+.6*offen))[...,None]*np.array([38,34,8]);a*=(1-.12*np.clip((kr-.55)*5,0,1))[...,None]
if WELT=='moos':                                                             # Lichtflecke auf dem Moos, sonst schattig
    a*=(.86+.3*np.clip((kr-.45)*4,0,1)*offen)[...,None];a+=np.clip((kr-.55)*5,0,1)[...,None]*offen[...,None]*np.array([20,22,2])
if WELT=='see':
    ne=nd.zoom(np.random.RandomState(77).rand(HH//40+3,W//190+3),(40,190),order=3)[:HH,:W];ne=np.clip((ne-.55)*3,0,1)*nd.gaussian_filter(wasser.astype(float),24)*.42;a=a*(1-ne[...,None])+np.array([222,234,234])*ne[...,None]
du=np.clip((rausch(130,44)-.56)*3,0,1)*np.clip(np.maximum(np.abs(x-W/2)/(W/2),np.abs(y-HH/2)/(HH/2))*2.6-1.7,0,1);du=nd.gaussian_filter(du,10)[...,None]*dict(bambus=.35,see=.5,moos=.4)[WELT];a=a*(1-du)+np.array(dict(bambus=(226,238,196),see=(214,228,230),moos=(150,190,184))[WELT])*du
GL=dict(bambus=(34,24,6),see=(40,32,14),moos=(2,46,44))[WELT]
for X,Y,q in L: a+=np.exp(-((x-X)**2+((y-Y)*1.2)**2)/(q*.6)**2)[...,None]*np.array(GL)
Image.fromarray(a.clip(0,255).astype(np.uint8)).save(sys.argv[2])
