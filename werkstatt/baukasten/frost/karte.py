# karte.py NAME ZIEL [FIGUREN] : setzt eine Karte vom Frostkamm (draussen) auf dem echten Raster zusammen. Nur ein Probebild, nichts davon laeuft im Spiel
import sys,json,random,os
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
from scipy import ndimage as nd
U=os.path.dirname(os.path.abspath(__file__))+'/';NAME=sys.argv[1];K_=json.load(open(U+f'karten/{NAME}.json'));SAAT=K_.get('saat',7)
Z=[''.join(z) for z in json.load(open(U+f'karten/{NAME}.plan.json'))['raster']];h,w=len(Z),len(Z[0]);W,HH=w*32,h*32;r=random.Random(SAAT);y,x=np.mgrid[:HH,:W]
F_=dict(schnee=(226,235,247),tal=(178,198,232),licht=(248,251,255),weg=(188,168,158),wald=(136,158,204),luft=(1.,1.,1.02));F_.update(K_.get('farben',{}))
_b={}
def bild(n):
    if n not in _b: _b[n]=Image.open((U+'../' if '/' in n else U)+n+'.png').convert('RGBA')
    return _b[n]
def rausch(g,s): return nd.zoom(np.random.RandomState(s+SAAT*100).rand(HH//g+3,W//g+3),g,order=3)[:HH,:W].clip(0,1)
fa=lambda j,i:Z[j][i] if 0<=j<h and 0<=i<w else '#'
def feldm(m,weich=12,un=.34):
    m=np.pad(m.astype(float),2,mode='edge');m=nd.gaussian_filter(nd.zoom(m,32,order=0),weich)[64:-64,64:-64];return m+(rausch(16,3)-.5)*un+(rausch(6,4)-.5)*un*.45>.5
G=np.array([list(z) for z in Z]);feld=lambda c,*a:feldm(np.isin(G,list(c)),*a)
def misch(q,farbe):
    global B
    q=np.clip(q,0,1)[...,None];B=B*(1-q)+np.array(farbe,float)*q
NEU=lambda i:next(p for p in (U+f'haeuser/{NAME}/{i}.png',U+f'stadt/{NAME}/{i}.png') if os.path.exists(p)) # neu gemalte Haeuser gehen vor
STADT=[tuple(q) for q in json.load(open(U+f'stadt/{NAME}.json'))] if K_.get('stadt') else []
LEUTE=[q[:2] for q in json.load(open(sys.argv[3]))] if len(sys.argv)>3 else []
# ---------- Schnee: weiche Wehen mit blauen Schatten, vom Wind schraeg gekaemmt ----------
B=np.ones((HH,W,3))*np.array(F_['schnee'],float)
u_=(x*.35+y);we=nd.zoom(np.random.RandomState(31+SAAT).rand(HH//26+4,W//110+4),(26,110),order=3)[:HH,:W].clip(0,1);we=np.roll(we,0);n1=rausch(70,5)
q=np.clip((.6-we)*2.2,0,1)*np.clip((n1-.25)*2,0,1);q=np.round(q*5)/5;q=nd.gaussian_filter(q,1.2);misch(q*.62,F_['tal'])
q=np.clip((we-.62)*4,0,1);q=np.round(q*3)/3;misch(nd.gaussian_filter(q,1.)*.85,F_['licht'])
gy=np.gradient(nd.gaussian_filter(we,3))[0];misch(np.clip(gy*46-.35,0,.5),F_['tal'])                              # Kante jeder Wehe
kor=np.random.RandomState(7).rand(HH//2+1,W//2+1).repeat(2,0).repeat(2,1)[:HH,:W];B[kor>.988]=(255,255,255);k2=(kor<.012);B[k2]=B[k2]*.93
fest=np.isin(G,list('#'));rand=feldm(fest,9,.3)
eisz=np.isin(G,list('%'));
for _ in range(3): eisz|=np.isin(G,list('kT^S.' if NAME=='eisspiegel' else 'k'))&(nd.convolve(eisz.astype(int),np.array([[0,1,0],[1,0,1],[0,1,0]]))>=2)
eis=feldm(eisz,8,.22) if eisz.any() else np.zeros((HH,W),bool)
wasser=feld('~',9,.2) if (G=='~').any() else np.zeros((HH,W),bool);weg=feld('=',9,.3)&~eis&~wasser
PFL=np.zeros((HH,W),bool)
if K_.get('stadt')=='pflaster':                                              # Pflaster, Treppen, Bruecken und Eisflaechen der Stadt bleiben
    pf=np.array(Image.open(U+f'stadt/{NAME}/boden.png').convert('RGBA')).astype(float);q=pf[...,:3];sn=(q.mean(-1)>208)&(q[...,2]>=q[...,0]-2);sn=nd.binary_opening(nd.gaussian_filter(sn.astype(float),2)>.6,iterations=3);sn&=~nd.binary_dilation(nd.zoom(np.isin(G,list('%B')).astype(np.uint8),32,order=0)>0,iterations=16);l_,n_=nd.label(~sn);g_=nd.sum(~sn,l_,range(n_+1));sn|=g_[l_]<5000;PFL=~sn&(pf[...,3]>0);B[PFL]=q[PFL];weg=eis=wasser=np.zeros((HH,W),bool);rand&=~PFL
    s=nd.gaussian_filter(sn.astype(float),1.2);kn=sn&nd.binary_dilation(PFL,iterations=3);B[kn]=B[kn]*.86
# ---------- Weg: festgetretener Schnee mit Erde, Steinchen und Fussspuren, Schneerand darueber ----------
sw=np.array(F_['weg'])*(.9+.13*rausch(34,14)+.1*rausch(6,15)+.06*rausch(2,16))[...,None];q=np.clip((rausch(44,17)-.56)*3,0,.55)[...,None];sw=sw*(1-q)+np.array([222,218,224])*q
s=nd.gaussian_filter(weg.astype(float),7);misch(.3*s*(1-weg),F_['tal']);di=nd.distance_transform_edt(weg);B[weg]=sw[weg]
ob=weg&~np.roll(weg,6,0);B[ob]=B[ob]*.72+np.array([70,70,120])*.12;kn=weg&(di<2.2);B[kn]*=.86;li=~weg&nd.binary_dilation(weg,iterations=4)&~rand&~eis&~wasser;B[li]=np.array(F_['licht'])
b_=Image.fromarray(B.clip(0,255).astype(np.uint8));d=ImageDraw.Draw(b_)
for _ in range(W*HH//1500):
    X,Y=r.randrange(4,W-8),r.randrange(4,HH-8)
    if weg[Y,X] and di[Y,X]>7:
        c=tuple(int(v) for v in B[Y,X]*.8);l_=tuple(int(min(255,v*1.12)) for v in B[Y,X])
        if r.random()<.6: d.ellipse((X,Y,X+3,Y+5),fill=c);d.ellipse((X+6,Y+5,X+9,Y+10),fill=c)
        else: d.ellipse((X,Y,X+5,Y+4),fill=c);d.ellipse((X,Y-1,X+4,Y+2),fill=l_)
def spur(P,art):                                                             # Fahrte im Schnee: hase, fuchs, mensch, schlitten
    for (a,b),(c,e) in zip(P,P[1:]):
        L_=max(1,np.hypot(c-a,e-b)*32);dx,dy=(c-a)*32/L_,(e-b)*32/L_;t=0;s_=1
        while t<L_:
            X,Y=a*32+dx*t,b*32+dy*t;px,py=-dy,dx;f=(138,160,206);s_=-s_
            if not(0<X<W-9 and 0<Y<HH-9) or weg[int(Y),int(X)]: t+=9;continue
            if art=='hase':
                for o in(-3,3): d.ellipse((X+px*o-1,Y+py*o-2,X+px*o+2,Y+py*o+3),fill=f)
                d.ellipse((X-dx*9-1,Y-dy*9-1,X-dx*9+1,Y-dy*9+1),fill=f);t+=24
            elif art=='fuchs': d.ellipse((X+px*2*s_-2,Y+py*2*s_-2,X+px*2*s_+2,Y+py*2*s_+2),fill=f);t+=11
            elif art=='mensch': d.ellipse((X+px*4*s_-2,Y+py*4*s_-3,X+px*4*s_+2,Y+py*4*s_+4),fill=f);t+=13
            else:
                for o in(-7,7): d.ellipse((X+px*o-1,Y+py*o-1,X+px*o+1,Y+py*o+1),fill=(160,180,220))
                t+=2
for art,P in K_.get('faehrten',[]): spur(P,art)
B=np.array(b_).astype(float)
# ---------- Eis: tiefes klares Blau mit Rissen, Schneefahnen und eingefrorenen Fischen ----------
if eis.any():
    dE=nd.distance_transform_edt(eis);t=np.clip(dE/90,0,1);t=np.round((t+(rausch(40,18)-.5)*.3).clip(0,1)*7)/7;C=np.array([[214,240,248],[176,222,240],[142,202,232],[114,180,222],[92,160,210]],float);es=np.dstack([np.interp(t,np.linspace(0,1,5),C[:,i]) for i in range(3)])
    ba=nd.gaussian_filter((np.sin((x+y*.75+rausch(90,19)*70)/47)>.72).astype(float),2.5);es=es*(1-ba[...,None]*.24)+np.array([222,244,252])*ba[...,None]*.24
    rs=np.random.RandomState(33);P=np.c_[rs.rand(max(12,W*HH//19000))*W,rs.rand(max(12,W*HH//19000))*HH]
    from scipy.spatial import cKDTree
    wx=x+(rausch(14,34)-.5)*26;wy=y+(rausch(14,35)-.5)*26;dd=cKDTree(P).query(np.c_[wx.ravel(),wy.ravel()],k=2)[0];ri=(dd[:,1]-dd[:,0]).reshape(HH,W);ri=(ri<1.6)&(rausch(60,36)>.34);es[ri]=es[ri]*.35+np.array([232,248,255])*.65;r2=np.roll(ri,2,0)&~ri;es[r2]*=.8
    fi=Image.new('L',(W,HH));fd=ImageDraw.Draw(fi)
    for _ in range(W*HH//46000):
        X,Y=r.randrange(20,W-20),r.randrange(20,HH-20)
        if dE[Y,X]>30: s_=r.choice([-1,1]);l_=r.randint(7,13);fd.ellipse((X-l_,Y-4,X+l_,Y+4),fill=255);fd.polygon([(X-s_*l_+s_*2,Y),(X-s_*(l_+7),Y-5),(X-s_*(l_+7),Y+5)],fill=255)
    fi=np.array(fi.filter(ImageFilter.GaussianBlur(1)))/255.;es=es*(1-fi[...,None]*.42)+np.array([26,74,140])*fi[...,None]*.42
    sn=np.clip((nd.zoom(np.random.RandomState(37).rand(HH//22+4,W//90+4),(22,90),order=3)[:HH,:W]-.74)*6,0,1)*(dE>10);es=es*(1-sn[...,None]*.85)+np.array([240,247,255])*sn[...,None]*.85
    B[eis]=es[eis];q=eis&(dE<3);B[q]=(236,248,255);ob=eis&~np.roll(eis,9,0);B[ob]=B[ob]*.5+np.array([92,132,190])*.5;au=~eis&nd.binary_dilation(eis,iterations=5)&~weg;B[au]=(250,253,255)
if wasser.any():
    dW=nd.distance_transform_edt(wasser);t=np.clip(dW/60,0,1);t=np.round((t+(rausch(22,18)-.5)*.2).clip(0,1)*6)/6;C=np.array([[150,214,232],[84,164,210],[54,128,186],[40,100,160],[34,82,140]],float);ws=np.dstack([np.interp(t,np.linspace(0,1,5),C[:,i]) for i in range(3)]);B[wasser]=ws[wasser];st=(nd.zoom(np.random.RandomState(20).rand(HH//3+2,W//26+3),(3,26),order=1)[:HH,:W]>.86)&(y%7<2)&wasser&(dW>8);B[st]=B[st]*.55+np.array([206,236,246])*.45;q=wasser&(dW<3);B[q]=(238,248,255);ob=wasser&~np.roll(wasser,8,0);B[ob]=B[ob]*.6+np.array([60,90,150])*.4
for j in range(h):                                                           # Steg aus Bohlen, leicht verschneit
    for i in range(w):
        if Z[j][i]!='B' or K_.get('stadt')=='pflaster': continue
        X,Y=i*32,j*32;xx=np.arange(X,min(W,X+32));f=np.array([168,124,88])*(.84+.3*np.random.RandomState(5).rand(4000)[(xx//9+j*37)%4000])[None,:,None]*np.where(xx%9<1,.5,np.where(xx%9<3,1.12,1.))[None,:,None]*np.ones((32,1,1));B[Y:Y+32,X:X+32]=f
        if fa(j-1,i)=='~': B[Y:Y+3,X:X+32]=(250,253,255);B[Y+3:Y+5,X:X+32]=(112,78,62)
        if fa(j+1,i)=='~': B[Y+28:Y+32,X:X+32]=(96,66,56);B[Y+32:Y+42,X:X+32]*=.62
        for q in(-1,1):
            if fa(j,i+q)=='~': a_=X if q<0 else X+27;B[Y:Y+32,a_:a_+5]=(112,78,62)
            if fa(j+q,i)=='~' and i%2==0: cy=Y+(4 if q<0 else 30);B[cy-10:cy+4,X+12:X+21]=(70,48,52);B[cy-9:cy+3,X+13:X+20]=(158,116,84);B[cy-12:cy-7,X+11:X+22]=(250,253,255)
# ---------- Rodelbahn: blanke Eisrinne mit Schneewaellen ----------
if K_.get('rinne'):
    P=np.array(K_['rinne'],float)*32;ys=np.arange(int(P[0,1]),int(P[-1,1]));mx=nd.gaussian_filter1d(np.interp(ys,P[:,1],P[:,0]),10);m=np.full((HH,W),999.);m[ys]=np.abs(x[ys]-mx[:,None]);b=19
    q=(m<b+13);B[q]=np.array(F_['licht']);q=(m>=b+6)&(m<b+15);B[q]=B[q]*.8+np.array(F_['tal'])*.2;q=m<b;t=(m/b).clip(0,1);C=np.array([120,200,234])*(1-t[...,None]*.38)+np.array([255,255,255])*(np.abs(t-.35)<.09)[...,None]*.18;B[q]=C[q];q=(m<b)&(m>b-2.5);B[q]=(74,130,186);q=(m<b-4)&(((y+(x-0)*.2)%46)<3)&(kor>.3);B[q]=B[q]*.6+np.array([236,250,255])*.4
    e=(ys[-1]-6-y)[...,None];xe=np.abs(x-mx[-1]);au=np.hypot(xe,(y-ys[-1])*.8)<34;q=np.clip(1-np.hypot(xe,(y-ys[-1])*.9)/40,0,1)*1.6;misch(q,F_['licht'])
# ---------- Unter dem Wald: blauer Schattenschnee ----------
rd=nd.gaussian_filter(rand.astype(float),12);misch(.42*rd*(1-rand)*~PFL,F_['tal']);B[rand]=(np.array(F_['wald'])*(.8+.3*rausch(12,23))[...,None])[rand]
bi=Image.fromarray(B.clip(0,255).astype(np.uint8)).convert('RGBA');D=[];LI=[]
# ---------- Felskanten: durchgehender Hang mit Schneelippe, Eiszapfen und Schatten ----------
KANTE=np.zeros((HH,W),bool)
if (G=='L').any() and not STADT or K_.get('kanten'):
    lab,n=nd.label(G=='L',np.ones((3,3)));a=np.array(bi).astype(float);rs=np.random.RandomState(51)
    for k in range(1,n+1):
        js,is_=np.where(lab==k);i0,i1=is_.min(),is_.max();ro=np.array([js[is_==i].mean() if (is_==i).any() else np.nan for i in range(i0,i1+1)]);an=np.array([(is_==i).any() for i in range(i0,i1+1)]);ro=np.interp(np.arange(len(ro)),np.where(an)[0],ro[an]);xs=np.arange(i0*32,i1*32+32);m_=np.interp(xs,np.arange(i0,i1+1)*32+16,ro)*32+16;m_=nd.gaussian_filter1d(m_,9);zi=np.repeat(an,32)
        ende=np.minimum(xs-xs[0],xs[-1]-xs);sp=np.minimum(1,.35+ende/40.);n_=nd.gaussian_filter1d(rs.rand(len(xs))-.5,7)*26;n2=nd.gaussian_filter1d(rs.rand(len(xs))-.5,2)*9;zap=(nd.gaussian_filter1d(rs.rand(len(xs)),1.5)-.5).clip(0)*70
        for X,m,z_,s_,o,p,za in zip(xs,m_,zi,sp,n_,n2,zap):
            if not z_ or not 0<=X<W: continue
            T=int(m-15*s_+o);U_=int(m+15*s_+o*.6);Li=int(8+5*s_+p+za*.4);T=max(0,T);U_=min(HH-1,U_)
            for Y in range(T,U_): f=(Y-T)/max(1,U_-T);sch=int((X+np.sin(Y*.21)*3)//13)+int((Y-T)//11)*7;v=.8+.32*((sch*7919)%13)/13;fu=((X+int(np.sin(Y*.21)*3))%13==0) or ((Y-T)%11==0);a[Y,X,:3]=np.array([138,150,186])*v*(1.08-.42*f)*(.66 if fu else 1)
            a[T:T+Li,X,:3]=(250,253,255);a[T+Li-2:T+Li,X,:3]=(176,200,236);a[T:T+1,X,:3]=(214,226,244);a[U_-1:U_+1,X,:3]=(66,72,106);e=min(HH,U_+10);a[U_+1:e,X,:3]=a[U_+1:e,X,:3]*.74+np.array([90,110,170])*.2;KANTE[T:U_,X]=1
    bi=Image.fromarray(a.clip(0,255).astype(np.uint8));dr=ImageDraw.Draw(bi)
    for j in range(h):                                                       # Holztreppe dort, wo der Weg durch die Kante fuehrt
        for i in range(w):
            if Z[j][i] in '=.:' and fa(j,i-1)=='L' or Z[j][i]=='=' and fa(j,i+1)=='L' and fa(j,i-1) not in 'L=':
                b=1
                while fa(j,i+b)=='=' : b+=1
                if Z[j][i]!='=' or b>3: continue
                X0,X1=i*32+2,(i+b)*32-3
                for s_ in range(5):
                    Y=j*32-1+s_*7;dr.rounded_rectangle((X0,Y,X1,Y+7),2,fill=(94,66,56));dr.rounded_rectangle((X0+1,Y,X1-1,Y+4),2,fill=(178,132,92));dr.line((X0+2,Y,X1-2,Y),fill=(236,240,250));dr.line((X0+3,Y+4,X1-3,Y+4),fill=(140,100,72))
                for X in(X0-3,X1-2): dr.rounded_rectangle((X,j*32-8,X+6,j*32+33),2,fill=(112,80,62),outline=(52,38,44));dr.ellipse((X-2,j*32-12,X+8,j*32-5),fill=(250,253,255),outline=(160,180,220))
def ding(n,X,Y,unter=0,f=1,spiegel=0,hell=1,ton=None,flach=0,schatten=1):
    b=bild(n)
    if spiegel: b=b.transpose(0)
    if abs(f-1)>.03: b=b.resize((max(1,round(b.width*f)),max(1,round(b.height*f))),Image.LANCZOS)
    if n=='p_haufen': b=b.resize((b.width,max(6,round(b.height*.62))),Image.LANCZOS)
    if hell!=1 or ton: a=np.array(b).astype(float);bu=(np.ptp(a[...,:3],-1)>60)[...,None] if 'p_eis' in n else 1;a[...,:3]*=np.where(bu,np.array(ton or (1,1,1)),1)*hell;b=Image.fromarray(a.clip(0,255).astype(np.uint8))
    D.append((-1 if flach else Y+unter,b,int(X-b.width/2),int(Y-b.height),n if schatten else 'halme'))
    if n in('p_laterne','h_koenig','s_hohl','k_kristall'): LI.append((X,Y-b.height*(.75 if n=='p_laterne' else .5),dict(p_laterne=80,h_koenig=150,s_hohl=60,k_kristall=70)[n],(26,44,60) if n=='k_kristall' else (84,58,20)))
# ---------- Rand: verschneiter Wald, Felsnadeln oder Gletschereis, in Gruppen gemischt ----------
fm=fest;tief=nd.distance_transform_edt(np.pad(fm,3,mode='edge'))[3:-3,3:-3];art=rausch(120,21);art2=rausch(60,22)
WALD=K_.get('rand',[[.34,['p_tanne1','p_tanne4']],[.44,['p_laerche','p_laerche2']],[.6,['p_tanne2','p_tanne1']],[.68,['p_zacken','p_zacken2']],[1.6,['p_tanne3','p_tanne1','p_tanne4']]]);KLEIN=K_.get('klein',['p_busch','p_fels2','p_fels1','p_haufen','p_fels3','p_tanne3']);DICHT=K_.get('dicht',.86)
HAUS=[]
for q in STADT:
    if not isinstance(q[0],str) and q[3]>=0:
        b=Image.open(U+f'stadt/{NAME}/{q[0]}.png');HAUS.append((q[1]/32,q[2]/32,(q[1]+b.width)/32,(q[2]+b.height)/32)) if b.width>60 and b.height>60 else None
beet=lambda X,Y,b,h_:any(X-b/2<c_*32 and X+b/2>a_*32 and Y-h_<d_*32 and Y>b_*32 for a_,b_,c_,d_ in K_.get('beete',[])) or any(X-b/2<c_*32 and X+b/2>a_*32 and Y>d_*32-6 and Y-h_<d_*32-12 for a_,b_,c_,d_ in HAUS)      # hinter einem Haus darf ein Baum stehen, davor nicht
def frei_(j,i):
    FR=lambda i:next((q_ for q_ in range(1,8) if fa(j-q_,i)!='#'),9);f=min(FR(i),FR(i-1)+1,FR(i+1)+1)
    for a_,b_ in LEUTE: f=min(f,j-b_) if abs(a_-i)<3 and 0<j-b_<7 else f
    return f
for j in range(h):
    for i in range(w):
        if not fm[j,i]: continue
        q=r.random();X,Y=i*32+r.randint(4,28),j*32+30+r.randint(-9,5);frei=frei_(j,i);v=art[min(HH-1,j*32+16),min(W-1,i*32+16)]+r.uniform(-.1,.1);n=r.choice(next(n_ for g_,n_ in WALD if v<g_))
        innen=tief[j,i]>2.4 and (i+j)%2 and r.random()<.5
        if innen or q>DICHT: ding(r.choice(['p_haufen','p_fels2','p_haufen','p_busch']),X,Y,f=r.uniform(.7,1.),hell=.92) if r.random()<.5 else None;continue
        f=r.uniform(.76,1.02)*K_.get('groesse',1);H_=bild(n).height
        if frei==1: n=r.choice(KLEIN);f=min(r.uniform(.62,.85),34/bild(n).height)
        elif frei<9: f=min(f,(frei-.25)*32/H_)
        if frei>1 and f<.48: n=r.choice(['p_tanne3','p_busch','p_fels1','p_fels3']);f=min(.95,(frei-.3)*32/bild(n).height)
        b_=bild(n).width*f
        if b_>54: X=min(X,i*32+16) if fa(j,i+1)!='#' else X;X=max(X,i*32+16) if fa(j,i-1)!='#' else X
        if beet(X,Y,b_,bild(n).height*f): n=r.choice(KLEIN);f=r.uniform(.42,.6);X=i*32+r.randint(10,22);Y=j*32+30+r.randint(-4,2)
        if beet(X,Y,26,18): continue
        if n=='p_eis2' or n=='p_eis3':
            f*=r.choice([.62,.8,1,1.12]) if frei>5 else 1;t=max(0,tief[j,i]-1);c=r.choice([(1.1,1.02,.96),(1.35,1.06,.93),(1.7,1.14,.94),(1.2,1.,.92)]);ding(n,X,Y,f=f,spiegel=r.random()<.5,hell=1.03-.03*min(4,t),ton=c)
            if r.random()<.45 and frei>1: ding(r.choice(['p_haufen','p_eis1','p_fels2']),X+r.randint(-14,14),Y+3,f=r.uniform(.5,.75))
            continue
        t=max(0,tief[j,i]-1);ding(n,X,Y,f=f,spiegel=r.random()<.5,hell=max(.86,1.02-.035*t),ton=(1-.02*min(4,t),1,1.03))
        if fa(j+1,i) in '.,*' and r.random()<.42 and not beet(i*32+16,j*32+40,30,24): ding(r.choice(['p_haufen','p_gras','p_fels2','p_busch','p_gras2']),i*32+r.randint(4,28),j*32+r.randint(34,39),unter=1,f=r.uniform(.45,.62),spiegel=r.random()<.5)
for n,i,j,*q_ in K_.get('gross',[]): ding(n,i*32,j*32,**(q_[0] if q_ else {}))
for q in STADT:                                                              # Haeuser und Sachen der Stadt aus dem laufenden Spiel, dazu neue Baeume an den alten Plaetzen
    if isinstance(q[0],str): n,X,Y=q;ding(n,X,Y-2,f=dict(p_busch=.62,p_fels1=.62,p_fels2=.8).get(n,.8),spiegel=(X//32)%2)
    else: D.append((q[3],Image.open(NEU(q[0])).convert('RGBA'),int(q[1]),int(q[2]),'haus'))
# ---------- Buehne: Bretterboden ----------
if K_.get('buehne'):
    a_,b_,c_,d_=[round(v*32) for v in K_['buehne']];b=Image.new('RGBA',(c_-a_,d_-b_+26));d=ImageDraw.Draw(b);H_=d_-b_
    for k in range(0,H_,11):
        X=-r.randint(0,60)
        while X<b.width: l_=r.randint(60,120);c=r.choice([(176,122,78),(164,112,70),(188,134,88),(156,104,66)]);d.rectangle((X,k,X+l_,k+10),fill=c,outline=(98,62,46));d.line((X+2,k+1,X+l_-2,k+1),fill=tuple(v+20 for v in c));X+=l_
    for X in range(0,b.width,16): d.rectangle((X,H_,X+15,H_+22),fill=(122,78,58) if (X//16)%2 else (108,68,52),outline=(58,36,38))
    d.rectangle((0,H_,b.width,H_+4),fill=(208,156,104),outline=(82,52,42));d.rectangle((0,0,b.width-1,b.height-1),outline=(58,36,38));x0_=round(b.width/2);d.ellipse((x0_-26,24,x0_+26,48),fill=(150,164,186),outline=(74,60,70));d.ellipse((x0_-22,24,x0_+22,43),fill=(206,220,236));d.arc((x0_-14,28,x0_+14,40),0,360,fill=(140,156,186));D.append((-1,b,a_,b_,'halme'));[ding('b_lampen',a_+k,d_+4,unter=1,f=.8,schatten=0) for k in(40,100,b.width-100,b.width-40)]
# ---------- Kleinteile aus dem Raster ----------
LEER={tuple(map(int,q.split(','))) for q in K_.get('leer','').split()}
for j in range(h):
    for i,c in enumerate(Z[j]):
        X,Y=i*32+16,j*32+30;q=r.random()
        if (i,j) in LEER or(STADT and c not in',.*'): continue
        if STADT and any(a_<=i+.5<=c_ and b_<=j+.5<=d_ for a_,b_,c_,d_ in HAUS): continue
        if c==',':
            rd_=any(fa(j+p,i+s_) not in ',*#T' for p,s_ in((0,1),(0,-1),(1,0),(-1,0)))
            for a,b in((-8,-13),(8,-8),(-3,1)):
                if rd_ and r.random()<.3: continue
                n='p_gras2' if art2[min(HH-1,Y),min(W-1,X)]>K_.get('heide',.62) else 'p_gras';ding(n,X+a+r.randint(-3,3),Y+b+r.randint(-2,2),f=r.uniform(.86,1.1)*(.86 if rd_ else 1),spiegel=r.random()<.5,schatten=0)
        elif c=='u': ding('p_busch',X,Y,f=.6,spiegel=q<.5)
        elif c=='^': ding('p_fels3' if q<.5 else 'p_fels1',X,Y,f=.62,spiegel=q<.25)
        elif c=='k' and eisz[j,i] and not STADT: ding(r.choice(['w_welle','w_welle','w_welle2']),X,Y,f=r.uniform(.88,1.),hell=r.uniform(.94,1.04))
        elif c=='k': ding(r.choice(['p_fels2','p_haufen','p_stumpf']),X,Y,f=.72)
        elif c=='q': ding('p_stumpf',X,Y,f=.8)
        elif c=='S': ding('p_schild',X,Y)
        elif c=='n': ding(K_.get('bank','p_bank'),X,Y,f=.74)
        elif c=='.' and not eisz[j,i] and q<.07: ding(r.choice(['p_gras','p_gras2']),X+r.randint(-8,8),Y-r.randint(0,8),f=r.uniform(.55,.75),schatten=0)
        elif c=='.' and not eisz[j,i] and q<.1: ding('p_fels2',X+r.randint(-6,6),Y,f=.36)
        elif c=='.' and not eisz[j,i] and q<.15: ding('p_haufen',X,Y,f=r.uniform(.4,.6),schatten=0)
for n,i,j,*f in K_.get('spuren',[]): ding(n,i*32,j*32,unter=3,f=f[0] if f else 1)
# ---------- Schatten, Figuren, Reihenfolge ----------
sch=Image.new('L',(W,HH));sd=ImageDraw.Draw(sch)
for i,j,look,dr in json.load(open(sys.argv[3])) if len(sys.argv)>3 else []:
    b=Image.open(look).convert('RGBA').crop((48*3*dr,0,48*3*dr+48,56));D.append((j*32+30,b,i*32-8,j*32-26,'figur'));sd.ellipse((i*32+4,j*32+21,i*32+30,j*32+33),fill=130)
for Y,b,X,T,n in D:
    if n in('figur','haus') or 'halme' in n: continue
    yy=T+b.height;sd.ellipse((X+b.width*.1,yy-7-b.width*.03,X+b.width*1.04,yy+5+b.width*.03),fill=120)
sa=np.array(sch.filter(ImageFilter.GaussianBlur(3))).astype(float)/255;g=np.array(bi).astype(float);g[...,:3]=g[...,:3]*(1-sa[...,None])+np.array([92,108,168])*sa[...,None];bi=Image.fromarray(g.astype(np.uint8))
for Y,b,X,T,n in sorted(D,key=lambda q:q[0]):
    c=(max(0,-X),max(0,-T));X,T=max(0,X),max(0,T)
    if c[0]<b.width and c[1]<b.height and X<W and T<HH: bi.alpha_composite(b,(X,T),c)
# ---------- Licht und Wetter ----------
a=np.array(bi)[...,:3].astype(float);wo=nd.gaussian_filter(np.clip((rausch(210,44)-.58)*4,0,1),14)[...,None]*K_.get('wolken',.14);a=a*(1-wo)+a*np.array([.74,.82,1.])*wo;a*=np.array(F_['luft'])
for X,Y,q,c in LI+[tuple(q) for q in K_.get('lichter',[])]: a+=np.exp(-((x-X)**2+((y-Y)*1.15)**2)/(q*.6)**2)[...,None]*np.array(c)*.6
rw=np.random.RandomState(61)
for art_,y0,y1 in K_.get('wetter',[]):                                       # [art, von Zeile, bis Zeile]
    ein=np.clip(np.minimum(y/32-y0,y1-y/32)/1.2,0,1);n=int((y1-y0)*32*W)
    if art_=='sonne': a=a*(1-ein[...,None]*.5)+(a*np.array([1.08,1.03,.88])+np.array([10,6,0]))*ein[...,None]*.5
    if art_=='nebel': q=nd.gaussian_filter(np.clip(nd.zoom(rw.rand(HH//40+4,W//150+4),(40,150),order=3)[:HH,:W]*1.5-.3,0,1),6)*ein*.62;a=a*(1-q[...,None])+np.array([232,238,248])*q[...,None]
    im=Image.fromarray(a.clip(0,255).astype(np.uint8));d=ImageDraw.Draw(im,'RGBA')
    for _ in range(n//{'schnee':900,'hagel':1500,'wind':3600,'hoch':1100,'daune':3800}.get(art_,10**9)):
        X,Y=rw.randint(2,W-2),int(rw.uniform(y0+.4,y1-.4)*32);s=rw.randint(1,3)
        if art_=='schnee': d.ellipse((X-s,Y-s,X+s,Y+s),fill=(255,255,255,230),outline=(170,190,228,150))
        if art_=='hagel': d.ellipse((X-2,Y-2,X+2,Y+2),fill=(236,246,255,255),outline=(110,136,186,255));d.line((X+2,Y-12,X+1,Y-4),fill=(255,255,255,150))
        if art_=='wind': l_=rw.randint(30,90);d.line([(X+k,Y+3*np.sin(k/16.)) for k in range(0,l_,4)],fill=(255,255,255,190),width=2)
        if art_=='hoch': d.ellipse((X-s,Y-s,X+s,Y+s),fill=(255,255,255,235),outline=(160,180,224,160));d.line((X,Y+s+2,X,Y+s+9),fill=(255,255,255,110))
        if art_=='daune': d.arc((X-5,Y-3,X+5,Y+5),180,360,fill=(255,255,255,255),width=3);d.line((X-4,Y+3,X+5,Y-2),fill=(180,196,226,220))
    a=np.array(im).astype(float)
Image.fromarray(a.clip(0,255).astype(np.uint8)).save(sys.argv[2])
