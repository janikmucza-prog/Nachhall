# hoehle.py NAME ZIEL [FIGUREN] : setzt eine Gletscherhoehle oder das Nordlicht auf dem echten Raster zusammen. Nur ein Probebild, nichts davon laeuft im Spiel
import sys,json,random,os
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
from scipy import ndimage as nd
from scipy.spatial import cKDTree
U=os.path.dirname(os.path.abspath(__file__))+'/';NAME=sys.argv[1];K_=json.load(open(U+f'karten/{NAME}.json'));SAAT=K_.get('saat',7)
Z=[''.join(z) for z in json.load(open(U+f'karten/{NAME}.plan.json'))['raster']];h,w=len(Z),len(Z[0]);W,HH=w*32,h*32;r=random.Random(SAAT);y,x=np.mgrid[:HH,:W]
F_=dict(boden=(206,226,244),tal=(150,186,226),licht=(244,251,255),wand1=(150,212,236),wand2=(40,104,176),berg1=(86,150,214),berg2=(44,92,170),wasser=[[96,196,206],[40,132,166],[22,88,134],[14,58,104],[10,36,76]],luft=(.93,.96,1.04));F_.update(K_.get('farben',{}))
_b={}
def bild(n):
    if n not in _b: _b[n]=Image.open(U+n+'.png').convert('RGBA')
    return _b[n]
def rausch(g,s): return nd.zoom(np.random.RandomState(s+SAAT*100).rand(HH//g+3,W//g+3),g,order=3)[:HH,:W].clip(0,1)
fa=lambda j,i:Z[j][i] if 0<=j<h and 0<=i<w else '|'
def feldm(m,weich=11,un=.3):
    m=np.pad(m.astype(float),2,mode='edge');m=nd.gaussian_filter(nd.zoom(m,32,order=0),weich)[64:-64,64:-64];return m+(rausch(16,3)-.5)*un+(rausch(6,4)-.5)*un*.45>.5
G=np.array([list(z) for z in Z]);NL=K_.get('nordlicht')
def misch(q,farbe):
    global B
    q=np.clip(q,0,1)[...,None];B=B*(1-q)+np.array(farbe,float)*q
def risse(s,n,br=1.5,wa=26):
    rs=np.random.RandomState(s+SAAT);P=np.c_[rs.rand(n)*W,rs.rand(n)*HH];wx=x+(rausch(14,s)-.5)*wa;wy=y+(rausch(14,s+1)-.5)*wa;d=cKDTree(P).query(np.c_[wx.ravel(),wy.ravel()],k=2)[0];return (d[:,1]-d[:,0]).reshape(HH,W)<br
raum=feldm(~np.isin(G,['|']),11,.26);wasser=feldm(np.isin(G,['~','B']) if not K_.get('rillen') else np.zeros_like(G,bool),10,.3)&raum;boden=raum&~wasser;steg=nd.zoom((G=='B').astype(np.uint8),32,order=0)>0
D=[];LI=[]
# ---------- Berg: blaues Gletschereis in Schichten, darin eingefrorene Dinge ----------
if NL:                                                                       # Nachthimmel mit fernen Schneebergen
    t=(y/HH)[...,None];B=np.array([18,24,72])*(1-t)+np.array([44,70,138])*t;B=B*(.9+.2*rausch(120,5))[...,None];mi=np.clip((rausch(90,6)-.55)*3,0,1);misch(mi*.3,(84,70,160))
    for k,(ba,c) in enumerate((((.42,(40,62,130))),(.56,(56,88,160)),(.72,(84,124,190)))):
        z_=np.random.RandomState(k+3);p=np.interp(np.arange(W),np.linspace(0,W,14+k*5),HH*ba+(z_.rand(14+k*5)-.5)*150)+nd.gaussian_filter1d(z_.rand(W)-.5,3)*18;m=y>p[None];q=np.clip(1-(y-p[None])/220,.0,1)[...,None];s_=np.clip(1-(y-p[None])/(26+20*rausch(20,40+k)),0,1)*m;B=np.where(m[...,None],np.array(c)*(.55+.45*q)+np.array([24,36,90])*(1-q)*.4,B);misch(s_*.55,(206,222,246))
    im=Image.fromarray(B.clip(0,255).astype(np.uint8));d=ImageDraw.Draw(im)
    for _ in range(260):
        X,Y=r.randrange(W),int(r.random()**1.4*HH*.75);c=r.choice([(255,255,255),(210,226,255),(255,240,200)]);d.point((X,Y),fill=c)
        if r.random()<.25: d.line((X-2,Y,X+2,Y),fill=c);d.line((X,Y-2,X,Y+2),fill=c)
    B=np.array(im).astype(float)
else:
    rs=np.random.RandomState(71+SAAT);n=W*HH//5200;P=np.c_[rs.rand(n)*W,rs.rand(n)*HH];sx=x+(y*.35);i_=cKDTree(np.c_[P[:,0]*1.9,P[:,1]*.8]).query(np.c_[(sx*1.9).ravel(),(y*.8).ravel()])[1].reshape(HH,W)
    t=(.16+.5*rs.rand(n)[i_]+.34*rausch(110,6));lk=(i_!=np.roll(i_,1,1))|(i_!=np.roll(i_,1,0));t=np.where(lk,t+.22,t);t=np.where(np.roll(lk,2,1)&~lk,t+.08,t).clip(0,1);B=np.array(F_['berg1'])*t[...,None]+np.array(F_['berg2'])*(1-t[...,None]);B*=(.9+.2*rausch(7,7))[...,None];ri=risse(41,max(16,W*HH//15000),1.4,34)&(rausch(70,43)>.35);B[ri]=B[ri]*.5+np.array([150,206,240])*.5
    fern=nd.distance_transform_edt(~raum);im=Image.fromarray(B.clip(0,255).astype(np.uint8)).convert('RGBA');EIN=K_.get('ein',[]);n_=0;P_=[]
    for _ in range(900):                                                     # Fundstuecke tief im Eis
        if not EIN or n_>=K_.get('einzahl',16): break
        X,Y=r.randrange(30,W-30),r.randrange(30,HH-30);b=bild(EIN[n_%len(EIN)]);rr=max(b.size)*.55
        if fern[Y,X]<rr+16 or any(np.hypot(X-a,Y-c)<96 for a,c in P_): continue
        P_.append((X,Y));n_+=1;b=b.rotate(r.uniform(-28,28),expand=1,resample=Image.BICUBIC);a=np.array(b).astype(float);a[...,:3]=a[...,:3]*.62+np.array(F_['wand1'])*.24+np.array(F_['berg2'])*.14;a[...,3]*=.8;ho=Image.new('L',im.size);ImageDraw.Draw(ho).ellipse((X-rr-9,Y-rr-7,X+rr+9,Y+rr+7),fill=88);im.paste(Image.new('RGBA',im.size,tuple(int(v) for v in F_['wand1'])+(255,)),(0,0),ho.filter(ImageFilter.GaussianBlur(7)));im.alpha_composite(Image.fromarray(a.clip(0,255).astype(np.uint8)),(int(X-b.width/2),int(Y-b.height/2)))
    B=np.array(im)[...,:3].astype(float);B*=np.clip(1.06-fern/600,.84,1.05)[...,None]
# ---------- Boden: glattes Eis mit Reif ----------
bo=np.ones((HH,W,3))*np.array(F_['boden'],float);q=np.clip((rausch(70,11)-.46)*4,0,1);q=np.round(q*4)/4;bo=bo*(1-q[...,None]*.5)+np.array(F_['tal'])*q[...,None]*.5;ba=nd.gaussian_filter((np.sin((x+y*.8+rausch(80,12)*90)/36)>.8).astype(float),2)[...,None];bo=bo*(1-ba*.5)+np.array(F_['licht'])*ba*.5
q=np.clip((rausch(44,13)-.6)*5,0,1)[...,None];bo=bo*(1-q*.8)+np.array(F_['licht'])*q*.8;ri=risse(51,max(10,W*HH//17000),1.3)&(rausch(60,53)>.5);bo[ri]=bo[ri]*.4+np.array(F_['tal'])*.55
if NL:                                                                       # Band aus Licht: Farbe laeuft entlang der Spirale
    cx,cy=NL;an=np.arctan2(y-cy*32,x-cx*32);ra=np.hypot(x-cx*32,y-cy*32);t=((an/6.2832+ra/330)%1);C=np.array([[150,250,196],[120,236,214],[132,206,250],[176,160,250],[240,160,226],[250,196,190],[214,246,170],[150,250,196]],float);bo=np.dstack([np.interp(t,np.linspace(0,1,8),C[:,i]) for i in range(3)]);st=(np.sin((x*.9+rausch(60,12)*60)/9)*.5+.5)[...,None];bo=bo*(.9+.13*st);q=np.clip((rausch(30,13)-.6)*4,0,1)[...,None];bo=bo*(1-q*.5)+255*q*.5
    fall=np.zeros((HH,W));nah=boden.astype(float);  # Lichtvorhang unter jeder Kante
    for k in range(1,60): fall=np.maximum(fall,np.roll(nah,k,0)*(1-k/60)**1.5)
    fall[:60]*=.5;fall=nd.gaussian_filter1d(fall,6,axis=1);q=(fall*(~boden)*(.45+.55*(np.sin((x+rausch(40,60)*26)/4.6)*.5+.5)))[...,None]*.85;B=B*(1-q)+bo*q;hof=nd.gaussian_filter(boden.astype(float),20)[...,None]*(~boden)[...,None]*.4;B=B*(1-hof)+bo*hof
# ---------- Spalten und Schmelzwasser ----------
if wasser.any():
    dW=nd.distance_transform_edt(wasser);t=np.clip(dW/62,0,1);t=np.round((t+(rausch(22,18)-.5)*.24).clip(0,1)*7)/7;C=np.array(F_['wasser'],float);ws=np.dstack([np.interp(t,np.linspace(0,1,5),C[:,i]) for i in range(3)]);B[wasser]=ws[wasser];st=(nd.zoom(np.random.RandomState(20).rand(HH//3+2,W//26+3),(3,26),order=1)[:HH,:W]>.86)&(y%7<2)&wasser&(dW>8);B[st]=B[st]*.55+np.array([170,236,240])*.45
B[boden]=bo[boden]
if not NL:
    di=nd.distance_transform_edt(boden);misch(np.clip(1-di/26,0,1)*boden*.42,F_['tal'])
    unt=np.zeros((HH,W));T=20                                                # Inseln haben eine Eisklippe zum Wasser hin
    for k in range(1,T): m=np.roll(boden,k,0)&~boden&raum&(unt==0);unt[m]=k
    m=unt>0;rp=np.random.RandomState(62);sp=nd.zoom(rp.rand(HH//20+3,W//6+3),(20,6),order=1)[:HH,:W];q=(unt/T)[...,None];f=(np.array(F_['wand1'])*(1-q)+np.array(F_['wand2'])*q)*(.8+.36*sp)[...,None];B[m]=f[m];B[(unt>0)&(unt<3)]=np.array(F_['licht']);B[(unt>=T-2)]=(12,40,84)
    WH=K_.get('wandhoehe',34);wa=np.zeros((HH,W))                            # Wand oberhalb des Bodens: hohe Eisflaeche mit Zapfen
    for k in range(1,WH): m=np.roll(raum,-k,0)&~raum&(wa==0);m[-k:]=0;wa[m]=k
    m=wa>0;q=(wa/WH)[...,None];f=(np.array(F_['wand2'])*(1-q)+np.array(F_['wand1'])*q)*(.78+.42*nd.zoom(rp.rand(HH//40+3,W//7+3),(40,7),order=1)[:HH,:W])[...,None];B[m]=f[m];ob=(wa>=WH-6+5*np.sin(x/7.)*rausch(12,63))&m;B[ob]=np.array(F_['licht']);B[(wa>0)&(wa<3)]=np.array(F_['berg2'])*.7;b_=nd.gaussian_filter((np.roll(~raum,12,0)&raum).astype(float),4)*boden;misch(b_*.5,np.array(F_['tal'])*.72)
    ra=~raum&nd.binary_dilation(raum,iterations=4)&(wa==0);B[ra]=np.array(F_['licht'])*.96;r2=~raum&nd.binary_dilation(raum,iterations=6)&(wa==0)&~ra;B[r2]=B[r2]*.6
else: kn=boden&~nd.binary_erosion(boden,iterations=3);B[kn]=(250,255,255);kn=boden&~nd.binary_erosion(boden,iterations=6)&~kn;B[kn]=B[kn]*.6+np.array([190,130,250])*.4
# ---------- Bruecken, Rillen ----------
for j in range(h):
    for i in range(w):
        if Z[j][i]!='B': continue
        X,Y=i*32,j*32
        if K_.get('rillen'): B[Y+2:Y+30,X+2:X+30]=np.array([132,112,190]);B[Y+2:Y+6,X+2:X+30]=(84,66,146);B[Y+2:Y+30,X+2:X+5]=(98,80,160);B[Y+28:Y+30,X+2:X+30]=(226,216,250);continue
        quer=fa(j,i-1)=='B' or fa(j,i+1)=='B' or fa(j,i-1) in '_^,';l_=np.arange(32)+(X if quer else Y);rf=np.random.RandomState(9).rand(500);f=np.array([196,226,244])*(.86+.18*rf[(l_//11+i*3+j*7)%500])[:,None]*np.where(l_%11<1,.62,np.where(l_%11<3,1.08,1.))[:,None];f=np.repeat(f[None] if quer else f[:,None],32,0 if quer else 1)
        a_,e_=(3,29) if quer else (0,32);B[Y+a_:Y+e_,X:X+32]=f[a_:e_]
        if quer: B[Y+1:Y+4,X:X+32]=(250,254,255);B[Y+29:Y+36,X:X+32]=(74,140,196);B[Y+36:Y+44,X:X+32]*=.6
        else: B[Y:Y+32,X:X+3]=(250,254,255);B[Y:Y+32,X+29:X+32]=(110,170,214)
# ---------- Flusslinie: Schmelzwasserrinne mit Schneewall ----------
if K_.get('strom'):
    ST={tuple(map(int,q.split(','))):v for q,v in K_['strom'].items()};im=Image.new('L',(W*2,HH*2));d=ImageDraw.Draw(im);vx=np.zeros((HH,W));vy=np.zeros((HH,W))
    for (i,j),(a,b) in ST.items(): d.line((i*64+32,j*64+32,(i+a)*64+32,(j+b)*64+32),fill=255,width=44);[d.ellipse((p*64+10,q*64+10,p*64+54,q*64+54),fill=255) for p,q in((i,j),(i+a,j+b))];s_=np.s_[j*32:j*32+32,i*32:i*32+32];vx[s_]=a;vy[s_]=b
    m=np.array(im.resize((W,HH),Image.BOX)).astype(float)/255;m=nd.gaussian_filter(m,4)>.5;dR=nd.distance_transform_edt(m);wl=nd.binary_dilation(m,iterations=5)&~m&raum;s=nd.gaussian_filter(m.astype(float),6);misch(.4*s*boden*(1-m),F_['tal']);B[wl]=(248,253,255);t=np.clip(dR/11,0,1)[...,None];B[m]=(np.array([44,122,190])*(1-t)+np.array([104,196,236])*t)[m];ob=m&~np.roll(m,5,0);B[ob]=B[ob]*.62
    vx=nd.gaussian_filter(vx,7);vy=nd.gaussian_filter(vy,7);l=np.hypot(vx,vy)+1e-6;vx/=l;vy/=l;nz=nd.maximum_filter((np.random.RandomState(50).rand(HH,W)>.993).astype(float),2);li=np.zeros((HH,W))
    for k in range(20): li=np.maximum(li,nz[np.clip((y+vy*k).astype(int),0,HH-1),np.clip((x+vx*k).astype(int),0,W-1)]*(1-k/20))
    misch(li*m*(dR>3)*.8,(236,252,255))
    for (i,j) in {(i+a,j+b) for (i,j),(a,b) in ST.items()}-set(ST):          # Haltestellen: runde Schneeplatten, hier steigt man aus
        d_=np.hypot((x-i*32-16)/18.,(y-j*32-17)/13.);q=(d_<1)&raum;B[q]=(246,250,255);q=(d_<1)&(d_>.72)&raum;B[q]=(176,206,238);q=(np.hypot((x-i*32-16)/18.,(y-j*32-20)/13.)<1)&(d_>=1)&raum;B[q]=(96,140,196)
if K_.get('rosette'):                                                        # Eiskathedrale: eingelegte Ringe und Strahlen um die Rillen
    cx,cy=[v*32 for v in K_['rosette']];d_=np.hypot(x-cx,(y-cy)*1.12);an=np.arctan2(y-cy,x-cx)
    for q in(118,150,226,258): e=np.abs(d_-q)<1.6;B[e&boden]=B[e&boden]*.45+np.array([150,128,206])*.55
    e=(np.abs(np.sin(an*8))<2.2/np.maximum(d_,30))&(d_>150)&(d_<226)&boden;B[e]=B[e]*.5+np.array([150,128,206])*.5;q=(d_>118)&(d_<150)&boden;B[q]=B[q]*.86+np.array([176,150,232])*.14
bi=Image.fromarray(B.clip(0,255).astype(np.uint8)).convert('RGBA')
LICHT=dict(k_kristall=(.5,74,(20,70,84)),k_kristall2=(.5,74,(20,70,84)),k_blume=(.5,40,(20,60,34)),k_schale=(.6,110,(110,76,24)),p_laterne=(.75,110,(100,68,24)),t_echo=(.5,80,(70,48,34)),t_halt=(.6,70,(16,66,44)),t_leiter=(.6,80,(60,54,30)))
def ding(n,X,Y,unter=0,f=1,spiegel=0,hell=1,ton=None,schatten=1):
    b=bild(n)
    if spiegel: b=b.transpose(0)
    if abs(f-1)>.03: b=b.resize((max(1,round(b.width*f)),max(1,round(b.height*f))),Image.LANCZOS)
    if hell!=1 or ton: a=np.array(b).astype(float);a[...,:3]*=np.array(ton or (1,1,1))*hell;b=Image.fromarray(a.clip(0,255).astype(np.uint8))
    D.append((Y+unter,b,int(X-b.width/2),int(Y-b.height),n if schatten else 'halme'))
    if n in LICHT: a,q,c=LICHT[n];LI.append((X,Y-b.height*a,q*f,c))
LEUTE=[q[:2] for q in json.load(open(sys.argv[3]))] if len(sys.argv)>3 else []
# ---------- Rand: Kristallgruppen und Eissaeulen wachsen aus dem Berg ----------
KT=K_.get('kristallton')
if not NL:
    for j in range(h):
        for i in range(w):
            if Z[j][i]!='|': continue
            unten=fa(j-1,i)!='|';seite=fa(j,i-1)!='|' or fa(j,i+1)!='|';ob=fa(j+1,i)!='|';q=r.random()
            if ob or fa(j-1,i)=='~': continue
            if unten and q<.62: ding(r.choice(['k_kristall','k_kristall2','k_zapfen','p_eis1','p_haufen']),i*32+r.randint(6,26),j*32+r.randint(30,40),f=r.uniform(.5,.78),spiegel=q<.3,ton=KT)
            elif seite and q<.3: ding(r.choice(['k_kristall2','k_zapfen','p_eis1']),i*32+(24 if fa(j,i-1)!='|' else 8),j*32+30,f=r.uniform(.45,.66),ton=KT)
for i,j in K_.get('dorf',[]):                                                # weit unten: Tannen und ein Dorf mit Lichtern
    for _ in range(r.randint(3,6)): ding(r.choice(['p_tanne1','p_tanne4','p_tanne3']),i*32+r.randint(-70,70),j*32+r.randint(-22,26),f=r.uniform(.16,.27),hell=.72,ton=(.8,.92,1.2),schatten=0)
    X,Y=i*32,j*32;b=Image.new('RGBA',(26,20));d=ImageDraw.Draw(b);d.rectangle((4,9,21,18),fill=(74,62,92));d.polygon([(1,11),(13,1),(25,11)],fill=(206,222,246));d.rectangle((7,12,10,15),fill=(255,214,120));d.rectangle((15,12,18,15),fill=(255,214,120))
    if (i*7+int(j))%3: D.append((Y+4,b,int(X-13),int(Y-16),'halme'));LI.append((X,Y-4,34,(110,76,24)))
for n,i,j,*q_ in K_.get('gross',[]): ding(n,i*32,j*32,**(q_[0] if q_ else {}))
LEER={tuple(map(int,q.split(','))) for q in K_.get('leer','').split()}
for j in range(h):
    for i,c in enumerate(Z[j]):
        X,Y=i*32+16,j*32+30;q=r.random()
        if (i,j) in LEER: continue
        if c==',':
            for a,b in((-8,-12),(8,-7),(-2,1)): ding(K_.get('gras','k_gras'),X+a+r.randint(-3,3),Y+b+r.randint(-2,2),f=r.uniform(.6,.84),spiegel=r.random()<.5,ton=KT,schatten=0)
        elif c=='^': ding(r.choice(['k_kristall','k_kristall2','k_zapfen']),X,Y,f=.72,ton=KT)
        elif c=='S': ding('p_schild',X,Y)
        elif c=='_' and q<.05 and not NL: ding('k_gras',X+r.randint(-7,7),Y-r.randint(0,8),f=.5,ton=KT,schatten=0)
        elif c=='_' and q<.075 and not NL and not K_.get('strom'): ding('p_fels2',X,Y,f=.3,ton=KT)
for n,i,j,*f in K_.get('spuren',[]): ding(n,i*32,j*32,unter=3,f=f[0] if f else 1)
sch=Image.new('L',(W,HH));sd=ImageDraw.Draw(sch)
for i,j,look,dr in json.load(open(sys.argv[3])) if len(sys.argv)>3 else []:
    b=Image.open(look).convert('RGBA').crop((48*3*dr,0,48*3*dr+48,56));D.append((j*32+30,b,i*32-8,j*32-26,'figur'));sd.ellipse((i*32+4,j*32+21,i*32+30,j*32+33),fill=130)
for p,X,Y in K_.get('spielbild',[]):                                         # Wesen aus dem laufenden Spiel, nur zur Ansicht
    b=Image.open(U+p).convert('RGBA');D.append((Y+b.height,b,X,Y,'figur'))
for Y,b,X,T,n in D:
    if n=='figur' or 'halme' in n: continue
    yy=T+b.height;sd.ellipse((X+b.width*.1,yy-7-b.width*.03,X+b.width*1.04,yy+5+b.width*.03),fill=110)
sa=np.array(sch.filter(ImageFilter.GaussianBlur(3))).astype(float)/255*(raum if not NL else boden);g=np.array(bi).astype(float);g[...,:3]=g[...,:3]*(1-sa[...,None])+np.array([64,84,150])*sa[...,None];bi=Image.fromarray(g.astype(np.uint8))
for Y,b,X,T,n in sorted(D,key=lambda q:q[0]):
    c=(max(0,-X),max(0,-T));X,T=max(0,X),max(0,T)
    if c[0]<b.width and c[1]<b.height and X<W and T<HH: bi.alpha_composite(b,(X,T),c)
# ---------- Licht ----------
a=np.array(bi)[...,:3].astype(float)*np.array(F_['luft']);hell=np.zeros((HH,W,3))
if K_.get('dunkel'): q=np.clip(nd.gaussian_filter(raum.astype(float),40)*1.2,0,1)[...,None];a*=1-K_['dunkel']*(1-q)
for X,Y,q,c in LI+[tuple(q) for q in K_.get('lichter',[])]: hell+=np.exp(-((x-X)**2+((y-Y)*1.15)**2)/(q*.62)**2)[...,None]*np.array(c)
a+=90*(1-np.exp(-hell/90))*.62
if K_.get('strahlen'):                                                       # Lichtbahnen von oben
    for sx,br,k in K_['strahlen']: q=np.exp(-((x-sx*32-y*k)/br)**2)*np.clip(1.1-y/HH,0,1)*.24;a=a*(1-q[...,None])+np.array([236,240,255])*q[...,None]
rp=np.random.RandomState(8)
for _ in range(W*HH//5600):
    X,Y=rp.randint(3,W-4),rp.randint(3,HH-4);c=np.array([(255,255,255),(170,240,255),(214,200,255)][rp.randint(3)]);a[Y:Y+2,X:X+2]=a[Y:Y+2,X:X+2]*.3+c*.7;a[Y-1:Y+3,X-1:X+3]=a[Y-1:Y+3,X-1:X+3]*.8+c*.2
Image.fromarray(a.clip(0,255).astype(np.uint8)).save(sys.argv[2])
if os.environ.get('LICHTER'): json.dump([dict(x=int(X),y=int(Y),radius=round(q*.62),farbe=[round(v) for v in c]) for X,Y,q,c in LI],open(U+f'karten/{NAME}.licht.json','w'))
