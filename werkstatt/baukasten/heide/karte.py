# karte.py NAME ZIEL [FIGUREN] : setzt eine Karte der Goldheide auf dem echten Raster zusammen. Nur ein Probebild, nichts davon laeuft im Spiel
import sys,json,random,os
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
from scipy import ndimage as nd
U=os.path.dirname(os.path.abspath(__file__))+'/';NAME=sys.argv[1];K_=json.load(open(U+f'karten/{NAME}.json'));SAAT=K_.get('saat',7)
Z=[''.join(z) for z in json.load(open(U+f'karten/{NAME}.plan.json'))['raster']];h,w=len(Z),len(Z[0]);W,HH=w*32,h*32;r=random.Random(SAAT);y,x=np.mgrid[:HH,:W]
F_=dict(wiese=(158,166,74),gold=(196,172,84),gruen=(112,146,66),weg=(214,182,126),erde=(112,84,52),acker=(150,110,62),luft=(1.03,1.,.93));F_.update(K_.get('farben',{}))
_b={}
def bild(n):
    if n not in _b: _b[n]=Image.open((U+'../' if '/' in n else U)+n+'.png').convert('RGBA')
    return _b[n]
def rausch(g,s): return nd.zoom(np.random.RandomState(s+SAAT*100).rand(HH//g+3,W//g+3),g,order=3)[:HH,:W].clip(0,1)
def kachel(n,farbe,kraft=1.):
    t=np.array(bild(n))[...,:3].astype(float);l=t.mean(-1);l=l/l.mean();t=np.array(farbe,float)*(1+(l[...,None]-1)*kraft);return np.tile(t,(HH//t.shape[0]+1,W//t.shape[1]+1,1))[:HH,:W]
fa=lambda j,i:Z[j][i] if 0<=j<h and 0<=i<w else '#'
def feld(zeichen,weich=12,un=.34):
    m=np.pad(np.array([[c in zeichen for c in z] for z in Z],float),2,mode='edge');m=nd.gaussian_filter(nd.zoom(m,32,order=0),weich)[64:-64,64:-64];return m+(rausch(16,3)-.5)*un+(rausch(6,4)-.5)*un*.45>.5
def misch(q,farbe):
    global B
    q=np.clip(q,0,1)[...,None];B=B*(1-q)+np.array(farbe)*q
RAND=K_.get('rand','korn')
# ---------- Boden: trockene Sommerwiese mit goldenen und gruenen Flecken ----------
B=kachel('stufen/gras',F_['wiese'],1.05);g2=kachel('stufen/gras',F_['gold'],.95);g3=kachel('stufen/gras2',F_['gruen'],.75)
for g,gr,s,un in((g2,120,5,.5),(g3,74,8,.6)): q=np.clip((rausch(gr,s)-un)*5,0,1)[...,None]*.85;B=B*(1-q)+g*q
B*=(1+(rausch(150,6)-.5)*.2)[...,None]
rand=feld('#',9,.3) if RAND!='nest' else feld('#',12,.1)&~feld('=',7,.1);wasser=feld('~',7,.06) if any('~' in z for z in Z) else np.zeros((HH,W),bool);weg=feld('=',9,.3)&~wasser
if K_.get('ackerboden'): q=np.clip(rausch(60,71)*2.2-.3,0,1)*.8*(~weg);ac=np.array(F_['acker'])*(.86+.2*(np.sin((y+x*.22+rausch(40,72)*40)/4.2)>0)[...,None])*(.92+.16*rausch(5,73)[...,None]);B=B*(1-q[...,None])+ac*q[...,None]
sw=np.array(F_['weg'])*(.9+.13*rausch(34,14)+.1*rausch(5,15)+.06*rausch(2,16))[...,None];t=kachel('moor/weg',(1,1,1),.16);sw*=t
NEU=lambda i:next(p for p in (U+f'haeuser/{NAME}/{i}.png',U+f'stadt/{NAME}/{i}.png') if os.path.exists(p)) # neu gemalte Haeuser gehen vor
STADT=[tuple(q) for q in json.load(open(U+f'stadt/{NAME}.json'))] if K_.get('stadt') else []
if K_.get('stadt')=='pflaster':                                              # Pflaster, Bruecken und Uferkanten der Stadt bleiben, nur das Gras darunter ist neu
    pf=np.array(Image.open(U+f'stadt/{NAME}/boden.png').convert('RGBA')).astype(float);wasser=pf[...,3]<128;q=pf[...,:3];gr=(np.minimum(q[...,0],q[...,1])-q[...,2]>58)&(q[...,0]-q[...,1]<46);gr=nd.gaussian_filter(gr.astype(float),2.4)>.6;gr=nd.binary_opening(gr,iterations=4)
    ol=nd.gaussian_filter(q.mean(-1),2);sh=np.clip(ol/np.maximum(1,nd.maximum_filter(nd.gaussian_filter(q.mean(-1),6),41)),.55,1);B=np.where(gr[...,None],B*(.35+.65*sh)[...,None],q);weg=np.zeros((HH,W),bool);PFL=~gr;kg=gr&nd.binary_dilation(~gr,iterations=3);B[kg]*=.82
s=nd.gaussian_filter(weg.astype(float),6);B*=(1-.26*s*(1-weg))[...,None];di=nd.distance_transform_edt(weg);B[weg]=sw[weg];misch(np.clip(di/14-.3,0,1)*weg*.35,np.array(F_['weg'])*1.09)
kn=weg&~nd.binary_erosion(weg,iterations=2);B[kn]*=.8;ueb=nd.binary_dilation(~weg&~wasser&~rand,iterations=5)&weg&(rausch(4,17)>.6);B[ueb]=np.array(F_['wiese'])*.92
if K_.get('stroh',1):                                                        # einzelne Halme auf dem Weg
    b_=Image.fromarray(B.clip(0,255).astype(np.uint8));d=ImageDraw.Draw(b_)
    for _ in range(W*HH//2600):
        X,Y=r.randrange(W),r.randrange(HH)
        if weg[Y,X] or r.random()<.25: a=r.uniform(-.9,.9);l_=r.randint(4,8);c=r.choice([(240,210,130),(226,186,96),(168,126,66)]);d.line((X,Y,X+l_*np.cos(a),Y+l_*np.sin(a)*.7),fill=c)
    B=np.array(b_).astype(float)
# ---------- Kanal: ruhiges gruenblaues Wasser zwischen Steinkanten ----------
if wasser.any():
    d=nd.distance_transform_edt(wasser);t=np.clip(d/64,0,1);t=np.round((t+(rausch(22,18)-.5)*.16).clip(0,1)*7)/7;C=np.array([[116,186,170],[70,150,156],[48,122,142],[38,102,128],[32,88,116]],float);ws=np.dstack([np.interp(t,np.linspace(0,1,5),C[:,i]) for i in range(3)]);ws*=(1+(rausch(48,19)-.5)*.16)[...,None];B[wasser]=ws[wasser]
    st=(nd.zoom(np.random.RandomState(20).rand(HH//3+2,W//30+3),(3,30),order=1)[:HH,:W]>.84)&(y%7<2)&wasser&(d>6);B[st]=B[st]*.6+np.array([196,232,214])*.4
    im=Image.fromarray(B.clip(0,255).astype(np.uint8));dr=ImageDraw.Draw(im);ka=lambda j,i:fa(j,i)=='~' and K_.get('stadt')!='pflaster'
    def stein(X,Y,b_,h_):
        c=r.choice([(176,166,150),(158,150,140),(190,178,156),(166,160,146)]);dr.rounded_rectangle((X,Y,X+b_-1,Y+h_-1),4,fill=c,outline=(74,66,62));dr.line((X+3,Y+2,X+b_-5,Y+2),fill=tuple(min(255,v+26) for v in c));dr.line((X+3,Y+h_-3,X+b_-4,Y+h_-3),fill=tuple(v-34 for v in c))
        if r.random()<.35: dr.rectangle((X+3,Y+1,X+3+r.randint(4,9),Y+3),fill=(122,150,66))
    for j in range(h):
        for i in range(w):
            if not ka(j,i): continue
            X,Y=i*32,j*32
            if fa(j-1,i)!='~' and j: 
                dr.rectangle((X,Y+6,X+31,Y+20),fill=(92,84,80));[dr.line((X+q,Y+8,X+q,Y+19),fill=(70,62,62)) for q in(5,21)];dr.line((X,Y+14,X+31,Y+14),fill=(70,62,62));dr.rectangle((X,Y+19,X+31,Y+22),fill=(40,82,100))
                for q in(0,16): stein(X+q,Y-7,16,14)
            if fa(j+1,i)!='~' and j<h-1:
                for q in(0,16): stein(X+q,Y+27,16,13)
            if fa(j,i-1)!='~' and i:
                for q in(0,11,22): stein(X-7,Y+q,13,11)
            if fa(j,i+1)!='~' and i<w-1:
                for q in(0,11,22): stein(X+26,Y+q,13,11)
    B=np.array(im).astype(float)
    dl=nd.distance_transform_edt(~wasser);K_.get('stadt')=='pflaster' or misch(np.clip(1-dl/22,0,1)*(~wasser)*(~weg)*.3*(dl>9),(96,140,66))
# ---------- Unter dem Korn: dunkle Erde, damit die Halme tief stehen ----------
rd=nd.gaussian_filter(rand.astype(float),10);B*=(1-.3*rd*(1-rand))[...,None]
if K_.get('stadt')=='pflaster': rand&=~PFL
if RAND!='nest': B[rand]=(np.array(F_['erde'])*(.6+.3*rausch(9,23))[...,None])[rand]
fm=np.array([[c=='#' for c in z] for z in Z]);tief=nd.distance_transform_edt(np.pad(fm,3,mode='edge'))[3:-3,3:-3];sf=rausch(150,91)
STOP=(tief>=2.8)&np.array([[sf[min(HH-1,j*32+16),min(W-1,i*32+16)]>K_.get('stoppel',.5) for i in range(w)] for j in range(h)])&(RAND in('korn','hecke','mais'))
if STOP.any():                                                               # abgeerntete Felder tief im Korn: Stoppelreihen, Ballen und Garben
    m=nd.gaussian_filter(nd.zoom(np.pad(STOP.astype(float),2,mode='edge'),32,order=0),8)[64:-64,64:-64]>.5;bo=np.array((206,170,92),float)*(.88+.2*rausch(30,92)+.08*rausch(3,93))[...,None];ph=(y+rausch(120,94)*30)%9;bo[ph<3]*=.8;z_=np.random.RandomState(95).rand(HH//4+1,W//3+1).repeat(4,0).repeat(3,1)[:HH,:W];bo[(ph>=3)&(ph<6)&(z_>.45)]*=1.14;bo[(ph>=2)&(ph<4)&(z_>.8)]=(142,104,54);bo=bo*(np.array([.72,.66,.62]) if RAND=='mais' else 1);B[m]=bo[m];sr=nd.gaussian_filter((~m).astype(float),5);B*=(1-.35*sr*m)[...,None]
bi=Image.fromarray(B.clip(0,255).astype(np.uint8)).convert('RGBA');D=[]
def ding(n,X,Y,unter=0,f=1,spiegel=0,hell=1,ton=None,flach=0,schatten=1):
    b=bild(n)
    if spiegel: b=b.transpose(0)
    if abs(f-1)>.03: b=b.resize((max(1,round(b.width*f)),max(1,round(b.height*f))),Image.LANCZOS)
    if hell!=1 or ton: a=np.array(b).astype(float);a[...,:3]*=np.array(ton or (1,1,1))*hell;b=Image.fromarray(a.clip(0,255).astype(np.uint8))
    D.append((-1 if flach else Y+unter,b,int(X-b.width/2),int(Y-b.height),n if schatten else 'halme'))
def halm(X,Y,f=.8):
    n=r.choice(['gruenwirr/halme1','gruenwirr/halme2','gruenwirr/halme3']);b=bild(n);b=b.resize((round(b.width*f),round(b.height*f)),Image.LANCZOS);a=np.array(b).astype(float);l=a[...,:3].mean(-1,keepdims=True)/105;t=r.choice([(150,150,56),(176,152,62),(118,142,58)]);a[...,:3]=np.array(t)*l+np.clip(l-1.1,0,1)*np.array([80,80,50]);D.append((Y,Image.fromarray(a.clip(0,255).astype(np.uint8)),int(X-b.width/2),int(Y-b.height),n))
LEUTE=[q[:2] for q in json.load(open(sys.argv[3]))] if len(sys.argv)>3 else []
# ---------- Nestwand: der ganze Hof liegt in einem riesigen alten Nest aus Aesten ----------
if RAND=='nest':
    cx,cy=K_['nest'];a0=np.array(bi).astype(float);t_=np.where(rand[...,None],np.array((84,60,36))*(.6+.5*rausch(8,80))[...,None],a0[...,:3]);a0[...,:3]=t_;bi=Image.fromarray(a0.clip(0,255).astype(np.uint8));o=Image.new('RGBA',(W*2,HH*2));dr=ImageDraw.Draw(o)
    kan=nd.distance_transform_edt(rand);L_=[]
    for _ in range(W*HH//85): X,Y=r.randrange(W),r.randrange(HH);L_.append((X,Y)) if rand[Y,X] else None
    L_.sort(key=lambda q:-kan[q[1],q[0]]+r.uniform(-26,26))
    for X,Y in L_:
        an=np.arctan2((Y-cy*32)*1.45,X-cx*32);ra=np.hypot((Y-cy*32)*1.45,X-cx*32);l_=r.uniform(40,120)/ra;dv=r.uniform(-.16,.16);k_=min(1,kan[Y,X]/70);c=r.choice([(156,116,68),(134,96,56),(178,138,82),(112,80,50),(206,170,104),(148,120,84)]);c=tuple(int(v*(1.12-.42*k_)) for v in c);br=r.choice([3,5,6,8]);P=[]
        for q in np.linspace(-1,1,9): e=an+q*l_/2*2;rr=ra*(1+dv*q*l_*1.6)+np.sin(q*3+X)*2;P.append((2*(cx*32+np.cos(e)*rr),2*(cy*32+np.sin(e)*rr/1.45)))
        i_=[(min(W-1,max(0,int(p[0]/2))),min(HH-1,max(0,int(p[1]/2)))) for p in P];P=[p for p,q in zip(P,i_) if rand[q[1],q[0]]]
        if len(P)<3: continue
        dr.line([(p[0],p[1]+3) for p in P],fill=(44,30,22,255),width=br+4,joint='curve');dr.line(P,fill=c+(255,),width=br,joint='curve');dr.line([(p[0],p[1]-br*.25) for p in P],fill=tuple(min(255,int(v*1.28)) for v in c)+(255,),width=max(1,br//3))
    bi.alpha_composite(o.resize((W,HH),Image.LANCZOS));tz=[]
    for _ in range(90):
        X,Y=r.randrange(W),r.randrange(HH)
        if rand[Y,X] and kan[Y,X]<60: q=r.random();ding('p_garbe' if q<.0 else r.choice(['p_bl_gelb','p_bl_weiss','p_gerste','p_bl_rosa']),X,Y+8,f=r.uniform(.4,.6))
# ---------- Rand: Korn, Mais, Hecke oder Weiden. Dichte Reihen, dazwischen Baeume in Gruppen ----------
art=rausch(130,21);hoehe=rausch(90,22);gelb=rausch(64,24)
MASSE=0;BAUM=K_.get('baeume',[[.34,'p_pappel'],[.5,'p_apfel'],[.66,'p_linde'],[1.3,'p_eiche']]);BD=K_.get('baumdichte',.3)
def frei_(j,i):
    FR=lambda i:next((q_ for q_ in range(1,8) if fa(j-q_,i)!='#'),9);f=min(FR(i),FR(i-1)+2,FR(i+1)+2)
    for a_,b_ in LEUTE: f=min(f,j-b_) if abs(a_-i)<3 and 0<j-b_<7 else f
    return f
HAUS=[]
for q in STADT:
    if not isinstance(q[0],str) and q[3]>=0:
        b=Image.open(U+f'stadt/{NAME}/{q[0]}.png');HAUS.append((q[1]/32,q[2]/32,(q[1]+b.width)/32,(q[2]+b.height)/32)) if b.width>60 and b.height>60 else None
beet=lambda X,Y,b,h_:any(X-b/2<c_*32 and X+b/2>a_*32 and Y-h_<d_*32 and Y>b_*32 for a_,b_,c_,d_ in K_.get('beete',[])+HAUS)
def masse(j,i,frei,was=RAND):
    if j<h and STOP[j,i]:
        q=r.random()
        if RAND=='mais':
            if q<.5: ding('p_kuerbis',i*32+r.randint(8,24),j*32+26,f=r.uniform(.6,.95),spiegel=q<.25)
            elif q<.7: ding('p_sonne',i*32+16,j*32+28,f=r.uniform(.75,.95),spiegel=q<.6)
            return
        if q<.16: ding('p_ballen',i*32+16,j*32+26,f=r.uniform(.8,.95),spiegel=q<.08)
        elif q<.3: ding('p_garbe',i*32+r.randint(8,24),j*32+26,f=r.uniform(.75,.9),spiegel=q<.23)
        elif q<.36: ding(r.choice(['p_mohn','p_bl_blau']),i*32+16,j*32+26,f=.6,schatten=0)
        return
    ti=tief[min(j,h-1),i]
    if was=='hecke' and ti>1.8: was='korn'
    he=.9+.2*hoehe[min(HH-1,j*32+16),min(W-1,i*32+16)];ge=gelb[min(HH-1,j*32+16),min(W-1,i*32+16)]
    for reihe in(0,1):
        for sp in range(2 if was!='hecke' else 1):
            X=i*32+(8+16*sp if was!='hecke' else 10)+(8 if reihe else 0)+r.randint(-4,4);Y=j*32+15+16*reihe+r.randint(-3,2);unten=reihe==1 and fa(j+1,i) not in '#'
            if was=='korn':
                n='p_korn' if r.random()>.07 else 'p_korn2';f=he*r.uniform(.74,.92);lim=(frei-1)*32+15+16*reihe+13;f=min(f,max(.52,lim/58));ton=(1.06-.1*ge,1.04-.16*ge+.05,.98-.3*ge+.1)
                if ti>=2 and sp and r.random()<.2: continue
                if ti>1 and r.random()<.035: n=r.choice(['p_sonne','p_mohn','p_bl_blau']);f*=.85;ton=None
                ding(n,X,Y,f=f,spiegel=r.random()<.5,hell=(.93+.2*reihe)*r.uniform(.95,1.05),ton=ton,schatten=0)
            elif was=='mais':
                if sp: continue
                X+=8*(reihe==0)
                n='p_mais' if ge+r.uniform(-.2,.2)<.55 else 'p_mais2';f=he*r.uniform(.92,1.12);lim=(frei-1)*32+15+16*reihe+14;f=min(f,max(.46,lim/76));ding(n,X,Y,f=f,spiegel=r.random()<.5,hell=(.84+.28*reihe)*r.uniform(.95,1.05),ton=(1.12,1.12,1.) if n=='p_mais' else (1.16,1.12,1.),schatten=0)
            else:
                n=r.choice(['p_hecke','p_hecke2','p_hecke','p_hecke2','p_busch','p_busch2']) if ge<.55 else r.choice(['p_hecke','p_busch','p_hecke2','p_busch']);f=he*r.uniform(.56,.74);lim=(frei-1)*32+15+16*reihe+12;f=min(f,max(.46,lim/60));ding(n,X,Y+3,f=f,spiegel=r.random()<.5,hell=.94+.1*reihe,ton=(1.06,1.06,.96),schatten=0)
    if fa(j+1,i) in '.,*k' and r.random()<.75:
        n=r.choice(K_.get('saum',['p_mohn','p_bl_blau','p_bl_gelb','p_gerste']));
        if not beet(i*32+16,j*32+42,30,30): ding(n,i*32+r.randint(4,28),j*32+r.randint(36,41),unter=1,f=r.uniform(.45,.62),spiegel=r.random()<.5,schatten=0)
for j in range(h):
    for i in range(w):
        if not fm[j,i] or RAND=='nest': continue
        frei=frei_(j,i);v=art[min(HH-1,j*32+16),min(W-1,i*32+16)]+r.uniform(-.12,.12);n=next(n_ for g_,n_ in BAUM if v<g_)
        wald=K_.get('waldrand') and frei>1;gitter=K_.get('gitter',3)
        if frei>1 and (r.random()<BD*(1 if (i+j)%2 else .3) or (wald and (i+j*2)%gitter==0)):
            f=r.uniform(.8,1.02) if n!='p_pappel' else r.uniform(.8,1.05);H_=bild(n).height*f;f*=min(1,(frei-.3)*32/H_)
            if f>(.6 if 'pappel' in n else .5):
                X=i*32+r.randint(8,24);b_=bild(n).width*f
                if not beet(X,j*32+28,b_,bild(n).height*f): ding(n,X,j*32+r.randint(20,30),f=f,spiegel=r.random()<.5,hell=r.uniform(.94,1.06))
        if RAND!='traum': masse(j,i,frei)
        elif r.random()<.7: ding(r.choice(['p_bl_lila','p_bl_rosa','p_bl_weiss']),i*32+r.randint(4,28),j*32+30,f=r.uniform(.6,.9),schatten=0)
if RAND in('korn','mais','hecke'):
    for i in range(w):
        if fm[h-1,i]: STOP[h-1,i] or masse(h,i,9)
def fuss(X,Y,b):                                                             # Haeuser wachsen aus dem Boden: getretene Erde, davor Halme, Blumen und Steine
    global bi
    a=np.array(bi).astype(float);q=np.clip(1.25-np.hypot((x-X)/(b*.62),(y-Y+4)/22)-(rausch(9,97)-.5)*.5,0,1)*.75;a[...,:3]=a[...,:3]*(1-q[...,None])+np.array([150,124,78])*q[...,None];bi=Image.fromarray(a.clip(0,255).astype(np.uint8))
    for k in range(int(b//11)):
        X_=X-b/2+k*11+r.randint(-4,4)
        if abs(X_-X)<24: continue
        if r.random()<.55: halm(X_,Y+r.randint(2,6),r.uniform(.8,1.1))
        elif r.random()<.5: ding(r.choice(['p_bl_gelb','p_bl_weiss','p_mohn','p_gerste']),X_,Y+r.randint(3,7),f=r.uniform(.4,.55),schatten=0)
for x0,y0,x1,y1 in K_.get('zaun',[]):                                        # Koppel: vorn und hinten Flechtzaun, an den Seiten Pfosten mit Aesten
    n_=round((x1-x0)*32/66)
    for k in range(n_): X=x0*32+(k+.5)*(x1-x0)*32/n_;ding('n_zaun',X,y0*32+30,f=.98);ding('n_zaun',X,y1*32+30,f=.98)
    for X in(x0*32+2,x1*32-2):
        b=Image.new('RGBA',(16,(y1-y0)*32+4));d=ImageDraw.Draw(b)
        for q in(-3,3): d.line([(8+q+2*np.sin(k*1.3+q),k*8+6) for k in range(b.height//8)],fill=(58,40,28),width=5);d.line([(8+q+2*np.sin(k*1.3+q),k*8+5) for k in range(b.height//8)],fill=(142,104,64),width=3)
        for k in range(0,b.height-14,30): d.rounded_rectangle((3,k,12,k+22),3,fill=(134,96,60),outline=(52,36,26));d.line((5,k+2,5,k+19),fill=(178,138,90))
        for k in range(1,y1-y0): D.append(((y0+k)*32+30,b.crop((0,k*32-16,16,k*32+16)),int(X-8),(y0+k)*32+2,'zaunseite'))
for n,i,j,*q_ in K_.get('gross',[]):
    if n in('h_muehle','h_schleuse','h_henna','h_schober'): fuss(i*32,j*32,bild(n).width*(q_[0].get('f',1) if q_ else 1)*(.72 if n=='h_muehle' else .9))
for n,i,j,*q_ in K_.get('gross',[]): ding(n,i*32,j*32,**(q_[0] if q_ else {}))
for q in STADT:                                                              # Haeuser und Sachen der Stadt aus dem laufenden Spiel, dazu neue Pflanzen an den alten Plaetzen
    if isinstance(q[0],str): n,X,Y=q;ding(n,X,Y-2,f=dict(p_apfel=.86,p_eiche=.8,p_linde=.82,p_pappel=.86,p_weide=1.,p_busch=.7,p_sonne=.86,p_kuerbis=.8).get(n,.9),spiegel=(X//32)%2)
    else: D.append((q[3],Image.open(NEU(q[0])).convert('RGBA'),int(q[1]),int(q[2]),'haus' if K_['stadt']=='pflaster' or q[3]<0 else 'stadt'))
# ---------- Schleusentore: zu ist es eine Bruecke, offen liegt es an beiden Ufern ----------
def tor(x0,y0,x1,y1,auf):
    b_=(x1-x0)*32;H_=(y1-y0)*32;b=Image.new('RGBA',(b_+8,H_+16));d=ImageDraw.Draw(b)
    def bohlen(a,e):
        d.rectangle((3,a,b_+4,e),fill=(64,42,32))
        for q in range(a+1,e-2,7): c=r.choice([(158,112,68),(142,98,58),(170,124,78)]);d.rectangle((9,q,b_-2,q+5),fill=c);d.line((9,q,b_-2,q),fill=tuple(v+24 for v in c))
        for X in(4,b_-3): d.rectangle((X,a-2,X+6,e),fill=(188,60,48),outline=(70,30,28));d.line((X+1,a-1,X+1,e-1),fill=(226,110,88))
        for X in(4,b_-3): d.ellipse((X-2,a-6,X+8,a+4),fill=(214,204,184),outline=(74,66,62));d.ellipse((X-2,e-6,X+8,e+4),fill=(214,204,184),outline=(74,66,62))
    if auf: bohlen(6,26);bohlen(H_-12,H_+8)
    else: bohlen(6,H_+8)
    D.append((-1,b,x0*32-4,y0*32-10,'tor'))
for q in K_.get('tore',[]): tor(*q)
# ---------- Kleinteile aus dem Raster ----------
LEER={tuple(map(int,q.split(','))) for q in K_.get('leer','').split()};GR=K_.get('gras',[[0,0,99,99,'p_gerste']])
for j in range(h):
    for i,c in enumerate(Z[j]):
        X,Y=i*32+16,j*32+30;q=r.random()
        if (i,j) in LEER or(STADT and c not in',.'):continue
        if STADT and any(a_<=i+.5<=c_ and b_<=j+.5<=d_ for a_,b_,c_,d_ in HAUS): continue
        if c==',':
            n=next(n_ for a,b,c_,d_,n_ in GR if a<=i<=c_ and b<=j<=d_);rd_=any(fa(j+p,i+s_) not in ',*#' for p,s_ in((0,1),(0,-1),(1,0),(-1,0)))
            for a,b in((-10,-15),(7,-12),(-2,-6),(-12,1),(9,3)) if n not in('p_gerste','p_schilf','p_korn','p_sonne') else ((-8,-11),(9,-9),(0,1)):
                if rd_ and r.random()<.22: continue
                fr=dict(p_gerste=(.66,.84),p_schilf=(.56,.7),p_korn=(.6,.72)).get(n,(.58,.74));ding(n,X+a+r.randint(-3,3),Y+b+r.randint(-2,2),f=r.uniform(*fr)*(.88 if rd_ else 1),spiegel=r.random()<.5,hell=r.uniform(.95,1.07),schatten=0)
        elif c=='u': ding('p_busch2',X,Y,f=.6,spiegel=q<.5)
        elif c=='^': ding('p_fels',X,Y,f=r.uniform(.5,.62))
        elif c=='S': ding('p_schild',X,Y)
        elif c=='n': ding('p_bank',X,Y,f=.72)
        elif c=='F': ding('n_zaun',X,Y,f=.62)
        elif c=='*': n=K_.get('blume','p_bl_blau');ding(n,X-6,Y-10,f=.66,schatten=0);ding(n,X+8,Y,f=.7,spiegel=1,schatten=0)
        elif c=='.' and q<.24: halm(X+r.randint(-9,9),Y-r.randint(0,10),.7)
        elif c=='.' and q<.33: ding(r.choice(K_.get('wiese',['p_bl_gelb','p_bl_weiss','p_mohn','p_bl_blau'])),X+r.randint(-8,8),Y-r.randint(0,8),f=r.uniform(.34,.46),schatten=0)
        elif c=='.' and q<.35: ding('p_fels',X,Y,f=.34)
        elif c=='L':                                                                                      # kleine Erdkante, man springt hinunter
            b=Image.new('RGBA',(34,22));d=ImageDraw.Draw(b);d.rectangle((0,6,33,18),fill=(126,88,54));d.rectangle((0,0,33,6),fill=(186,178,88));d.line((0,6,33,6),fill=(92,82,40));d.line((0,18,33,18),fill=(74,50,36))
            for k_ in range(5): X_=r.randint(1,28);d.ellipse((X_,r.randint(9,13),X_+5,16),fill=(160,122,80))
            D.append((-1,b,i*32-1,j*32+8,'halme'))
        if c=='~' and K_.get('schilf') and not(j>12 and 27<i<35) and any(fa(j+a,i+b) in '.,*u#' for a,b in((1,0),(-1,0),(0,1),(0,-1))) and q<.4: ding('p_schilf',X+r.randint(-6,6),Y-2,f=r.uniform(.5,.7),spiegel=q<.2,schatten=0)
for n,i,j,*f in K_.get('spuren',[]): ding(n,i*32,j*32,unter=3,f=f[0] if f else 1)
# ---------- Schatten, Figuren, Reihenfolge ----------
sch=Image.new('L',(W,HH));sd=ImageDraw.Draw(sch)
for i,j,look,dr in json.load(open(sys.argv[3])) if len(sys.argv)>3 else []:
    b=Image.open(look).convert('RGBA').crop((48*3*dr,0,48*3*dr+48,56));D.append((j*32+30,b,i*32-8,j*32-26,'figur'));sd.ellipse((i*32+4,j*32+21,i*32+30,j*32+33),fill=130)
for Y,b,X,T,n in D:
    if n in('figur','tor','h_kahn','h_nest','zaunseite','haus') or 'halme' in n: continue
    yy=T+b.height;sd.ellipse((X+b.width*.1,yy-7-b.width*.03,X+b.width*1.04,yy+5+b.width*.03),fill=110)
sa=np.array(sch.filter(ImageFilter.GaussianBlur(3))).astype(float)/255;g=np.array(bi).astype(float);g[...,:3]=g[...,:3]*(1-sa[...,None])+np.array([58,44,40])*sa[...,None];bi=Image.fromarray(g.astype(np.uint8))
for Y,b,X,T,n in sorted(D,key=lambda q:q[0]):
    c=(max(0,-X),max(0,-T));X,T=max(0,X),max(0,T)
    if c[0]<b.width and c[1]<b.height and X<W and T<HH: bi.alpha_composite(b,(X,T),c)
# ---------- Licht: warmer Nachmittag, grosse weiche Wolkenschatten ----------
a=np.array(bi)[...,:3].astype(float);wo=np.clip((rausch(210,44)-.58)*4,0,1);wo=nd.gaussian_filter(wo,14)[...,None]*K_.get('wolken',.16);a=a*(1-wo)+a*np.array([.62,.7,.95])*wo;a*=np.array(F_['luft'])
if K_.get('glanz'):                                                          # Traumwiese: helle schwebende Punkte
    for _ in range(W*HH//3600):
        X,Y=r.randrange(4,W-4),r.randrange(4,HH-4);c=np.array(r.choice([(255,244,190),(250,206,236),(206,226,255)]));a[Y-2:Y+3,X-2:X+3]=a[Y-2:Y+3,X-2:X+3]*.7+c*.3;a[Y:Y+2,X:X+2]=c
Image.fromarray(a.clip(0,255).astype(np.uint8)).save(sys.argv[2])
