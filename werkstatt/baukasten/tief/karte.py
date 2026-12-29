# karte.py NAME ZIEL [FIGUREN] : setzt eine Karte vom Tieflicht auf dem echten Raster zusammen. Nur ein Probebild, nichts davon laeuft im Spiel
import sys,json,random,os
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
from scipy import ndimage as nd
U=os.path.dirname(os.path.abspath(__file__))+'/';NAME=sys.argv[1];K_=json.load(open(U+f'karten/{NAME}.json'));SAAT=K_.get('saat',7)
Z=[''.join(z) for z in json.load(open(U+f'karten/{NAME}.plan.json'))['raster']];h,w=len(Z),len(Z[0]);W,HH=w*32,h*32;r=random.Random(SAAT);y,x=np.mgrid[:HH,:W]
F_=dict(g1=(50,54,104),g2=(44,68,108),moos=(40,98,104),weg=(158,142,184),wald=(.5,.5,.66),netz=(70,214,206),luft=(.86,.86,.98));F_.update(K_.get('farben',{}))
bild=lambda n:Image.open((U+'../' if '/' in n else U)+n+'.png').convert('RGBA')
def rausch(g,s): return nd.zoom(np.random.RandomState(s+SAAT*100).rand(HH//g+3,W//g+3),g,order=3)[:HH,:W].clip(0,1)
def kachel(n,farbe,kraft=1.):
    t=np.array(bild(n))[...,:3].astype(float);l=t.mean(-1);l=l/l.mean();t=np.array(farbe,float)*(1+(l[...,None]-1)*kraft);return np.tile(t,(HH//t.shape[0]+1,W//t.shape[1]+1,1))[:HH,:W]
fa=lambda j,i:Z[j][i] if 0<=j<h and 0<=i<w else '#'
ZW=[''.join('~' if c=='k' and sum(fa(j+a,i+b)=='~' for a,b in((0,1),(1,0),(-1,0),(0,-1)))>1 else c for i,c in enumerate(z)) for j,z in enumerate(Z)]              # der Kahn liegt im Wasser
def feld(zeichen,weich=12,un=.34):
    m=np.pad(np.array([[c in zeichen for c in z] for z in ZW],float),2,mode='edge');m=nd.gaussian_filter(nd.zoom(m,32,order=0),weich)[64:-64,64:-64];return m+(rausch(16,3)-.5)*un+(rausch(6,4)-.5)*un*.45>.5
def misch(q,farbe):
    global B
    q=np.clip(q,0,1)[...,None];B=B*(1-q)+np.array(farbe)*q
# ---------- Boden: dunkle Erde, Moos in Flecken, helles Sporenmehl ----------
g1,g2,g3=kachel('gruenwirr/gras2',F_['g1'],.55),kachel('moor/gras2',F_['g2'],.6),kachel('moor/gras2',F_['moos'],.8);B=g1.copy()
for g,gr,s,un in((g2,110,5,.45),(g3,66,8,.6)): q=np.clip((rausch(gr,s)-un)*6,0,1)[...,None];B=B*(1-q)+g*q
B*=(1+(rausch(150,6)-.5)*.34)[...,None];misch(np.clip((rausch(40,9)-.7)*4,0,1)*(.4+.6*rausch(3,10))*.4,(126,116,170))
WAND=K_.get('waende');fels=feld('#',6,.12) if WAND else feld('#',10,.32);wasser=feld('~B',11,.5) if any('~' in z for z in Z) else np.zeros((HH,W),bool);weg=feld('=',9,.3)&~wasser
# ---------- Leuchtnetz: feine Wurzelfaeden, die Klang in Licht verwandeln ----------
def faden(g,s,b): q=np.abs(rausch(g,s)-.5);gy,gx=np.gradient(rausch(g,s));return q<b*np.hypot(gy,gx)
na=np.clip((rausch(96,31)-.38)*4,0,1);fd=(faden(46,32,.75)|faden(30,33,.55))&(na>.25)&~wasser&~weg
hof=nd.gaussian_filter(fd.astype(float),5);netz=(fd*na*.62+np.clip(hof*1.5,0,.3)*na)*(~fels)
sw=kachel('moor/weg',F_['weg'],.6);sw=sw*.6+np.array(F_['weg'])*.4*(.9+.2*rausch(7,14)[...,None]);s=nd.gaussian_filter(weg.astype(float),6);B*=(1-.34*s*(1-weg))[...,None]
netz=netz*K_.get('netz',1);misch(netz*.8,F_['netz']);B[weg]=sw[weg];di=nd.distance_transform_edt(weg);misch(np.clip(di/15-.3,0,1)*weg*.35,np.array(F_['weg'])*1.12)
kn=weg&~nd.binary_erosion(weg,iterations=2);B[kn]*=.74;ueb=nd.binary_dilation(~weg&~wasser&~fels,iterations=5)&weg&(rausch(4,17)>.58);B[ueb]=np.array(F_['g2'])*1.1
# ---------- Klangplatz: runde Trommel aus Stein, eingelegte Ringe leuchten ----------
L=[]
for cx,cy,ra in K_.get('trommel',[]):
    cx,cy,ra=cx*32,cy*32,ra*32;RN=round(ra/19.2);d=np.hypot(x-cx,(y-cy)*1.04)+(rausch(9,40)-.5)*3;m=d<ra;an=(np.arctan2(y-cy,x-cx)/6.2832+1)%1;ring=np.minimum((d/ra*RN).astype(int),RN-1);n_=np.where(ring==0,1,2+6*ring);st=((an*n_+ring*.37)%n_).astype(int)
    f=np.array([[128,116,160],[112,104,150],[124,112,164],[104,98,144],[92,86,130]])[np.where(ring==RN-1,4,ring%4)]*(.86+.26*np.random.RandomState(6).rand(900)[(ring*31+st)%900])[...,None]*(.92+.16*rausch(4,41))[...,None]
    fu=(np.abs(((an*n_+ring*.37)%1)-.5)>.5-1.3*n_/(6.2832*np.maximum(d,6)))&(ring>0);rf=np.abs((d/ra*RN)%1-.5)>.5-1.5*RN/ra;f[fu]*=.58;f[rf]*=.5
    s=nd.gaussian_filter(m.astype(float),5);B*=(1-.45*s*(1-m))[...,None];B[m]=f[m];B[m&(d>ra-3)]*=.6
    for q in(.4,.8): g=np.exp(-((d-ra*q)/1.5)**2);misch(g*m*.85,F_['netz']);misch(np.exp(-((d-ra*q)/7)**2)*m*.25,F_['netz'])
    mo=m&(rausch(13,42)>.76)&(d>ra*.5);B[mo]=(g3*1.05)[mo];L.append((cx,cy,ra*1.5,(6,40,44)))
# ---------- Wasser: fast schwarz, mit leuchtendem Saum ----------
if wasser.any():
    nd_d=d=nd.distance_transform_edt(wasser);t=np.clip(d/54,0,1);t=np.round((t+(rausch(20,18)-.5)*.14).clip(0,1)*7)/7;C=np.array(K_.get('wasser',[[70,164,176],[36,112,142],[26,76,118],[20,54,94],[16,40,76]]),float);ws=np.dstack([np.interp(t,np.linspace(0,1,5),C[:,i]) for i in range(3)]);ws*=(1+(rausch(48,19)-.5)*.2)[...,None];B[wasser]=ws[wasser]
    st=(nd.zoom(np.random.RandomState(20).rand(HH//3+2,W//26+3),(3,26),order=1)[:HH,:W]>.86)&(y%6<2)&wasser&(d>8);B[st]=B[st]*.66+np.array([120,214,224])*.34
    B[wasser&(d<2.4)]=np.array([150,238,226]);q=wasser&(d>=2.4)&(d<5);B[q]=B[q]*.5+np.array([84,196,196])*.5;ob=wasser&~np.roll(wasser,9,0);B[ob]=B[ob]*.55+np.array([26,26,60])*.45
    dl=nd.distance_transform_edt(~wasser);misch(np.clip(1-dl/24,0,1)*(~wasser)*(~weg)*.4,(60,130,140))
# ---------- Stroemung: helle Baender ziehen in die Richtung, in die der Fluss traegt ----------
if K_.get('strom'):
    sb=np.zeros((HH,W));vx=np.zeros((HH,W));vy=np.zeros((HH,W))
    for q,(a,b) in K_['strom'].items(): i,j=map(int,q.split(','));s_=np.s_[j*32:j*32+32,i*32:i*32+32];sb[s_]=1;vx[s_]=a;vy[s_]=b
    sb=nd.gaussian_filter(sb,8)*wasser;vx=nd.gaussian_filter(vx,7);vy=nd.gaussian_filter(vy,7);l=np.hypot(vx,vy)+1e-6;vx/=l;vy/=l;nz=(np.random.RandomState(50).rand(HH,W)>.9955).astype(float);nz=nd.maximum_filter(nz,2);li=np.zeros((HH,W))
    for k in range(26): li=np.maximum(li,nz[np.clip((y+vy*k).astype(int),0,HH-1),np.clip((x+vx*k).astype(int),0,W-1)]*(1-k/26))        # Kopf vorn hell, Schweif hinten
    misch(np.clip(sb-.2,0,1)*.62*(.75+.5*rausch(14,51)),(40,122,152));misch(li*np.clip(sb*1.8-.6,0,1)*.8,(176,248,240))
# ---------- Erinnerungen: Lichter tief unten im See ----------
for _ in range(K_.get('sterne',0)):
    X,Y=r.randrange(W),r.randrange(HH)
    if wasser[Y,X] and nd_d[Y,X]>16: c=r.choice([(255,226,160),(170,226,255),(236,180,250),(170,250,214)]);q=np.exp(-((x-X)**2+((y-Y)*1.5)**2)/r.choice([5,9,16])**2);misch(q*.75,c)
# ---------- Tanzboden: runde Leuchtfelder ----------
if K_.get('tanzboden'):
    a,b,c,d_=K_['tanzboden'];FA=np.array([[236,92,170],[88,206,226],[250,190,84],[142,112,240],[110,220,140]]);B[b*32-5:d_*32+7,a*32-5:c*32+5]=(52,36,74);B[b*32-5:b*32-2,a*32-5:c*32+5]=(150,120,190)
    for j in range(b,d_):
        for i in range(a,c): yy,xx=np.mgrid[:32,:32];e_=np.hypot(np.maximum(np.abs(xx-15.5)-9,0),np.maximum(np.abs(yy-15.5)-9,0));f=FA[(i*2+j*3+r.randrange(2))%5]*(.62 if r.random()<.55 else 1);s_=np.s_[j*32:j*32+32,i*32:i*32+32];B[s_]=np.where((e_<5.6)[...,None],f*(1.12-.3*np.hypot(xx-12,yy-11)/22)[...,None],B[s_]);B[s_][(e_<5.6)&(e_>=4.4)]*=.7
# ---------- Steg ----------
sr=np.random.RandomState(5).rand(4000)
for j in range(h):
    for i in range(w):
        if Z[j][i]!='B': continue
        X,Y=i*32,j*32;quer='B' in(fa(j,i-1),fa(j,i+1));yy,xx=np.mgrid[:32,:32];l_=X+xx if quer else Y+yy;f=np.array([150,122,124])*(.8+.34*sr[(l_//8+(j if quer else i)*37)%4000][...,None])*np.where(l_%8<1,.5,np.where(l_%8<2,1.14,1.))[...,None];B[Y:Y+32,X:X+32]=f
        if fa(j+1,i)=='~': B[Y+32:Y+44,X:X+32]*=.55;B[Y+28:Y+32,X:X+32]=(84,62,76)
        if fa(j-1,i)=='~': B[Y:Y+3,X:X+32]=(96,74,86)
        for q in(-1,1):
            if fa(j+q,i)=='~' and i%2==0: cy=Y+(3 if q<0 else 30);B[cy-9:cy+4,X+12:X+20]=(56,40,58);B[cy-8:cy+2,X+13:X+19]=(168,142,146)
if K_.get('spiegel'):                                                        # links Tuerkis, rechts Violett: der Berg ist in der Mitte gespiegelt
    q=1/(1+np.exp(-(x-W/2)/26));B*=np.dstack([.74+.5*q,1.12-.26*q,1+.04*q])
rd=nd.gaussian_filter(fels.astype(float),11);B*=(1-.46*rd*(1-fels))[...,None];wl=B*np.array(F_['wald']);B[fels]=wl[fels]
if WAND:                                                                     # Labyrinth: Felsruecken mit heller Oberkante und dunkler Vorderseite
    unt=np.zeros((HH,W),bool);ho=K_.get('wandhoehe',20);unt[:-ho]=fels[:-ho]&~fels[ho:];ob=fels&~unt;B*=np.where(fels,1,.62)[...,None];g=kachel('moor/gras2',(128,120,172),.55)*(.86+.28*rausch(26,60))[...,None];di=nd.distance_transform_edt(ob);g*=np.clip(1.12-di/90,.62,1.1)[...,None];mo=(rausch(20,61)>.72);g[mo]=(g[mo]*.55+(g3*1.15)[mo]*.45);B[ob]=g[ob];f=np.array([58,48,96])*(.62+.6*nd.zoom(np.random.RandomState(62).rand(HH//24+3,W//5+3),(24,5),order=1)[:HH,:W])[...,None];B[unt]=f[unt]
    ka=ob&np.roll(unt,-2,0);ka[-3:]=0;B[ka]=(186,178,226);oh=ob&~np.roll(fels,2,0);oh[:3]=0;B[oh]=(164,156,208);bo=nd.gaussian_filter(np.roll(unt,10,0).astype(float),4)*~fels;B*=(1-.5*bo)[...,None]
bi=Image.fromarray(B.clip(0,255).astype(np.uint8)).convert('RGBA');D=[]
LICHT=dict(p_lampe=(.78,150,(74,52,20)),p_riese1=(.55,110,(3,18,18)),p_riese2=(.6,90,(18,4,16)),p_riese3=(.55,84,(3,17,19)),p_riese4=(.55,84,(3,17,19)),p_kristall=(.5,88,(10,15,30)),p_klein=(.5,44,(34,16,8)),h_heil=(.35,150,(54,40,22)),h_laden=(.35,150,(60,40,16)),h_wohn=(.35,140,(54,34,28)),h_halle=(.3,210,(66,46,16)),p_stimm=(.2,90,(40,36,14)),p_zelt=(.5,56,(44,30,10)),p_kiste=(.4,36,(26,18,4)),k_blau=(.55,120,(14,34,66)),k_gelb=(.55,120,(62,44,8)),k_gruen=(.55,120,(8,54,26)),k_rosa=(.55,120,(58,16,42)),k_stein=(.55,130,(8,48,48)),u_blase=(.5,90,(6,16,18)),i_muschel=(.5,70,(8,34,36)),i_nest=(.5,110,(60,50,20)),s_kahn=(.7,80,(60,44,14)),n_bett=(.5,150,(26,24,44)),d_kugel=(.6,170,(20,18,30)),d_pult=(.6,140,(66,30,44)),d_saft=(.4,90,(40,44,30)),h_herz=(.55,300,(110,26,18)),h_ader=(.5,120,(70,14,12)),z_falter=(.55,200,(30,40,70)),z_uhr=(.7,80,(50,40,20)),w_haus=(.35,150,(62,44,20)),w_koch=(.4,90,(66,34,10)),e_faden=(.4,70,(50,34,12)),e_lager=(.4,70,(60,30,8)),u_netz=(.5,80,(8,38,38)),s_faehre=(.5,60,(30,22,10)),t_schale=(.6,80,(6,38,40)),t_tor=(.3,150,(16,26,30)))
def ding(n,X,Y,unter=0,f=1,spiegel=0,dunkel=0,ton=None,flach=0):
    b=bild(n)
    if spiegel: b=b.transpose(0)
    if f!=1: b=b.resize((max(1,round(b.width*f)),max(1,round(b.height*f))),Image.LANCZOS)
    if dunkel or ton: a=np.array(b).astype(float);a[...,:3]*=np.array(ton or (1,1,1));a[...,:3]=a[...,:3]*(1-dunkel)+np.array([26,26,60])*dunkel;b=Image.fromarray(a.clip(0,255).astype(np.uint8))
    D.append((-1 if flach else Y+unter,b,int(X-b.width/2),int(Y-b.height),n))
    if n in LICHT: a,q,c=LICHT[n];L.append((X,Y-b.height*a,q*f,tuple(v*(1-dunkel) for v in c)))
def halm(X,Y,f=.8,t=(58,142,158)):                                            # Halme aus dem Dschungel, Helligkeit bleibt, Farbe wird blaugruen
    n=r.choice(['gruenwirr/halme1','gruenwirr/halme2','gruenwirr/halme3']);b=bild(n);b=b.resize((round(b.width*f),round(b.height*f)),Image.LANCZOS);a=np.array(b).astype(float);l=a[...,:3].mean(-1,keepdims=True)/105;a[...,:3]=np.array(t)*l+np.clip(l-1.1,0,1)*np.array([70,90,70]);D.append((Y,Image.fromarray(a.clip(0,255).astype(np.uint8)),int(X-b.width/2),int(Y-b.height),n))
LEUTE=[q[:2] for q in json.load(open(sys.argv[3]))] if len(sys.argv)>3 else []
# ---------- Rand: Riesenpilze, Tropfsteine und Kristalle in Gruppen ----------
fm=np.array([[c=='#' for c in z] for z in Z]);tief=nd.distance_transform_edt(np.pad(fm,3,mode='edge'))[3:-3,3:-3];art=rausch(120,21);WALD=K_.get('rand',[[.36,'p_riese3'],[.5,'p_riese1'],[.6,'p_tropf'],[.68,'p_kristall'],[1.3,'p_riese2']]);KLEIN=['p_fels','p_klein','p_farn','p_farn']
for j in range(h):
    for i in range(w):
        if not fm[j,i]: continue
        if WAND:
            q=r.random();X,Y=i*32+r.randint(6,26),j*32+r.randint(12,22)+(8 if fa(j+1,i)=='#' else -6);n=r.choice(['p_kristall','p_kristall','p_klein','p_farn'])
            if tief[j,i]>=3 and fa(j-1,i)=='#' and q<.5: ding(r.choice(['p_tropf','p_kristall']),X,Y,f=r.uniform(.5,.7),dunkel=.3)
            elif q<.3: ding(n,X,Y,f=r.uniform(.2,.3) if n=='p_kristall' else .4,spiegel=q<.15)
            continue
        v=art[min(HH-1,j*32+16),min(W-1,i*32+16)]+r.uniform(-.16,.16);n=next(n_ for g_,n_ in WALD if v<g_);n=r.choice(['p_riese3','p_riese4']) if n=='p_riese3' else n;f=r.uniform(.72,1.);FR=lambda i:next((q_ for q_ in range(1,7) if fa(j-q_,i)!='#'),9);frei=min(FR(i),FR(i-1)+3,FR(i+1)+3)
        for a_,b_ in LEUTE: frei=min(frei,j-b_) if abs(a_-i)<3 and 0<j-b_<7 else frei                      # niemand verschwindet hinter dem Rand
        X,Y=i*32+r.randint(2,30),j*32+30+r.randint(-10,6)
        if frei==1: n=r.choice(KLEIN);f=.6
        elif frei<7 and bild(n).height*f>(frei-.35)*32: f=(frei-.35)*32/bild(n).height
        if frei>1 and f<.42: n=r.choice(['p_kristall','p_fels','p_farn','p_klein']);f=min(1,(frei-.4)*32/bild(n).height)
        if fa(j,i-1)=='=': X=i*32+26;f=min(f,.7)
        if fa(j,i+1)=='=': X=i*32+6;f=min(f,.7)
        if any(X-bild(n).width*f/2<c_*32 and X+bild(n).width*f/2>a_*32 and Y-bild(n).height*f<d_*32 and Y>b_*32 for a_,b_,c_,d_ in K_.get('beete',[])): n='p_farn';f=.45;X=min(max(X,i*32+13),i*32+19);Y=max(Y,j*32+30)     # Beete bleiben frei
        ding(n,X,Y,f=f,dunkel=min(.62,.08+.15*max(0,tief[j,i]-1)),spiegel=r.random()<.5)
        if fa(j+1,i) not in '#~=B':
            if r.random()<.6: ding(r.choice(KLEIN),i*32+r.randint(4,28),j*32+36,unter=3,f=r.uniform(.55,.75),spiegel=r.random()<.5)
            halm(i*32+r.randint(2,30),j*32+38,.7)
for n,i,j,*q_ in K_.get('gross',[]): ding(n,i*32,j*32,**(q_[0] if q_ else {}))
# ---------- Kleinteile aus dem Raster ----------
LEER={tuple(map(int,q.split(','))) for q in K_.get('leer','').split()}
for j in range(h):
    for i,c in enumerate(Z[j]):
        X,Y=i*32+16,j*32+30;q=r.random()
        if (i,j) in LEER: continue
        if c==',':
            rd_=any(fa(j+p,i+s_) not in ',#' for p,s_ in((0,1),(0,-1),(1,0),(-1,0)))                    # am Rand der Wiese niedriger und lichter
            for a,b in((-9,-11),(8,-1)):
                if not(rd_ and r.random()<.3): ding(r.choice(['p_gras','p_gras','p_gras2']),X+a+r.randint(-3,3),Y+b,f=r.uniform(.5,.64) if rd_ else r.uniform(.72,.86),spiegel=r.random()<.5)
        elif c=='u': ding('p_farn',X,Y,f=.8,spiegel=q<.5)
        elif c=='^' and any(a_==i and 0<j-b_<3 for a_,b_ in LEUTE): ding('p_fels',X,Y,f=.42)
        elif c=='^': ding(r.choice(['p_fels','p_tropf','p_kristall']),X,Y,f=r.uniform(.42,.5) if q>.3 else .56)
        elif c=='c': ding('i_saeule',X,Y)
        elif c=='A': ding('p_lampe',X,Y)
        elif c=='S': ding('p_schild',X,Y)
        elif c=='n': ding('p_bank',X,Y,f=.72)
        elif c=='x': ding('p_kiste',X,Y,f=.9)
        elif c=='k' and K_.get('spiegel') and (i,j) not in{(7,3),(7,4),(6,3),(8,3),(6,4),(8,4)}: ding('p_kristall',X,Y,f=.46,spiegel=j%2)
        elif c=='*': ding('p_klein',X-3,Y,f=.55,spiegel=q<.5);ding('p_klein',X+11,Y-8,f=.32)
        elif c=='.' and q<.2: halm(X+r.randint(-9,9),Y-r.randint(0,10),.5)
        elif c=='.' and q<.28: ding('p_klein',X+r.randint(-8,8),Y-r.randint(0,8),f=r.uniform(.24,.36),spiegel=q<.24)
        elif c=='.' and q<.31: ding('p_fels',X,Y,f=.3)
        if c=='~' and any(fa(j+a,i+b) in '.,*u' for a,b in((1,0),(-1,0),(0,1),(0,-1))) and r.random()<.2: ding('p_farn',X+r.randint(-6,6),Y,f=.55,spiegel=q<.5)
for n,i,j,*f in K_.get('spuren',[]): ding(n,i*32,j*32,unter=3,f=f[0] if f else 1)
# ---------- Schatten, Figuren, Reihenfolge ----------
sch=Image.new('L',(W,HH));sd=ImageDraw.Draw(sch)
for i,j,look,dr in json.load(open(sys.argv[3])) if len(sys.argv)>3 else []:
    b=Image.open(look).convert('RGBA').crop((48*3*dr,0,48*3*dr+48,56));D.append((j*32+30,b,i*32-8,j*32-26,'figur'));sd.ellipse((i*32+4,j*32+21,i*32+30,j*32+33),fill=130)
for Y,b,X,T,n in D:
    if n=='figur' or 'halme' in n or 'p_gras' in n: continue
    yy=T+b.height;sd.ellipse((X+b.width*.1,yy-7-b.width*.03,X+b.width*1.02,yy+5+b.width*.03),fill=115)
sa=np.array(sch.filter(ImageFilter.GaussianBlur(3))).astype(float)/255;g=np.array(bi).astype(float);g[...,:3]=g[...,:3]*(1-sa[...,None])+np.array([14,12,40])*sa[...,None];bi=Image.fromarray(g.astype(np.uint8))
for Y,b,X,T,n in sorted(D,key=lambda q:q[0]):
    c=(max(0,-X),max(0,-T));X,T=max(0,X),max(0,T)
    if c[0]<b.width and c[1]<b.height and X<W and T<HH: bi.alpha_composite(b,(X,T),c)
# ---------- Licht: kuehle Hoehlenluft, jede Lampe und jeder Pilz gibt eigenes Licht, Sporen schweben ----------
a=np.array(bi)[...,:3].astype(float);hell=np.zeros((HH,W,3));L+=[tuple(q) for q in K_.get('lichter',[])]
for X,Y,q,c in L: hell+=np.exp(-((x-X)**2+((y-Y)*1.15)**2)/(q*.62)**2)[...,None]*np.array(c)
if os.environ.get('LICHTER'): json.dump([dict(x=int(X),y=int(Y),radius=round(q*.62),farbe=[round(v) for v in c]) for X,Y,q,c in L if -60<X<W+60 and -60<Y<HH+60],open(U+f'karten/{NAME}.licht.json','w'))
hell=110*(1-np.exp(-hell/110))*K_.get('hell',1);a*=np.array(F_['luft'])*(1+hell/120);a+=hell*.32
ne=np.clip((rausch(130,44)-.5)*3,0,1)*np.clip(np.maximum(np.abs(x-W/2)/(W/2),np.abs(y-HH/2)/(HH/2))*2.4-1.5,0,1);ne=nd.gaussian_filter(ne,10)[...,None]*.4;a=a*(1-ne)+np.array([70,84,150])*ne
rp=np.random.RandomState(8)
for _ in range(W*HH//5200):
    X,Y=rp.randint(3,W-4),rp.randint(3,HH-4);c=np.array([(130,250,234),(255,226,150),(236,170,250)][rp.randint(3)]);a[Y:Y+2,X:X+2]=a[Y:Y+2,X:X+2]*.35+c*.65;a[Y-1:Y+3,X-1:X+3]=a[Y-1:Y+3,X-1:X+3]*.8+c*.2
Image.fromarray(a.clip(0,255).astype(np.uint8)).save(sys.argv[2])
