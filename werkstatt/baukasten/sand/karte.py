# karte.py NAME ZIEL [FIGUREN] : setzt eine Karte vom Flimmersand (draussen) auf dem echten Raster zusammen. Nur ein Probebild, nichts davon laeuft im Spiel
import sys,json,random,os
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
from scipy import ndimage as nd
from scipy.spatial import cKDTree
U=os.path.dirname(os.path.abspath(__file__))+'/';NAME=sys.argv[1];K_=json.load(open(U+f'karten/{NAME}.json'));SAAT=K_.get('saat',7)
Z=[''.join(z) for z in json.load(open(U+f'karten/{NAME}.plan.json'))['raster']];h,w=len(Z),len(Z[0]);W,HH=w*32,h*32;r=random.Random(SAAT);y,x=np.mgrid[:HH,:W]
F_=dict(sand=(230,176,112),licht=(249,212,150),tal=(196,130,98),weg=(246,218,170),rand=(206,146,96),luft=(1.02,1.,.97));F_.update(K_.get('farben',{}))
_b={}
def bild(n):
    if n not in _b: _b[n]=Image.open((U+'../' if '/' in n else U)+n+'.png').convert('RGBA')
    return _b[n]
def rausch(g,s): return nd.zoom(np.random.RandomState(s+SAAT*100).rand(HH//g+3,W//g+3),g,order=3)[:HH,:W].clip(0,1)
fa=lambda j,i:Z[j][i] if 0<=j<h and 0<=i<w else '#'
G=np.array([list(z) for z in Z])
def feldm(m,weich=12,un=.34):
    m=np.pad(m.astype(float),2,mode='edge');m=nd.gaussian_filter(nd.zoom(m,32,order=0),weich)[64:-64,64:-64];return m+(rausch(16,3)-.5)*un+(rausch(6,4)-.5)*un*.45>.5
feld=lambda c,*a:feldm(np.isin(G,list(c)),*a)
def misch(q,farbe):
    global B
    q=np.clip(q,0,1)[...,None];B=B*(1-q)+np.array(farbe,float)*q
NEU=lambda i:next(p for p in (U+f'haeuser/{NAME}/{i}.png',U+f'stadt/{NAME}/{i}.png') if os.path.exists(p)) # neu gemalte Haeuser gehen vor
STADT=[tuple(q) for q in json.load(open(U+f'stadt/{NAME}.json'))] if K_.get('stadt') else []
LEUTE=[q[:2] for q in json.load(open(sys.argv[3]))] if len(sys.argv)>3 else []
# ---------- Sand: Duenen mit scharfem Kamm, helle Seite links, violetter Schatten rechts, feine Rippel ----------
B=np.ones((HH,W,3))*np.array(F_['sand'],float);we=rausch(120,31)*150+rausch(46,32)*34;ph=((y+x*.42+we)/K_.get('duene',118))%1.;kraft=np.clip((rausch(150,33)-.24)*2.2,0,1)
hell=np.clip(1-(1-ph)/.42,0,1)**1.6;dun=np.clip(1-ph/.26,0,1)**.9;hell=np.round(hell*6)/6;dun=np.round(dun*6)/6;kraft=nd.gaussian_filter(kraft,3)
misch(nd.gaussian_filter(hell,1.)*kraft*.8,F_['licht']);misch(np.where(ph<.02,0,dun)*kraft*.72,F_['tal'])
ri=np.sin((y*.94+x*.2+rausch(70,34)*22)/2.7);misch((ri>.55)*(.16+.1*rausch(60,35)),F_['tal']);misch((ri<-.75)*.2*(1-dun),F_['licht'])
kor=np.random.RandomState(7).rand(HH//2+1,W//2+1).repeat(2,0).repeat(2,1)[:HH,:W];B[kor>.985]=B[kor>.985]*1.07;B[kor<.012]=B[kor<.012]*.9
fest=np.isin(G,list('#'));rand=feldm(fest,9,.3);wasser=feld(K_.get('nass','~'),9,.12) if (G=='~').any() else np.zeros((HH,W),bool);weg=feld('=',9,.3)&~wasser if not K_.get('ohneweg') else np.zeros((HH,W),bool);PFL=np.zeros((HH,W),bool)
if K_.get('stadt')=='pflaster':                                              # Pflaster, Mauer, Bruecken und Ufer der Stadt bleiben, nur der Sand draussen ist neu
    pf=np.array(Image.open(NEU('boden')).convert('RGBA')).astype(float);PFL=pf[...,3]>128;B[PFL]=pf[...,:3][PFL];weg=wasser=np.zeros((HH,W),bool);rand&=~PFL
# ---------- Salzpfanne: helle Platten mit Rissen ----------
def zellen(P,wx,wy): d,i=cKDTree(P).query(np.c_[wx.ravel(),wy.ravel()],k=2);return (d[:,1]-d[:,0]).reshape(HH,W),i[:,0].reshape(HH,W)
if K_.get('salz'):
    a,b,c,e=[v*32 for v in K_['salz']];m=1-np.hypot((x-(a+c)/2)/((c-a)/2),(y-(b+e)/2)/((e-b)/2))+(rausch(60,40)-.5)*.5;m=np.clip(m*5,0,1);rs=np.random.RandomState(41);P=np.c_[rs.rand(W*HH//1500)*W,rs.rand(W*HH//1500)*HH];dd,zi=zellen(P,x+(rausch(12,42)-.5)*14,y+(rausch(12,43)-.5)*14)
    C=np.array([(250,236,218),(246,226,208),(253,243,230),(243,220,206)],float)[zi%4]*(.97+.05*rausch(5,44))[...,None];C=np.where((dd<3.4)[...,None],np.array([255,250,242]),C);C=np.where((dd<1.5)[...,None],np.array([214,158,134]),C);ro=np.roll(dd,-2,0)<1.5;C=np.where((ro&(dd>=1.5))[...,None],C*.93,C);m2=(m+(rausch(9,45)-.5)*.5>.5);q=np.where(m2,.94,m*.4)[...,None];B=B*(1-q)+C*q;SALZ=m2
else: SALZ=np.zeros((HH,W),bool)
# ---------- Weg: heller festgetretener Sand mit Fussspuren und Hufen ----------
sw=np.array(F_['weg'],float)*(.94+.08*rausch(34,14)+.06*rausch(6,15)+.05*rausch(2,16))[...,None];s=nd.gaussian_filter(weg.astype(float),7);misch(.45*s*(1-weg),F_['tal']);di=nd.distance_transform_edt(weg);B[weg]=sw[weg];ob=weg&~np.roll(weg,5,0);B[ob]=B[ob]*.8+np.array([150,90,80])*.1;kn=weg&(di<2.2);B[kn]*=.88;un=~weg&np.roll(weg,4,0)&~rand&~wasser;B[un]=np.array(F_['licht'])
b_=Image.fromarray(B.clip(0,255).astype(np.uint8));d=ImageDraw.Draw(b_)
for _ in range(W*HH//1300):
    X,Y=r.randrange(4,W-9),r.randrange(4,HH-9)
    if weg[Y,X] and di[Y,X]>8:
        c=tuple(int(v) for v in B[Y,X]*.84)
        if r.random()<.65: d.ellipse((X,Y,X+3,Y+4),fill=c);d.ellipse((X+5,Y+5,X+8,Y+9),fill=c)
        else: d.ellipse((X,Y,X+4,Y+3),fill=c);d.line((X,Y-1,X+3,Y-1),fill=(255,238,204))
def spur(P,art):                                                             # Fahrte im Sand: kamel, mensch, schlange, kaefer, rad
    f=(178,116,88)
    for (a,b),(c,e) in zip(P,P[1:]):
        L_=max(1,np.hypot(c-a,e-b)*32);dx,dy=(c-a)*32/L_,(e-b)*32/L_;t=0;s_=1
        while t<L_:
            X,Y=a*32+dx*t,b*32+dy*t;px,py=-dy,dx;s_=-s_
            if not(0<X<W-9 and 0<Y<HH-9): t+=9;continue
            if art=='kamel': d.ellipse((X+px*5*s_-3,Y+py*5*s_-3,X+px*5*s_,Y+py*5*s_+2),fill=f);d.ellipse((X+px*5*s_+1,Y+py*5*s_-3,X+px*5*s_+4,Y+py*5*s_+2),fill=f);t+=15
            elif art=='mensch': d.ellipse((X+px*4*s_-2,Y+py*4*s_-3,X+px*4*s_+2,Y+py*4*s_+3),fill=f);t+=13
            elif art=='schlange':
                q=np.sin(t/9.)*7;d.ellipse((X+px*q-2,Y+py*q-2,X+px*q+2,Y+py*q+1),fill=f);t+=2
            elif art=='kaefer': d.point((X+3*s_,Y),fill=f);d.point((X+3*s_,Y+1),fill=f);t+=4
            else:
                for o in(-7,7): d.ellipse((X+px*o-1,Y+py*o-1,X+px*o+1,Y+py*o+1),fill=f)
                t+=2
for art,P in K_.get('faehrten',[]): spur(P,art)
B=np.array(b_).astype(float)
# ---------- Knochenrueckgrat: heller Knochenstaub ----------
if K_.get('staub'): m=np.clip(rausch(70,46)*2-.7,0,1)*~weg;misch(m*.4,(246,226,196))
# ---------- Glas: zusammengeschmolzener Sand in Scherben ----------
GLAS=np.zeros((HH,W),bool)
if K_.get('glasweg'):
    L_=np.array(K_['glasweg'],float)*32;ab=np.full((HH,W),1e9)
    for (a,b),(c,e) in zip(L_,L_[1:]): t=np.clip(((x-a)*(c-a)+(y-b)*(e-b))/((c-a)**2+(e-b)**2),0,1);ab=np.minimum(ab,np.hypot(x-a-t*(c-a),(y-b-t*(e-b))*1.12))
    rs=np.random.RandomState(47);P=np.c_[rs.rand(W*HH//1150)*W,rs.rand(W*HH//1150)*HH];wa=np.array([[.8,.0],[-.28,1.5]]);PP=P@wa.T;q=np.c_[x.ravel(),y.ravel()]@wa.T;dd,zi=zellen(PP,q[:,0].reshape(HH,W),q[:,1].reshape(HH,W))
    ok=np.array([ab[min(HH-1,int(b)),min(W-1,int(a))]<62+30*np.sin(i*1.7) and G[min(h-1,int(b)//32),min(w-1,int(a)//32)]!='#' for i,(a,b) in enumerate(P)]);GLAS=ok[zi]
    C=np.array([(70,178,200),(104,206,216),(142,224,228),(60,150,192),(92,186,222),(178,236,236),(78,200,196)],float)[(zi*5+zi//7)%7];xy=P[zi];g=((x-xy[...,0])*.5+(y-xy[...,1])*.9)/40;C*=(1-.22*np.clip(g,-1,1))[...,None];st=np.sin((x*.6+y+zi*17)/13.)>.93;C=np.where((st&(zi%3>0))[...,None],C*.5+np.array([255,255,255])*.5,C);C=np.where((dd<2.6)[...,None],np.array([226,250,250]),C);C=np.where((dd<1.1)[...,None],np.array([44,112,150]),C);B[GLAS]=C[GLAS]
    au=GLAS&~np.roll(GLAS,-3,0);B[au]=(38,92,132);sc=~GLAS&np.roll(GLAS,6,0);B[sc]=B[sc]*.7+np.array([90,60,90])*.12;um=~GLAS&nd.binary_dilation(GLAS,iterations=16);misch(um*np.clip(rausch(14,48)-.35,0,1)*.7,(190,226,214))
# ---------- Treibsand: ein grosser langsamer Strudel ----------
SOG=np.zeros((HH,W),bool)
if K_.get('sog'):
    a,b,R=[v*32 for v in K_['sog']];dx,dy=x-a-16,y-b-16;ra=np.hypot(dx,dy);wi=np.arctan2(dy,dx);SOG=ra<R+(rausch(130,49)-.5)*26;t=np.clip(ra/R,0,1);arm=(wi*5/(2*np.pi)+np.log(ra+26)*2.9+(rausch(90,50)-.5)*.16)%1.
    C=np.dstack([np.interp(t,[0,.09,.3,.62,1],[q[i] for q in((58,30,44),(108,58,58),(188,118,82),(222,158,100),(240,190,128))]) for i in range(3)]);k_=np.clip(np.minimum(arm/.12,(1-arm)/.55),0,1);hl=np.clip(1-abs(arm-.2)/.17,0,1);C=C*(1-.2*np.clip((arm-.42)/.5,0,1)[...,None]);C=C+(np.array([255,226,166])-C)*(np.round(hl*5)/5*.72*np.clip(t*2.4,0,1))[...,None]
    fe=np.sin((arm*2*np.pi)*8+rausch(50,51)*3);C*=(1-.07*(fe>.6))[...,None];C*=(1+.05*(fe<-.8))[...,None];B[SOG]=C[SOG];ra2=SOG&(nd.distance_transform_edt(SOG)<11);B[ra2]=B[ra2]*.78+np.array([120,64,64])*.14;au=~SOG&nd.binary_dilation(SOG,iterations=6);B[au]=np.array(F_['licht'])
# ---------- Wasser: tuerkis, Schilfufer, helle Kante. Nachts tiefblau mit Sternen ----------
if wasser.any():
    dW=nd.distance_transform_edt(wasser);t=np.clip(dW/K_.get('tiefe',86),0,1);t=np.round((t+(rausch(26,18)-.5)*.2).clip(0,1)*7)/7;C=np.array(K_.get('wasserfarben',[[160,232,212],[96,208,200],[48,178,190],[30,146,176],[24,118,158]]),float);ws=np.dstack([np.interp(t,np.linspace(0,1,5),C[:,i]) for i in range(3)])
    ca=np.abs(np.sin((x+rausch(20,19)*40)/17.)+np.sin((y*1.4+rausch(20,20)*40)/14.))<.16;ws=np.where((ca&(dW>7)&(rausch(50,21)>.45))[...,None],ws*.72+np.array([220,250,244])*.28,ws);B[wasser]=ws[wasser];q=wasser&(dW<3);B[q]=(232,250,236);ob=wasser&~np.roll(wasser,9,0);B[ob]=B[ob]*.62+np.array([40,96,110])*.36
    dl=nd.distance_transform_edt(~wasser);gr=(~wasser)&(dl<15+(rausch(10,52)-.5)*16)&~weg&~PFL;gc=np.array(K_.get('ufer',(112,160,72)),float)*(.82+.3*rausch(5,53))[...,None];B[gr]=gc[gr];q=(~wasser)&~gr&(dl<30)&~weg&~PFL;misch(q*.35,(168,140,84))
    if K_.get('sterne'):
        rs=np.random.RandomState(54)
        for _ in range(520):
            X,Y=rs.randint(6,W-6),rs.randint(6,HH-6)
            if dW[Y,X]>8: g=rs.randint(1,3);B[Y:Y+g,X:X+g]=(255,246,206);B[Y,X-g-1:X+g+2]=B[Y,X-g-1:X+g+2]*.4+np.array([210,226,255])*.6;B[Y-g-1:Y+g+2,X]=B[Y-g-1:Y+g+2,X]*.4+np.array([210,226,255])*.6
rd=nd.gaussian_filter(rand.astype(float),12);misch(.4*rd*(1-rand)*~PFL,F_['tal']);B[rand]=(B*(.86+.14*rausch(12,23))[...,None])[rand]
bi=Image.fromarray(B.clip(0,255).astype(np.uint8)).convert('RGBA');D=[];LI=[]
# ---------- Duenenkamm: man rutscht hinunter. Helle Lippe, violetter Steilhang mit rieselnden Bahnen ----------
if (G=='L').any() and not STADT:
    lab,n=nd.label(G=='L',np.ones((3,3)));a=np.array(bi).astype(float);rs=np.random.RandomState(51)
    for k in range(1,n+1):
        js,is_=np.where(lab==k);i0,i1=is_.min(),is_.max();ro=np.array([js[is_==i].mean() if (is_==i).any() else np.nan for i in range(i0,i1+1)]);an=~np.isnan(ro);ro=np.interp(np.arange(len(ro)),np.where(an)[0],ro[an]);xs=np.arange(i0*32-14,i1*32+46);m_=np.interp(xs,np.arange(i0,i1+1)*32+16,ro)*32+12;m_=nd.gaussian_filter1d(m_,15)
        ende=np.minimum(xs-xs[0],xs[-1]-xs);sp=np.minimum(1,ende/54.);n2=nd.gaussian_filter1d(rs.rand(len(xs))-.5,7)*13;ba=nd.gaussian_filter1d(rs.rand(len(xs)),1.3)
        for X,m,s_,p,b in zip(xs,m_,sp,n2,ba):
            if not 0<=X<W or s_<.04: continue
            T=max(9,int(m-13*s_));U_=min(HH-1,int(m+24*s_+p*s_))
            for Y in range(max(0,T-9),T): f=(T-Y)/9;a[Y,X,:3]=a[Y,X,:3]*f+np.array(F_['licht'])*1.02*(1-f)
            for Y in range(T,U_): f=(Y-T)/max(1,U_-T);c=np.array([150,84,86])*(1-f)+np.array([206,140,102])*f;a[Y,X,:3]=(c*(.9+.24*b*1.1))*(1-f**4)+a[Y,X,:3]*f**4
            a[T-1:T+1,X,:3]=(255,232,184);a[T+1:T+3,X,:3]=(122,66,76)
    bi=Image.fromarray(a.clip(0,255).astype(np.uint8))
def ding(n,X,Y,unter=0,f=1,spiegel=0,hell=1,ton=None,flach=0,schatten=1):
    b=bild(n)
    if spiegel: b=b.transpose(0)
    if abs(f-1)>.03: b=b.resize((max(1,round(b.width*f)),max(1,round(b.height*f))),Image.LANCZOS)
    if hell!=1 or ton: a=np.array(b).astype(float);a[...,:3]*=np.array(ton or (1,1,1))*hell;b=Image.fromarray(a.clip(0,255).astype(np.uint8))
    D.append((-1 if flach else Y+unter,b,int(X-b.width/2),int(Y-b.height),n if schatten and 'duene' not in n else 'halme'))
    q=dict(p_laterne=(70,.72,(84,58,20)),t_stern=(90,.6,(90,66,20)),n_stern1=(70,.5,(96,76,26)),n_stern2=(50,.4,(70,60,40)),n_kristall=(44,.4,(20,18,46)),n_blume=(30,.6,(16,30,50)),t_ofen=(60,.4,(90,44,10))).get(n)
    if q: LI.append((X,Y-b.height*q[1],q[0],q[2]))
# ---------- Rand: Duenen, Felsen, Palmen und Kakteen in Gruppen ----------
fm=fest;tief=nd.distance_transform_edt(np.pad(fm,3,mode='edge'))[3:-3,3:-3];art=rausch(120,21);art2=rausch(60,22);WALD=K_['rand'];KLEIN=K_.get('klein',['p_busch','p_fels3','p_aloe','p_kaktus2','p_fels4','p_gras']);DICHT=K_.get('dicht',.9)
HAUS=[]
for q in STADT:
    if not isinstance(q[0],str) and q[3]>=0 and not(NAME=='tausendtor' and 118<=q[0]<=333):
        b=Image.open(U+f'stadt/{NAME}/{q[0]}.png');HAUS.append((q[1]/32,q[2]/32,(q[1]+b.width)/32,(q[2]+b.height)/32)) if b.width>60 and b.height>60 else None
beet=lambda X,Y,b,h_:any(X-b/2<c_*32 and X+b/2>a_*32 and Y-h_<d_*32 and Y>b_*32 for a_,b_,c_,d_ in K_.get('beete',[])) or any(X-b/2<c_*32 and X+b/2>a_*32 and Y>d_*32-6 and Y-h_<d_*32-12 for a_,b_,c_,d_ in HAUS)
def frei_(j,i):
    FR=lambda i:next((q_ for q_ in range(1,8) if fa(j-q_,i)!='#'),9);f=min(FR(i),FR(i-1)+1,FR(i+1)+1)
    for a_,b_ in LEUTE: f=min(f,j-b_) if abs(a_-i)<3 and 0<j-b_<7 else f
    return f
for j in range(h):
    for i in range(w):
        if not fm[j,i] or PFL[min(HH-1,j*32+24),i*32+16]: continue
        q=r.random();X,Y=i*32+r.randint(4,28),j*32+30+r.randint(-9,5);frei=frei_(j,i);v=art[min(HH-1,j*32+16),min(W-1,i*32+16)]+r.uniform(-.1,.1);n=r.choice(next(n_ for g_,n_ in WALD if v<g_))
        if (tief[j,i]>2.4 and (i+j)%2 and r.random()<.5) or q>DICHT: ding(r.choice(KLEIN),X,Y,f=r.uniform(.7,1.)) if r.random()<.6 else None;continue
        if 'duene' in n:
            if (i*3+j*2)%4: n=r.choice(KLEIN) if r.random()<.55 else n
            else: Y+=4
        b=bild(n);f=r.uniform(.78,1.02)*K_.get('groesse',1);H_=b.height
        if 'duene' in n and (i*3+j*2)%4: continue
        if frei==1: n=r.choice(KLEIN);f=min(r.uniform(.62,.9),36/bild(n).height)
        elif frei<9: f=min(f,(frei-.25)*32/H_)
        if frei>1 and f<.5: n=r.choice(KLEIN+['p_kaktus3','p_fels4']);f=min(.95,(frei-.3)*32/bild(n).height)
        b_=bild(n).width*f
        if b_>54:
            s_=round(b_/64);X=min(X,(i+1)*32-b_/2+18) if any(fa(j,i+q_)!='#' for q_ in range(1,s_+1)) else X;X=max(X,i*32+b_/2-18) if any(fa(j,i-q_)!='#' for q_ in range(1,s_+1)) else X
        if beet(X,Y,b_,bild(n).height*f): n=r.choice(KLEIN);f=r.uniform(.42,.6);X=i*32+r.randint(10,22);Y=j*32+30+r.randint(-4,2)
        if beet(X,Y,26,18): continue
        t=max(0,tief[j,i]-1);ding(n,X,Y,f=f,spiegel=r.random()<.5 and 'duene' not in n,hell=max(.88,1.02-.03*t))
        if fa(j+1,i) in '.,*' and r.random()<.5 and not beet(i*32+16,j*32+40,30,24): ding(r.choice(K_.get('saum',['p_gras','p_fels3','p_busch','p_aloe'])),i*32+r.randint(4,28),j*32+r.randint(34,39),unter=1,f=r.uniform(.5,.7),spiegel=r.random()<.5)
for n,i,j,*q_ in K_.get('gross',[]): ding(n,i*32,j*32,**(q_[0] if q_ else {}))
for q in STADT:                                                              # Haeuser und Sachen der Orte, dazu neue Pflanzen an den alten Plaetzen
    if isinstance(q[0],str): n,X,Y=q;ding(n,X,Y-2,f=dict(p_busch=.8,p_fels1=.62,p_fels3=.8,p_palme1=.88,p_palme2=.88,p_akazie=.8).get(n,.8),spiegel=(X//32)%2)
    else: D.append((q[3],Image.open(NEU(q[0])).convert('RGBA'),int(q[1]),int(q[2]),'haus'))
# ---------- Spiegelbilder im Glas: das Ding selbst sieht man nicht, nur das Bild darunter ----------
def spiegel(n,i,j):
    global bi
    b=bild(n).transpose(1);b=b.resize((round(b.width*.86),round(b.height*.86)),Image.LANCZOS);a=np.array(b).astype(float);X,Y=int(i*32+16-b.width/2),j*32+30;we_=np.round(np.sin(np.arange(b.height)/3.)*1.4).astype(int);a=np.stack([np.roll(z_,s_,0) for z_,s_ in zip(a,we_)]);a[...,:3]=a[...,:3]*.62+np.array([120,214,224])*.38;a[...,3]*=np.linspace(.86,.5,b.height)[:,None]
    o=Image.new('RGBA',(W,HH));o.paste(Image.fromarray(a.clip(0,255).astype(np.uint8)),(X,Y));q=np.array(o);q[...,3]=q[...,3]*GLAS;bi.alpha_composite(Image.fromarray(q))
for n,i,j in K_.get('spiegel',[]): spiegel(n,i,j)
for i,j,b,h_ in K_.get('felsen',[]):                                         # Inseln im Treibsand, darauf bleibt man stehen
    q=bild('p_insel1' if b>1 else 'p_insel2');q=q.resize((b*32+(18 if b>1 else 14),h_*32+(14 if h_>1 else 10)),Image.LANCZOS);D.append((-1,q,int(i*32+b*16-q.width/2),int(j*32+h_*32-q.height+6),'halme'))
for j,x0,x1,v in K_.get('rippen',[]):                                        # Brustkorb: man geht unter den Boegen durch
    b=bild(f'k_bogen{x1-x0}');X=(x0+x1+1)*16;o=Image.new('RGBA',(W,HH));o.paste((92,50,70,96),(int(X-b.width/2)+14,j*32+32-int(b.height*.42)),b.resize((b.width,int(b.height*.5)),Image.NEAREST).transform((b.width,int(b.height*.5)),Image.AFFINE,(1,.35,-14,0,1,0)).split()[3]);bi=Image.alpha_composite(bi,o.filter(ImageFilter.GaussianBlur(1.5)));D.append((j*32+30,b,int(X-b.width/2),j*32+34-b.height,'bogen'))
for i,j,v in K_.get('wirbel',[]): ding('k_wirbel2',i*32+16,j*32+30,f=[.8,.95,1.1][v//2 if v<4 else 2],spiegel=i%2)
for i,j,_e,v in K_.get('oasen',[]): b=bild(f'o_oase{v+1}');D.append((j*32+34,b,int(i*32+16-b.width/2),int(j*32+40-b.height),'halme'))
# ---------- Kleinteile aus dem Raster ----------
LEER={tuple(map(int,q.split(','))) for q in K_.get('leer','').split()};GRAS=K_.get('gras',['p_gras']);STEIN=K_.get('stein',['p_fels4','p_fels3'])
nass=lambda j,i:SOG[min(HH-1,j*32+16),i*32+16] or GLAS[min(HH-1,j*32+16),i*32+16]
for j in range(h):
    for i,c in enumerate(Z[j]):
        X,Y=i*32+16,j*32+30;q=r.random()
        if (i,j) in LEER or(STADT and c not in',.*'): continue
        if STADT and any(a_<=i+.5<=c_ and b_<=j+.5<=d_ for a_,b_,c_,d_ in HAUS): continue
        if c==',' and K_.get('stadt')!='pflaster':
            rd_=any(fa(j+p,i+s_) not in ',*#T' for p,s_ in((0,1),(0,-1),(1,0),(-1,0)))
            for a,b in((-9,-14),(7,-10),(-3,-1),(10,2)):
                if rd_ and r.random()<.3: continue
                n=GRAS[0] if art2[min(HH-1,Y),min(W-1,X)]<.6 or len(GRAS)<2 else GRAS[1];ding(n,X+a+r.randint(-6,6),Y+b+r.randint(-5,5),f=r.uniform(.74,1.06)*(.86 if rd_ else 1),spiegel=r.random()<.5,schatten=0,hell=r.uniform(.94,1.05))
        elif c=='u': ding(r.choice(['p_kaktus2','p_kaktus3','p_busch']),X,Y,f=.72,spiegel=q<.5)
        elif c=='^': ding(r.choice(STEIN),X,Y,f=.62,spiegel=q<.25)
        elif c=='k' and not STADT and not K_.get('ohnek'): ding(r.choice(K_.get('k',['p_fels3'])),X,Y,f=.8,spiegel=q<.5)
        elif c=='S': ding('p_schild',X,Y)
        elif c=='*' and K_.get('stern'): ding(r.choice(K_['stern']),X,Y,f=r.uniform(.72,.9),spiegel=q<.5)
        elif c=='*' : ding(K_.get('blume','p_blume'),X-6,Y-8,f=.86,schatten=0);ding(K_.get('blume','p_blume'),X+8,Y,f=.9,spiegel=1,schatten=0)
        elif c=='.' and not nass(j,i) and not PFL[min(HH-1,Y),X] and not SALZ[min(HH-1,Y),X]:
            if q<.07: ding(r.choice(K_.get('streu',['p_gras','p_busch','p_aloe'])),X+r.randint(-8,8),Y-r.randint(0,8),f=r.uniform(.5,.7),schatten=0)
            elif q<.1: ding('p_fels3',X+r.randint(-6,6),Y,f=.42)
            elif q<.115: ding('k_boden',X,Y,f=.7,schatten=0)
        if c=='~' and K_.get('ried',1) and K_.get('stadt')!='pflaster' and any(fa(j+a,i+b) in '.,*u#k' for a,b in((1,0),(-1,0),(0,1),(0,-1))) and q<.34: ding('p_ried',X+r.randint(-6,6),Y-2,f=r.uniform(.66,.9),spiegel=q<.17,schatten=0)
for n,i,j,*f in K_.get('spuren',[]): ding(n,i*32,j*32,unter=3,f=f[0] if f else 1)
# ---------- Schatten, Figuren, Reihenfolge ----------
sch=Image.new('L',(W,HH));sd=ImageDraw.Draw(sch)
for i,j,look,dr in json.load(open(sys.argv[3])) if len(sys.argv)>3 else []:
    b=Image.open(look).convert('RGBA').crop((48*3*dr,0,48*3*dr+48,56));D.append((j*32+30,b,i*32-8,j*32-26,'figur'));sd.ellipse((i*32+4,j*32+21,i*32+30,j*32+33),fill=130)
for Y,b,X,T,n in D:
    if n in('figur','haus') or 'halme' in n or 'bogen' in n: continue
    yy=T+b.height;sd.ellipse((X+b.width*.1,yy-7-b.width*.03,X+b.width*1.04,yy+5+b.width*.03),fill=120)
sa=np.array(sch.filter(ImageFilter.GaussianBlur(3))).astype(float)/255;g=np.array(bi).astype(float);g[...,:3]=g[...,:3]*(1-sa[...,None])+np.array([116,62,82])*sa[...,None];bi=Image.fromarray(g.astype(np.uint8))
for Y,b,X,T,n in sorted(D,key=lambda q:q[0]):
    c=(max(0,-X),max(0,-T));X,T=max(0,X),max(0,T)
    if c[0]<b.width and c[1]<b.height and X<W and T<HH: bi.alpha_composite(b,(X,T),c)
# ---------- Licht ----------
a=np.array(bi)[...,:3].astype(float);wo=nd.gaussian_filter(np.clip((rausch(210,44)-.58)*4,0,1),14)[...,None]*K_.get('wolken',.1);a=a*(1-wo)+a*np.array([.72,.66,.86])*wo;a*=np.array(F_['luft'])
if K_.get('nacht'): l=a.mean(-1,keepdims=True);a=(a*.72+l*.28)*np.array(K_['nacht']);wh=nd.gaussian_filter((wasser if wasser.any() else rand).astype(float),30)[...,None];a+=wh*np.array([14,26,60])*(~wasser)[...,None]
for X,Y,q,c in LI+[tuple(q) for q in K_.get('lichter',[])]: a+=np.exp(-((x-X)**2+((y-Y)*1.15)**2)/(q*.6)**2)[...,None]*np.array(c)*(1.1 if K_.get('nacht') else .5)
Image.fromarray(a.clip(0,255).astype(np.uint8)).save(sys.argv[2])
