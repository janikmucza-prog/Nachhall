# dorfbild.py LEERESBILD ZIEL : setzt Stelzenried aus den gemalten Stuecken zusammen (Probebild). LEERESBILD = Karte nur mit Wasser und Wald
import sys,os
import numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as nd
H=os.path.dirname(os.path.abspath(__file__));F=32
Z='''#############1##############
##~~~~~~~~~~~B~~~~~~~~~~~~##
#~~RRRRR~~~~~B~~~~~RRRRR~~~#
#~~RRRRR~~~~~B~~~~~RRRRR~~~#
#~~WWDWW~~~~~B~~~~~WWDWW~~~#
#~~BBBBBBBBBBBBBBBBBBBBB~~~#
#~~BlBBB~~~~BBB~~~BBBBlB~~~#
#~~~~B~~~~BBBBBBB~~~~B~~~~~#
#~~~~B~~~BBBB2BBBB~~~B~~~~~#
#~~~~B~~~BlBBBBMlB~~~B~~~~~#
#~~BBBBB~BBBBBB4BB~~~B~~~~~#
#~~BB3BBBBBBBBBBBBBBBBBBB~~#
#~~BBBBB~~BBBBBB~~~~BB5BB~~#
#~~~~~~~~~~~BB~~~~~~BBBBB~~#
#~RRRRR~~~~~BBRRRRR~~~B~~~~#
#~RRRRR~~~~~BBRRRRR~BBB~~~~#
#~WWDWW~~~~~BB~~~~~~B6B~~~~#
#~~~BBBBBBBBBB~~~~~~BBB~~~~#
#~~~~~~~~~~~BB~~~~~~~B~~~~~#
#~~~~~~~~~~~BB~~~~~~~B~~~~~#
############7########8######'''.split('\n')
Z[13]='#~~~~~~~~~~~BB~RRRRRBBBBB~~#';Z[14]='#~RRRRR~~~~~BB~RRRRR~~B~~~~#';Z[15]='#~RRRRR~~~~~BB~WWDWWBBB~~~~#';Z[16]='#~WWDWW~~~~~BBBBBBBBB6B~~~~#'
b=np.array(Image.open(sys.argv[1]).convert('RGB')).astype(float);h,w=b.shape[:2];r=np.random.default_rng(7)
D=np.zeros((h,w),bool)
for y,z in enumerate(Z):
    for x,c in enumerate(z):
        if c in 'BlM23456' : D[y*F:y*F+F,x*F:x*F+F]=True
# Planken: aus der gemalten Flaeche einzelne Bretter schneiden und mit wechselnden Stoessen verlegen
p=Image.open(f'{H}/roh/planken_1.png').convert('RGB').resize((160,160),Image.LANCZOS);p=np.array(p).astype(float)
zeil=p.mean((1,2));gl=nd.minimum_filter1d(zeil,9);fug=[i for i in range(160) if zeil[i]==gl[i] and zeil[i]<zeil.mean()-12]
stk=[p[a+1:c] for a,c in zip(fug,fug[1:]) if 12<c-a<30];BH=16;B=[]
for q in stk: B.append(np.array(Image.fromarray(q.astype(np.uint8)).resize((160,BH-1),Image.BOX)).astype(float))
deck=np.zeros_like(b)
for y in range(0,h,BH):
    x=-int(r.integers(0,90))
    while x<w:
        L=int(r.integers(70,130));q=np.roll(B[r.integers(len(B))],int(r.integers(160)),1)[:,:min(L,160)]*(.94+r.random()*.12)*np.array([1.03,1.02,.93]);x0,x1=max(x,0),min(x+L,w)
        if x1>x0:
            deck[y:y+BH-1,x0:x1]=q[:min(BH-1,h-y),x0-x:x1-x];deck[y,x0:x1]*=1.13;deck[y+BH-2,x0:x1]*=.86
            for e in(x,x+L-1):
                if 0<=e<w: deck[y:y+BH-1,e]=[44,30,26]
            for e in(x+3,x+L-4):
                if 0<=e<w: deck[y+4,e]=deck[y+10,e]=[52,38,34]
        x+=L
    if y+BH-1<h: deck[y+BH-1]=[40,28,26]
wald=np.zeros((h,w),bool);wasser=np.abs(b-np.median(b[200:400,300:600].reshape(-1,3),0)).max(-1)<14
frei=nd.binary_opening(wasser|(np.abs(b-np.median(b[200:400,300:600].reshape(-1,3),0)).max(-1)<14),iterations=2)
frei=nd.binary_closing(frei,iterations=9)|nd.binary_erosion(D,iterations=0)&False
def rand(y,x): return Z[y//F][x//F]
offen=np.zeros((h,w),bool)
for y,z in enumerate(Z):
    for x,c in enumerate(z):
        if c in 'BlM23456': offen[y*F:y*F+F,x*F:x*F+F]=True
D&=(frei|(np.indices((h,w))[0]<F*3))|nd.binary_erosion(offen,iterations=6)
# Schatten im Wasser, Stirnbretter und kurze Pfosten
sch=nd.gaussian_filter((np.roll(D,16,0)).astype(float),3)*~D;b*=1-.45*sch[...,None]
front=np.zeros((h,w),bool)
for i in range(1,8): front|=np.roll(D,i,0)
front&=~D&frei;tief=np.zeros((h,w))
for i in range(7,0,-1): tief[np.roll(D,i,0)&~D]=i
for i,c in enumerate([(112,82,60),(92,66,50),(80,57,45),(74,52,42),(64,45,38),(50,35,32),(26,18,24)],1): b[front&(tief==i)]=c
b[front&(np.indices((h,w))[1]%37==0)&(tief<7)]=(48,33,30)
unten=front&(tief==7)
for y,x in zip(*np.where(unten)):
    if x%32 in range(12,20) and y+9<h:
        k=x%32-12;c=[(26,18,24),(120,90,64),(104,76,56),(92,66,50),(84,60,46),(74,52,42),(60,42,36),(26,18,24)][k];b[y:y+9,x]=c;b[y+6:y+9,x]=np.array(c)*.7+np.array([20,34,40])*.3
        if frei[min(y+10,h-1),x]: b[y+9,x]=(110,140,140)
b[D]=deck[D]
ri=D&~nd.binary_erosion(D,iterations=1,border_value=1);r3=D&~nd.binary_erosion(D,iterations=4,border_value=1);b[r3]=b[r3]*.35+np.array([138,104,74])*.65;innen=nd.binary_erosion(D,iterations=4,border_value=1)&~nd.binary_erosion(D,iterations=5,border_value=1);b[innen]*=.62;b[ri]=(30,20,24)
bild=Image.fromarray(b.clip(0,255).astype(np.uint8)).convert('RGBA');licht=np.zeros((h,w));S=[]
def st(n,x,y,sp=False,schatten=True): S.append((y,n,x,sp,schatten))   # x Mitte, y unterste Zeile
def L(x,y,s,k): yy,xx=np.ogrid[:h,:w];licht[:]=np.maximum(licht,k*np.exp(-((xx-x)**2+((yy-y)*1.15)**2)/(2*s*s)))
T=[('stelzen_rasthaus',176,163),('stelzen_stilles_haus',688,163),('stelzen_stelzenhuette',144,547),('stelzen_halle_kerze',560,515)]
for n,x,y in T: st(n,x,y,schatten=None)
for x,y in((144,222),(720,222),(336,318),(540,318)):st('laterne',x,y);L(x+9,y-34,46,.85)
st('marktstand',494,320);L(494,290,40,.45)
for x,y in((176,105),(688,100),(144,470)): L(x,y,58,.45)
L(560,356,46,.3);L(560,500,40,.3)
st('reusen',236,410);st('reusen',772,444);st('boot',310,478,schatten=False);st('boot',626,292,True,False);st('boot',800,566,schatten=False);L(276,462,22,.4);L(660,274,22,.4)
for x,y in((84,262),(262,268),(806,296),(228,520),(352,540),(822,420),(474,120),(596,250),(72,392)): st('schilf',x,y,x%64<32,False)
for x,y in((130,300),(226,318),(622,336),(764,336),(300,520),(806,494),(536,106),(770,520)): st('seerosen',x,y,x%56<28,False)
st('weide',338,150,schatten=False);L(320,108,30,.35)
for x,y in((292,262),(572,262),(100,418),(252,328),(796,356),(796,452),(388,612),(444,540),(642,582),(732,582)): st('pfahl',x,y,schatten=False)
for y,n,x,sp,sc in sorted(S,key=lambda s:s[0]):
    q=Image.open(f'{H}/{n}.png');q=q.transpose(Image.FLIP_LEFT_RIGHT) if sp else q;X,Y=int(x-q.width//2),int(y-q.height)
    if sc is None:                                                       # Haus auf Stelzen: Wasser darunter dunkel, Ringe an den Fuessen
        u=np.array(q)[...,3]>0;s=Image.new('RGBA',bild.size,(0,0,0,0));d=ImageDraw.Draw(s);d.ellipse((X+8,y-50,X+q.width-8,y+4),fill=(10,20,28,120));bild=Image.alpha_composite(bild,s);d=ImageDraw.Draw(bild)
        for i in range(3,q.width-9,2):
            ys=np.where(u[:,i])[0]
            if len(ys) and ys[-1]>q.height*.8 and abs(i-q.width/2)>30 and not u[ys[-1],max(0,i-8)]: d.line((X+i-3,Y+ys[-1]+1,X+i+11,Y+ys[-1]+1),fill=(104,138,140,255))
    elif sc:
        s=Image.new('RGBA',bild.size,(0,0,0,0));ImageDraw.Draw(s).ellipse((X+4,y-6,X+q.width+6,y+5),fill=(16,14,20,95));bild=Image.alpha_composite(bild,s)
    elif n!='seerosen':
        d=ImageDraw.Draw(bild);d.line((X+2,y,X+q.width-2,y),fill=(96,128,130,255))
    bild.alpha_composite(q,(X,Y))
a=np.array(bild.convert('RGB')).astype(float);stufe=np.round(licht*7)/7                 # Lichtschein in weichen Stufen, passend zu Spielpunkten
a=a*(.93+.34*stufe[...,None])+np.array([64,34,6])*stufe[...,None]*.55;Image.fromarray(a.clip(0,255).astype(np.uint8)).save(sys.argv[2])
