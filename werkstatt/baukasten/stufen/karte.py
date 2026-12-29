# karte.py NAME ZIEL [FIGUREN] : setzt eine Karte der Landschaft Stufen auf dem echten Raster zusammen (karten/NAME.plan.json und karten/NAME.json). Nur ein Probebild, nichts davon laeuft im Spiel
import sys,json,random,os
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
from scipy import ndimage as nd
U=os.path.dirname(os.path.abspath(__file__))+'/';HH_=U+'../../haeuser/';NAME=sys.argv[1];K_=json.load(open(U+f'karten/{NAME}.json'));SCHNEE=K_.get('schnee',0)
P=json.load(open(U+f'karten/{NAME}.plan.json'));Z=P['raster'];Z[0],Z[-1]=[''.join('=' if c not in '#~.' else c for c in z) for z in(Z[0],Z[-1])];Z=[z.replace('_','~') for z in Z];h,w=len(Z),len(Z[0]);W,HH=w*32,h*32;r=random.Random(7);y,x=np.mgrid[:HH,:W]
def bild(n):
    for d in(HH_+'terrassen/',HH_+'gipfeldorf/',U+'orte/',U):
        if os.path.exists(d+n+'.png'): return Image.open(d+n+'.png').convert('RGBA')
    raise SystemExit('fehlt '+n)
def rausch(g,s):
    q=np.random.RandomState(s).rand(HH//g+3,W//g+3);return nd.zoom(q,g,order=3)[:HH,:W].clip(0,1)
def kachel(n):
    t=np.array(bild(n))[...,:3].astype(float);return np.tile(t,(HH//t.shape[0]+1,W//t.shape[1]+1,1))[:HH,:W]
def feld(zeichen,weich=12,un=.34):
    m=np.pad(np.array([[c in zeichen for c in z] for z in Z],float),2,mode='edge');m=nd.zoom(m,32,order=0);m=nd.gaussian_filter(m,weich)[64:-64,64:-64];return m+(rausch(16,3)-.5)*un+(rausch(6,4)-.5)*un*.45>.5
# ---------- Boden: zwei Wiesen, nach oben (hoehere Terrassen) heller ----------
g1,g2=kachel('gras'),kachel('gras2');g1=g1.mean((0,1))+(g1-g1.mean((0,1)))*1.1;g1*=np.array([150,158,74.])/g1.mean((0,1));g2*=np.array([128,150,64.])/g2.mean((0,1))
mi=np.clip((rausch(96,5)-.45)*5,0,1)[...,None];B=g1*(1-mi)+g2*mi;B*=(1.08-.16*y/HH)[...,None]*(1+(rausch(130,6)-.5)*.16)[...,None]
LN=[(k_*32-9+(rausch(56,50+s_)[8,:]-.5)*20) for k_,s_ in K_['stufen']]
eb=sum((y<l_[None]).astype(int) for l_ in LN);B*=(.8+.075*eb)[...,None]*np.array([1,1,1.])+(eb[...,None]-2)*np.array([-.02,.0,.05])
# flache Beete, Trampelpfade und Laub (alles begehbar, nichts davon steht hoch)
def fleck(X,Y,a,b,farbe,st,s_):
    global B
    q=np.clip((1-np.hypot((x-X)/a,(y-Y)/b)+(rausch(12,s_)-.5)*.5)*3,0,1)[...,None]*st;B=B*(1-q)+np.array(farbe)*q*(.9+.2*rausch(5,s_+1)[...,None])
for X,Y in[((tx_+.5)*32,j_*32+18) for _,j_,tx_ in K_['haeuser']]: fleck(X,Y,58,20,(150,124,78),.75,int(X+Y)%97)
for (a_,b_),(c_,d_) in K_.get('pfade',[]):
    for q_ in np.linspace(0,1,9): fleck(a_+(c_-a_)*q_,b_+(d_-b_)*q_+np.sin(q_*3.1)*10,17,8,(158,134,84),.42,int(a_+q_*30)%89)
BEET=K_.get('beete',[])
for a_,b_,c_,d_,_ in BEET:
    m=(x>a_+(rausch(9,71)-.5)*9)&(x<c_+(rausch(9,72)-.5)*9)&(y>b_+(rausch(9,73)-.5)*7)&(y<d_+(rausch(9,74)-.5)*7);f_=np.where(((y-b_)%14)<3,.7,np.where(((y-b_)%14)<7,1.12,.95));B[m]=(np.array([146,106,70])*f_[...,None]*(.88+.24*rausch(4,75)[...,None]))[m];m2=m&~nd.binary_erosion(m,iterations=2);B[m2]*=.7
wolke=feld('~B',10,.5);fels=feld('#',9,.3);land=~wolke
platz=feld(':w',9,.25);weg=feld('=',8,.22)|(feld('=:w',9,.25)&platz)
sp,sw=kachel('platz'),kachel('weg');sp*=np.array([214,190,146.])/sp.mean((0,1));sw*=np.array([222,200,152.])/sw.mean((0,1))
stein=weg|platz;s=nd.gaussian_filter(stein.astype(float),4);B*=(1-.3*s*(1-stein))[...,None];B[platz]=sp[platz];wg=weg&~platz;B[wg]=sw[wg]
if K_.get('platz_alt'):
    he=B.mean(-1);fu=(he<nd.uniform_filter(he,15)*.9)&platz;mo=np.clip((rausch(70,121)-.44)*4,0,1)*(.6+.8*rausch(8,122));q_=(fu*mo).clip(0,1)[...,None]*.85;B=B*(1-q_)+np.array([112,140,58])*q_
    q_=(platz*np.clip((rausch(42,123)-.68)*5,0,1)*(rausch(4,124)>.42))[...,None]*.7;B=B*(1-q_)+np.array([132,158,66])*q_*(.85+.3*rausch(5,125)[...,None])          # Moospolster
    B*=np.where(platz[...,None],(.86+.28*rausch(26,126))[...,None],1)
    for a_,b_,c_,d_ in K_['platz_alt']:                                      # ausgetretene Spuren
        for s_ in np.linspace(0,1,int(np.hypot(c_-a_,d_-b_)*2.2)): X,Y=a_+(c_-a_)*s_,b_+(d_-b_)*s_;q_=np.clip(1-np.hypot((x-X*32)/20,(y-Y*32)/11),0,1)[...,None]*.24*platz[...,None];B=B*(1-q_)+np.array([240,220,176])*q_
    rp=np.random.RandomState(13);ri=Image.new('L',(W,HH));dr=ImageDraw.Draw(ri);py_,px_=np.where(platz)
    for _ in range(26):
        k_=rp.randint(len(px_));X,Y=float(px_[k_]),float(py_[k_]);wi=rp.uniform(0,6.28)
        for _ in range(rp.randint(3,7)): X2,Y2=X+np.cos(wi)*7,Y+np.sin(wi)*5;dr.line((X,Y,X2,Y2),fill=255);X,Y=X2,Y2;wi+=rp.uniform(-.9,.9)
    ri=(np.array(ri)>0)&platz;B[ri]*=.58;B[np.roll(ri,1,0)&~ri&platz]*=1.12
kn=stein&~nd.binary_erosion(stein,iterations=2);B[kn]*=.8
# Treppen: ueberall wo der Weg senkrecht laeuft
tr=np.array([[Z[j][i]=='=' and not (i and Z[j][i-1] in '=:w' or i<w-1 and Z[j][i+1] in '=:w') for i in range(w)] for j in range(h)]);T=np.kron(tr,np.ones((32,32),bool))&wg
p=(y%16);f=np.select([p<2,p<4,p>=13],[1.22,1.1,np.where(p==15,.5,.72)],1.-(p-4)*.012);B=np.where(T[...,None],(sw*.55+sw.mean((0,1))*.45)*f[...,None],B)
wange=T&~nd.binary_erosion(T,np.ones((1,9)))
B[wange]=B[wange]*.55+np.array([150,104,62])*.45
# ---------- Wolkenmeer: grosse und kleine Baelle als Hoehenfeld, von links oben beleuchtet ----------
R=np.random.RandomState(4);cw=np.zeros((HH,W,3));cw[:]=np.array([124,158,214.]);hz=np.zeros((HH,W))
FW=np.array([[104,130,192],[132,158,212],[164,186,226],[194,209,236],[219,228,243],[238,238,243],[250,245,235]],float)
if K_.get('wolken_tief'):                                                    # hinten klein und blaeulich, vorn gross und hell, dazwischen Loecher mit Blick weit hinunter
    PB=K_['wendel'][0]*32 if K_.get('wendel') else 0                          # am Wendelstein wiederholt sich das Wolkenmeer je Stockwerk, damit keine Naht entsteht
    def rw(g,s): return rausch(g,s) if not PB else nd.zoom(np.tile(np.random.RandomState(s).rand(HH//g+3,PB//g),(1,W//PB+1)),g,order=3,mode='grid-wrap',grid_mode=True)[:HH,:W].clip(0,1)
    lo_=rw(128,131)*.7+rw(48,132)*.3
    for _,i_,j_,_ in K_['spuren'].get('wolken',[]):                              # Schafe und Boote stehen immer auf Wolken
        dx=np.abs(x-i_*32);dx=np.minimum(dx%PB,PB-dx%PB) if PB else dx;lo_=lo_-.6*np.exp(-(dx/58)**2-((y-j_*32+6)/40)**2)
    loch=lo_>K_['wolken_tief'];ld=nd.distance_transform_edt(loch);v=np.clip(ld/34,0,1)[...,None];un=np.array([132,166,214.])*(1-v)+np.array([112,150,200.])*v
    fd=rw(24,133);un=np.where((fd>.56)[...,None],un*.82+np.array([112,164,140])*.18,un);un=np.where((fd>.68)[...,None],un*.88+np.array([150,176,120])*.12,un);cw[:]=un
    Y0=-10.
    while Y0<HH+70:
        g_=.62+.95*np.clip(Y0/HH,0,1);fern=np.clip(1-Y0/HH,0,1)
        for X0,sh_ in [(X0,s_) for X0 in range(0,PB,int(58*g_)) for s_ in range(-PB,W+PB,PB)] if PB else [(X0,0) for X0 in range(-40,W+60,int(58*g_))]:
            if not PB or sh_==-PB: X9=X0+R.randint(-26,26);Y=Y0+R.randint(-8,8);q=R.uniform(.7,1.35)*g_;n=R.randint(4,7);z9=R.randint(1<<30)
            X=X9+sh_;R2=np.random.RandomState(z9)
            if loch[int(np.clip(Y,0,HH-1)),int(X9%PB if PB else np.clip(X,0,W-1))]: continue
            bu=[(X+(k-(n-1)/2)*15*q+R2.uniform(-4,4),Y-R2.uniform(0,9)*q-7*q*np.sin(np.pi*(k+.5)/n),R2.uniform(9,15)*q) for k in range(n)]
            x0,x1,y0,y1=max(0,int(X-75*g_-8)),min(W,int(X+75*g_+8)),max(0,int(Y-46*g_-4)),min(HH,int(Y+20*g_+4))
            if x1<=x0 or y1<=y0: continue
            xx,yy=x[y0:y1,x0:x1],y[y0:y1,x0:x1];hoehe=np.full(xx.shape,-1.);lt=np.zeros(xx.shape)
            for a,b,c in bu:
                u=1-((xx-a)/c)**2-((yy-b)/c)**2;zz_=np.sqrt(u.clip(0))*c;m=(u>0)&(zz_>hoehe);hoehe[m]=zz_[m];lt[m]=(.60-(xx-a)/c*.26-(yy-b)/c*.42+zz_/c*.08)[m]
            m=(hoehe>0)&(yy<Y+7*q);lt=lt-np.clip((yy-Y+4)/(12*q),0,1)*.46-.1*fern;lt=np.round(lt.clip(0,1)*7)/7
            fb=np.dstack([np.interp(lt,np.linspace(0,1,7),FW[:,i]) for i in range(3)])*(1-.3*fern)+np.array([176,200,238])*.3*fern;cw[y0:y1,x0:x1][m]=fb[m]
        Y0+=17*g_
for Y0 in [] if K_.get('wolken_tief') else range(-10,HH+60,17):                                               # Wolkenbaenke von hinten nach vorn, jede mit Buckeln oben und blauem Fuss
    for X0 in range(-40,W+60,58):
        X=X0+R.randint(-26,26);Y=Y0+R.randint(-8,8);q=R.uniform(.7,1.35);n=R.randint(4,7);bu=[(X+(k-(n-1)/2)*15*q+R.uniform(-4,4),Y-R.uniform(0,9)*q-7*q*np.sin(np.pi*(k+.5)/n),R.uniform(9,15)*q) for k in range(n)]
        x0,x1,y0,y1=max(0,int(X-75)),min(W,int(X+75)),max(0,int(Y-46)),min(HH,int(Y+20))
        if x1<=x0 or y1<=y0: continue
        xx,yy=x[y0:y1,x0:x1],y[y0:y1,x0:x1];hoehe=np.full(xx.shape,-1.);lt=np.zeros(xx.shape)
        for a,b,c in bu:
            u=1-((xx-a)/c)**2-((yy-b)/c)**2;zz_=np.sqrt(u.clip(0))*c;m=(u>0)&(zz_>hoehe);hoehe[m]=zz_[m];lt[m]=(.60-(xx-a)/c*.26-(yy-b)/c*.42+zz_/c*.08)[m]
        m=(hoehe>0)&(yy<Y+7*q);lt=lt-np.clip((yy-Y+4)/(12*q),0,1)*.46;lt=np.round(lt.clip(0,1)*7)/7
        fb=np.dstack([np.interp(lt,np.linspace(0,1,7),FW[:,i]) for i in range(3)]);cw[y0:y1,x0:x1][m]=fb[m]
B[wolke]=cw[wolke]
# Felskante: wo Land ueber den Wolken endet, haengt eine Klippe hinunter
k=bild('klippe_kante');ka=np.array(k)[18:58,20:140,:3].astype(float);ka=np.concatenate([ka,ka[:,::-1]],1);kl=np.tile(ka,(1,W//ka.shape[1]+2,1))
ab=np.full((HH,W),999)                                                       # Abstand zum Land direkt darueber
for j in range(1,HH): ab[j]=np.where(land[j],0,np.minimum(ab[j-1]+1,999))
ti=34+(rausch(22,31)-.5)*26;ti=np.where(ti>39,39,ti);K=nd.binary_opening(wolke&(ab<=ti)&(ab>0),np.ones((5,6)));off=(x+37*((x//240)%3))%kl.shape[1]
B[K]=kl[ab.clip(0,39),off][K]*(1-ab[K][:,None]*.007);B[K&(ab>ti-3)]*=.7
for x0_,y0_,x1_,y1_ in K_.get('stege',[]):                                   # Holzstege ueber den Wolken, mit Schatten darunter
    X0,Y0,X1,Y1=[int(v*32) for v in(x0_,y0_,x1_,y1_)];quer=(X1-X0)>(Y1-Y0);xx,yy=x[Y0:Y1,X0:X1],y[Y0:Y1,X0:X1];B[Y0+10:Y1+16,X0+6:X1+8]*=.72
    l_=xx if quer else yy;c_=(yy-Y0) if quer else (xx-X0);br=(Y1-Y0) if quer else (X1-X0);nr=l_//9;hv=np.random.RandomState(5).rand(400)[nr%400];F_=np.array([176,122,72])*(.82+.36*hv[...,None])*np.where(l_%9<1,.5,np.where(l_%9<3,1.12,1.))[...,None]*(.95+.1*rausch(3,17)[Y0:Y1,X0:X1][...,None])
    F_=np.where(((c_<3)|(c_>=br-3))[...,None],np.array([92,58,40]),F_);F_=np.where(((c_==1)|(c_==br-3))[...,None],np.array([206,150,90]),F_);B[Y0:Y1,X0:X1]=F_
    for q in range((X0 if quer else Y0)+4,(X1 if quer else Y1)-4,40):
        for s_ in(0,1): a_,b_=(q,(Y0,Y1-1)[s_]) if quer else ((X0,X1-1)[s_],q);B[b_-9:b_+3,a_-2:a_+3]=np.array([70,44,34]);B[b_-8:b_+2,a_-1:a_+1]=np.array([196,142,86])
du=wolke&(ab>ti)&(ab<ti+12);B[du]=B[du]*.8+np.array([110,130,180])*.2
gk=land&~nd.binary_erosion(land,iterations=3,border_value=1);B[gk]=B[gk]*.5+np.array([196,190,92])*.5
if SCHNEE:
    sf=rausch(64,111)*.6+rausch(18,112)*.4+(.5-y/HH)*.22+nd.gaussian_filter(fels.astype(float),24)*.25;sm=(sf>1-SCHNEE)&land&~stein;sk=(sf>1-SCHNEE-.035)&land&~stein&~sm
    ww_=np.random.RandomState(9).rand(HH//2+1,W//2+1).repeat(2,0).repeat(2,1)[:HH,:W];q_=np.clip((sf-(1-SCHNEE-.13))/.13,0,1)*(land&~stein&~sm);B=B*(1-(q_*.42)[...,None])+np.array([222,230,242])*(q_*.42)[...,None];kr=(ww_<q_**1.6*.75)&~sm&(not K_.get('schnee_weich'));B[kr]=np.array([234,240,249]);B[sm]=(np.array([238,243,251])*(.94+.08*rausch(40,113)[...,None]))[sm]
    if K_.get('schnee_weich'): q_=nd.gaussian_filter((sm|sk).astype(float),5)*(land&~stein);q_=(np.round((q_**1.25+(rausch(5,114)-.5)*.16*(q_>.03)).clip(0,1)*9)/9)[...,None]*(~sm)[...,None];B=B*(1-q_)+np.array([228,235,246])*q_
rd=nd.gaussian_filter(fels.astype(float),8);B*=(1-.4*rd*(1-fels))[...,None];wald=B*(np.array([.62,.68,.78]) if SCHNEE else np.array([.5,.56,.62]));B[fels&land]=wald[fels&land]
gr=rausch(5,33)
for k_,ln in enumerate(LN):                                                  # durchgehende Gelaendekanten, hoechstens ein Viertelfeld hoch
    ho_=9.5+rausch(20,60+k_)[8,:]*2;dd=y-ln[None];fr_=land&~stein&~fels
    M=(dd>=0)&(dd<ho_[None])&fr_;st_=(x+(rausch(9,90+k_)*8).astype(int))%(15);fu_=(st_<2)|(dd>ho_[None]-2);B[M]=(np.array([206,150,92])*np.where(dd<4,1.12,np.where(dd<7,.95,.78))[...,None]*(.84+.32*rausch(7,95+k_)[...,None])*np.where(fu_,.5,1)[...,None])[M]
    M=(dd>=-5+gr*3)&(dd<gr*4.5-.5)&fr_;B[M]=B[M]*.35+np.array([176,190,84])*.65*(.8+.4*gr[M][:,None])   # Gras haengt ueber die Kante
    q=np.clip(1-(dd-ho_[None])/22,0,1)*(dd>=ho_[None])*fr_;B*=(1-.5*q)[...,None]
bild_=Image.fromarray(B.clip(0,255).astype(np.uint8)).convert('RGBA');D=[];OHNE={'laternenschnur','figur','wolkenschaf','tempel','kletterwand','d_verwehung','fahnen','o_scheibe','o_treppe_nirgendwo','o_treppe_frei','o_zungenberg','zunge','o_wolkenboot'}
def beschneit(b,n):
    a=np.array(b).astype(float);m=a[...,3]>0;hh,ww=m.shape;of=np.zeros((hh,ww));l=a[...,:3].mean(-1);vor=np.vstack([np.zeros((3,ww)),l[:-3]])
    rs=np.random.RandomState(len(n)*7+ww);rz=nd.zoom(rs.rand(hh//5+3,ww//5+3),5,order=1)[:hh,:ww];kopf=np.where(m.any(0),m.argmax(0),hh);tiefe=np.arange(hh)[:,None]-kopf[None]
    kf=nd.median_filter(kopf.astype(float),5);steil=np.abs(np.roll(kf,-4)-np.roll(kf,4))                    # Schnee liegt nur auf flachen Oberseiten
    weich=nd.gaussian_filter(np.where(m,l,l[m].mean()),(2.2,3));stufe=np.vstack([np.zeros((5,ww)),weich[:-5]]);innen_=(weich-stufe>15)&(rz>.5)&(np.arange(hh)[:,None]<hh*.72)&(ww>56)&(n.split('_')[0]!='saeule')
    q=m&(tiefe>0)&(((tiefe<2+rz*(6 if ww>50 else 4))&(steil[None]<9))|innen_);q=nd.binary_opening(nd.binary_closing(q,iterations=2)&m,np.ones((2,3)))
    v=np.where(tiefe<4,1.,.93)[...,None];a[q,:3]=(np.array([240,245,252])*v)[q] if v.shape[:2]==q.shape else np.array([236,242,250]);u=np.roll(q,1,0)&~q&m;a[u,:3]=a[u,:3]*.45+np.array([126,146,190])*.55;return Image.fromarray(a.astype(np.uint8))
def ding(n,X,Y,blau=0,unter=0,f=1,spiegel=0,dunkel=0):
    b=bild(n)
    if spiegel: b=b.transpose(0)
    if SCHNEE and n.split('_')[0] in('ahorn','ginkgo','bergkiefer','zypresse','saeule','busch','busch2','fels1','fels2','fels3','hoch','steinlaterne','stumpf','schild','mauer','bank','brunnen','kiste','steinturm'): b=beschneit(b,n)
    if K_.get('wind') and n in('hoch','halme1','enzian','halme2'): b=b.transform((b.width+12,b.height),Image.AFFINE,(1,.32,-b.height*.32,0,1,0))
    if f!=1: b=b.resize((round(b.width*f),round(b.height*f)),Image.LANCZOS)
    if n=='teehecke' and f<.5: a=np.array(b).astype(float);a[...,:3]=(a[...,:3]*1.35+np.array([22,34,4])).clip(0,255);b=Image.fromarray(a.astype(np.uint8))   # kleines Beet so hell wie die Hecken
    if blau or dunkel: a=np.array(b).astype(float);a[...,:3]=a[...,:3]*(1-blau)*(1-dunkel)+np.array([196,208,226])*blau+np.array([40,34,60])*dunkel;b=Image.fromarray(a.astype(np.uint8))
    D.append((Y+unter,b,int(X-b.width/2),int(Y-b.height),n))
# ---------- Haeuser ----------
sch=Image.new('L',(W,HH));L=[];fa=lambda j,i:Z[j][i] if 0<=j<h and 0<=i<w else '#'
for n,j,tx in K_['haeuser']:
    X,Y=(tx+.5)*32,j*32+5;ding(n,X,Y);im=bild(n);m=im.split()[3];wd=im.width
    for q in range(-int(wd*.42),int(wd*.42),9):                              # Gras und Steine ueber der Unterkante
        if abs(q)>24: ding(r.choice(['halme1','halme1','halme2','steine']),X+q,Y+3+r.randint(0,3),unter=3,f=r.choice([.55,.7,.8]))
    s=Image.new('L',(W,HH));hh=round(im.height*.3);kk=m.resize((wd,hh)).point(lambda v:95 if v>127 else 0).transform((round(wd+hh*.8),hh),Image.AFFINE,(1,.8,-hh*.8,0,1,0));s.paste(kk,(int(X-wd/2),Y-hh+3));sch=Image.fromarray(np.maximum(np.array(sch),np.array(s)))
    ImageDraw.Draw(sch).ellipse((X-wd*.46,Y-12,X+wd*.5,Y+8),fill=110);L.append((X,Y-60,wd*.6))
    for sd in(-1,1):
        for q in range(4):
            n2=r.choice(['busch','busch2','halme1','enzian','halme2','steine']);X2=X+sd*(wd*.47-q*14+r.randint(-3,3))
            if abs(X2-X)>34: ding(n2,X2,Y+2+r.randint(0,4),unter=2,f=.95)
    ImageDraw.Draw(sch).ellipse((X-wd*.44,Y-8,X+wd*.48,Y+5),fill=150)
# ---------- Rand: Gruppen statt Wuerfelwurf ----------
fm=np.array([[c=='#' for c in z] for z in Z]);tief=nd.distance_transform_edt(np.pad(fm,3,mode='edge'))[3:-3,3:-3];art=rausch(120,21)
FREI=K_.get('rand_frei',[])                                                  # hier steht etwas Grosses statt der Baeume
for j in range(h):
    for i in range(w):
        if not fm[j,i] or any(a_<=i<c_ and b_<=j<d_ for a_,b_,c_,d_ in FREI): continue
        for q in range(2 if tief[j,i]<2.4 else 1):
            v=art[min(HH-1,j*32+16),min(W-1,i*32+16)]+r.uniform(-.13,.13);n='zypresse' if v<.34 else 'saeule' if v<.46 else 'ahorn' if v<.6 else 'bergkiefer' if v<.72 else 'ginkgo' if v<.8 else 'zypresse'
            if (tief[j,i]<1.5 and r.random()<.6) or fa(j-1,i)!='#' and fa(j-2,i) in '=.:': n+='_k'
            frei=next((q_ for q_ in range(1,4) if fa(j-q_,i)!='#'),9)            # unter begehbaren Feldern und Wolken bleibt der Rand niedrig
            if frei==1: n=r.choice(['busch','busch2','fels3','busch'])
            elif frei<4 and not n.endswith('_k'): n+='_k'
            X,Y=i*32+r.randint(0,32),j*32+30+r.randint(-10,6)
            if fa(j,i-1)=='=' : X=i*32+22
            if fa(j,i+1)=='=' : X=i*32+8
            ding(n,X,Y,dunkel=min(.38,.1*max(0,tief[j,i]-1)),spiegel=r.random()<.5)
        if fa(j+1,i) not in '#~=' and r.random()<.75: ding(r.choice(['busch','busch2','fels3','halme1','fels1','halme2']),i*32+r.randint(4,28),j*32+37,unter=4)
for n,i,j,*q_ in K_.get('gross',[]): ding(n,i*32,j*32,**(q_[0] if q_ else {}))
# ---------- Teefelder und Kleinteile aus dem Raster ----------
for j in K_.get('teehecken',[]):
    for q in range(4): ding('teehecke',12*32+28+q*56,j*32+32,f=1.02,spiegel=q%2)
for j in range(h):
    for i,c in enumerate(Z[j]):
        X,Y=i*32+16,j*32+30;q=r.random()
        if c==',' and K_.get('gras_weich'):                                  # am Rand niedriger und lichter, einzelne Halme ueber die Kante, innen Luecken mit Blueten
            nb=[(a,b) for a,b in((-1,0),(1,0),(0,-1),(0,1)) if fa(j+b,i+a)!=','];ho=1-.13*min(2,len(nb))
            if not nb and r.random()<.12: ding(r.choice(['enzian','halme2']),X+r.randint(-5,5),Y-2);ding('hoch',X+r.choice((-11,11)),Y-12,f=.7)
            else:
                for a,b in((-9,-12),(8,-6),(-4,2)):
                    if len(nb)>1 and r.random()<.34: continue
                    ding('hoch',X+a+r.randint(-4,4),Y+b+r.randint(-3,3),f=ho*r.uniform(.8,1.),spiegel=r.random()<.5)
            for a,b in nb:
                if fa(j+b,i+a) in '.*' and r.random()<.7: ding(r.choice(['hoch','halme1','halme1']),X+a*r.randint(18,27)+(b!=0)*r.randint(-12,12),Y+b*r.randint(12,22)-(a!=0)*r.randint(0,12),f=r.uniform(.42,.6),spiegel=r.random()<.5)
        elif c==',':
            for a,b in((-9,-12),(8,-6),(-4,2)): ding('hoch',X+a,Y+b,f=.9)
        elif c=='u': ding(r.choice(['busch','busch2']),X,Y)
        elif c=='Y':                                                        # Bambus am Weg zur Schonung
            q_=Image.new('RGBA',(46,62));dq=ImageDraw.Draw(q_)
            for a in sorted(r.sample(range(8,38),5)):
                o_=r.randint(3,20);dq.rectangle((a-2,o_,a+2,60),fill=(38,58,30,255));dq.rectangle((a-1,o_+1,a+1,59),fill=(112,150,58,255));dq.line((a-1,o_+1,a-1,59),fill=(176,196,92,255))
                for b_ in range(o_+9,58,11): dq.line((a-2,b_,a+2,b_),fill=(48,74,34,255))
                for b_ in range(o_,40,7):
                    s_=r.choice((-1,1));dq.polygon([(a,b_+4),(a+s_*5,b_),(a+s_*11,b_+5),(a+s_*5,b_+4)],fill=r.choice([(74,116,44,255),(104,146,54,255),(150,178,72,255)]))
            D.append((Y,q_,X-23,Y-61,'bambus'))
        elif c=='^' and K_.get('wind'): ding('o_schutzfels',X,Y+4);L.append((X,Y-12,40))
        elif c=='^' and K_.get('fels'): ding(K_['fels'],X,Y+2)
        elif c in '^T': ding('fels3',X,Y,f=1.15)
        elif c=='A': ding('steinlaterne',X,Y);L.append((X,Y-28,54))
        elif c=='S': ding('schild',X,Y)
        elif c=='n': ding('bank',X,Y)
        elif c=='x': ding('kiste',X,Y)
        elif c=='q': ding('stumpf',X,Y)
        elif c=='w': ding('brunnen',X,Y+6)
        elif c=='*': [ding(r.choice(['enzian','halme2','enzian']),X+a,Y-b) for a,b in((-8,3),(7,8),(2,-3))]
        elif c=='.' and q<.05: ding(r.choice(['steinturm','fels2','steine','enzian','halme2']),X,Y)
for i,j in K_.get('mauern',[]): ding('mauer',i*32,j*32-2,f=.98)
if 'mauern' not in K_:                                                       # Mauern dort, wo im Raster L steht
    for j in range(h):
        i=0
        while i<w:
            n_=0
            while i+n_<w and Z[j][i+n_]=='L': n_+=1
            if n_:
                st_=max(1,round(n_/3.9));br=n_*32/st_
                for q in range(st_):
                    b=bild('mauer');b=beschneit(b,'mauer') if SCHNEE else b;bb=b.crop((0,0,min(b.width,round(br)+2),b.height)) if br<b.width else b.resize((round(br)+2,b.height),Image.NEAREST);D.append((j*32+30,bb,round(i*32+q*br),j*32+31-b.height,'mauer'))
            i+=max(1,n_)
for a_,b_,c_,d_,s_ in BEET:
    for j in range(b_+10,d_+4,14):
        for i in range(a_+(16 if s_=='tee' else 12),c_-4,24): ding('teehecke' if s_=='tee' else 'fels2',i+r.randint(-1,1),j+3,f=.36 if s_=='tee' else .55)
for X,Y in K_.get('laub',[]):
    for _ in range(4): ding('halme2',X+r.randint(-13,13),Y+r.randint(-6,6),f=r.choice([.7,.9]))
# ---------- Spuren der Bewohner ----------
SP=K_['spuren']
for g in [*SP['haus'].values(),SP['frei']]:
    for n,i,j in g: ding(n,i*32,j*32,unter=3)
for n,i,j,sp in SP.get('wolken',[]): ding(n,i*32,j*32,unter=2,spiegel=sp,f=.95)
for i,j in K_.get('laternen',[]): k=bild('laternenschnur');D.append((int(j*32)+40,k,int(i*32-k.width/2),int((j-1.3)*32),'laternenschnur'));L.append((i*32,(j-.5)*32,80))
for a_,b_,j in K_.get('fahnen',[]):                                          # bunte Fahnen ohne Schrift zwischen zwei Stangen
    ww=int((b_-a_)*32)+8;q_=Image.new('RGBA',(ww,92));dq=ImageDraw.Draw(q_);FA=[(208,84,72),(240,196,84),(238,234,220),(94,162,110),(78,132,190)]
    for X in(3,ww-5): dq.rectangle((X-1,4,X+2,91),fill=(74,50,40,255));dq.line((X,5,X,90),fill=(168,122,82,255));dq.ellipse((X-2,0,X+3,5),fill=(236,190,84,255),outline=(74,50,40,255))
    yy=lambda X:9+np.sin(np.pi*X/ww)*17
    dq.line([(X,yy(X)) for X in range(3,ww-4,3)],fill=(74,50,40,255))
    for i,X in enumerate(range(12,ww-18,18)):
        f_=FA[i%5];Y=yy(X+6);dq.polygon([(X,Y),(X+12,Y),(X+12,Y+13),(X+8,Y+10),(X+4,Y+14),(X,Y+11)],fill=f_+(255,),outline=(66,46,52,255));dq.line((X+2,Y+2,X+2,Y+9),fill=tuple(min(255,v+34) for v in f_)+(255,))
    D.append((int(j*32),q_,int(a_*32)-4,int(j*32)-92,'fahnen'))
if K_.get('zunge'):                                                          # die Zunge des Bergs: begehbar, haengt aus dem Mund ueber Weg und Wolken
    cx_,y0_,y1_,bw=K_['zunge'];lg=int((y1_-y0_)*32);yy,xx=np.mgrid[:lg,:bw+20].astype(float);mi_=(bw+20)/2;v=yy/lg;hb=bw/2*(.9+.1*np.clip(v*4,0,1))+2.2*np.sin(yy/37);rest=np.clip((lg-3-yy)/(bw*.5),0,1);hb=hb*np.sqrt(1-(1-rest)**2);d_=np.abs(xx-mi_-3*np.sin(yy/60))/np.maximum(hb,.1);m=d_<1
    rz=nd.zoom(np.random.RandomState(6).rand(lg//4+3,(bw+20)//4+3),4,order=1)[:lg,:bw+20];li_=.72-.5*np.clip(d_-.55,0,1)-.22*(xx-mi_)/hb.clip(1)*.6+.16*np.clip(1-np.abs(d_-.42)/.2,0,1)*(xx<mi_)-.3*np.clip(1-np.abs(xx-mi_-3*np.sin(yy/60))/4,0,1)*(v<.86)+(rz>.8)*.1-.28*np.clip(1-yy/40,0,1);li_=np.round(li_.clip(0,1)*8)/8
    F_=np.array([[98,38,58],[146,58,76],[186,84,98],[214,112,122],[232,142,146],[246,176,172],[252,206,198]],float);zg=np.zeros((lg,bw+20,4),np.uint8);zg[...,:3]=np.dstack([np.interp(li_,np.linspace(0,1,7),F_[:,i]) for i in range(3)]);rn=m&~nd.binary_erosion(m,iterations=2,border_value=0);rn[:4]=False;zg[rn,:3]=(74,28,46);zg[...,3]=m*255
    X0=int(cx_*32-(bw+20)/2);D.append((int(9*32+4),Image.fromarray(zg),X0,int(y0_*32),'zunge'));sq=Image.new('L',(W,HH));sq.paste(Image.fromarray((m*110).astype(np.uint8)),(X0+12,int(y0_*32)+14));sch=Image.fromarray(np.maximum(np.array(sch),np.array(sq)))
for X,Y,b_,h_ in K_.get('haube',[]):                                          # dicke Wolke, die den oberen Teil eines Turms verdeckt (immer gleich geformt)
    rp=np.random.RandomState(4);yy,xx=np.mgrid[:h_,:b_].astype(float);m=np.zeros((h_,b_),bool);sh=np.zeros((h_,b_))
    for i_ in range(70):
        w_=rp.uniform(0,6.28);q_=np.sqrt(rp.rand())*.98;rr=rp.uniform(20,34);X1=b_/2+np.cos(w_)*q_*(b_/2-rr-1);Y1=h_/2+np.sin(w_)*q_*(h_/2-rr-1)
        d_=np.hypot(xx-X1,yy-Y1)/rr;in_=d_<1;v=(1-.5*(d_**2)-.30*((yy-Y1)/rr)-.18*((xx-X1)/rr)).clip(0,1);sh[in_]=v[in_];m|=in_
    sh=np.round((sh*.86+.14-.22*np.clip(yy/h_-.62,0,1)*2).clip(0,1)*9)/9;F_=np.array([[126,150,206],[164,186,226],[204,218,240],[238,240,244],[255,251,240]],float);cg=np.zeros((h_,b_,4),np.uint8);cg[...,:3]=np.dstack([np.interp(sh,np.linspace(.1,.95,5),F_[:,i]) for i in range(3)]);cg[...,3]=m*255
    D.append((HH*2,Image.fromarray(cg),int(X*32-b_/2),int(Y*32-h_/2),'zunge'))
fg=json.load(open(sys.argv[3])) if len(sys.argv)>3 else []
sd=ImageDraw.Draw(sch)
for i,j,look,dr in fg: b=Image.open(look).convert('RGBA').crop((48*3*dr,0,48*3*dr+48,56));sd.ellipse((i*32+4,j*32+21,i*32+30,j*32+33),fill=120);D.append((j*32+30,b,i*32-8,j*32-26,'figur'))
for Y,b,X,T,n in D:
    if n in OHNE or n[:2] in('t_','g_') or n in('halme1','halme2','enzian','berggesicht'): continue
    sd.ellipse((X+b.width*.14,Y-7,X+b.width*.98,Y+5),fill=85)
sa=np.array(sch.filter(ImageFilter.GaussianBlur(2))).astype(float)/255;g=np.array(bild_).astype(float);g[...,:3]=g[...,:3]*(1-sa[...,None])+np.array([46,38,58])*sa[...,None];bild_=Image.fromarray(g.astype(np.uint8))
for Y,b,X,T,n in sorted(D,key=lambda q:q[0]):
    c=(max(0,-X),max(0,-T));X,T=max(0,X),max(0,T)
    if c[0]<b.width and c[1]<b.height and X<W and T<HH: bild_.alpha_composite(b,(X,T),c)
# ---------- Licht: Morgensonne von links oben, Dunst am Rand, Lampenschein ----------
a=np.array(bild_)[...,:3].astype(float);a*=np.array([1.,1.,1.02]) if SCHNEE else np.array([1.03,1.,.95])
du=np.clip((rausch(120,41)-.56)*3,0,1)*np.clip(np.maximum(np.abs(x-W/2)/(W/2),np.abs(y-HH/2)/(HH/2))*2.6-1.7,0,1);du=nd.gaussian_filter(du,10)[...,None]*.6;a=a*(1-du)+np.array([238,238,242])*du
ds=np.clip(nd.gaussian_filter((wolke&(ab>ti-6)).astype(float),9)*1.5-.35,0,1)*np.clip(1.15-np.abs(ab-ti-2)/26,0,1)*(.55+.7*rausch(26,81));ds=(nd.gaussian_filter(ds,3)*np.where(ab<999,1,0))[...,None].clip(0,.85);
if K_.get('zunge'): c_=K_['zunge'];q_=(np.abs(x-c_[0]*32)<c_[3]/2+12)&(y>c_[1]*32)&(y<c_[2]*32);ds=ds*(1-nd.gaussian_filter(q_.astype(float),5))[...,None]

for x0_,y0_,x1_,y1_ in K_.get('stege',[]): ds[int(y0_*32)-4:int(y1_*32)+4,int(x0_*32)-4:int(x1_*32)+4]=0
a=a*(1-ds)+np.array([236,240,248])*ds
if K_.get('nebel'):                                                          # Nebelbaenke, die quer ueber die Karte ziehen
    nb=nd.zoom(np.random.RandomState(77).rand(HH//46+3,W//210+3),(46,210),order=3)[:HH,:W];nb=(np.clip((nb-.52)*3.2,0,1)*(.6+.5*rausch(60,78)))[...,None].clip(0,1)*K_['nebel'];a=a*(1-nb)+np.array([232,236,244])*nb
st=sum(q*np.exp(-(((x-y*.55)-p)/b)**2) for p,b,q in((-90,60,.8),(210,46,.6),(430,80,1),(760,56,.7)));a+=(st*np.clip(1.05-y/HH,0,1))[...,None]*np.array([26,20,8])
if K_.get('wind'):
    wi=Image.new('RGBA',(W,HH));dw=ImageDraw.Draw(wi);rp=np.random.RandomState(31)
    for _ in range(30):
        X,Y,l_=rp.randint(0,W-260),rp.randint(60,HH-60),rp.randint(150,300);A_=rp.uniform(5,12);ph=rp.uniform(0,6)
        P_=[(X+s_,Y+np.sin(s_/62+ph)*A_) for s_ in range(0,l_,3)]
        for i_ in range(len(P_)-1): dw.line((P_[i_],P_[i_+1]),fill=(255,255,255,int(225*np.sin(np.pi*i_/len(P_)))),width=2)
        if rp.rand()<.6:
            X2,Y2=P_[-1];dw.arc((X2-9,Y2-17,X2+9,Y2+1),-90,90,fill=(255,255,255,190),width=2)
        for _ in range(rp.randint(4,9)):
            s_=rp.randint(len(P_));X2,Y2=P_[s_][0]+rp.randint(-8,8),P_[s_][1]+rp.randint(-13,13);c_=[(224,120,44),(240,184,60),(196,76,44),(150,158,60)][rp.randint(4)];dw.polygon([(X2-4,Y2+1),(X2,Y2-3),(X2+5,Y2-1),(X2+1,Y2+2)],fill=c_+(255,),outline=tuple(v//2 for v in c_)+(255,))
    wi=np.array(wi).astype(float);q=wi[...,3:]/255;a=a*(1-q)+wi[...,:3]*q
for X,Y,q in L: a+=np.exp(-((x-X)**2+((y-Y)*1.2)**2)/(q*.6)**2)[...,None]*np.array([34,20,2])
if K_.get('wendel'):                                                         # Wendelstein: bis zu dieser Zeile sehen alle Stockwerke genau gleich aus
    b_,bis,vor=K_['wendel'];b_*=32;u=bis*32;q=np.repeat(np.clip((u+40-np.arange(u+40))/40,0,1)[:,None,None],b_,1);t0,t1=int(6.4*32),int(14.6*32);q[int(8.4*32):,t0:t1]=0   # der Turm selbst bleibt je Stockwerk eigen
    for n_ in range(W//b_):
        if n_!=vor: a[:u+40,n_*b_:(n_+1)*b_]=a[:u+40,n_*b_:(n_+1)*b_]*(1-q)+a[:u+40,vor*b_:(vor+1)*b_]*q
Image.fromarray(a.clip(0,255).astype(np.uint8)).save(sys.argv[2])
