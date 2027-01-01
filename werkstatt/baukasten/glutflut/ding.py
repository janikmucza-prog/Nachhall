# ding.py : schneidet die Einzelstuecke auf Spielgroesse (Masse aus docs/glutflut.md), macht nahtlose Becken und die Bewegungsbilder. Ergebnis ding/NAME.png
import os,sys
import numpy as np
from PIL import Image,ImageEnhance
from scipy import ndimage as nd
H=os.path.dirname(os.path.abspath(__file__));sys.argv=['x','-'];sys.path[:0]=[H+'/../asche/rand',H+'/../../unterblau']
from ausschneiden import frei
from klein import klein
roh=lambda n,z:f'{H}/ding/roh/{n}_{z}.png';aus=lambda n,im:im.save(f'{H}/ding/{n}.png')
def stueck(n,z,w,h,f=48,voll=0):
    a,m=frei(roh(n,z),schein=60)
    if voll:                                                               # fuellt die Breite: erst aufs Seitenverhaeltnis ziehen
        y,x=np.where(m);s=np.s_[y.min():y.max()+1,x.min():x.max()+1];g=(w*16,voll*16);a=np.array(Image.fromarray(a[s].astype(np.uint8)).resize(g,Image.LANCZOS)).astype(float);m=np.array(Image.fromarray(m[s]).resize(g))
        a=np.pad(a,((1,1),(1,1),(0,0)),mode='edge');m=np.pad(m,1)
        o=Image.fromarray(klein(a,m,(w+2,voll+2),f));o=o.crop(o.getbbox()).resize((w,voll),0)
    else: o=Image.fromarray(klein(a,m,(w+2,h+2),f));o=o.crop(o.getbbox())
    c=Image.new('RGBA',(w,h));c.paste(o,((w-o.width)//2,h-o.height));return c
def heller(c,h,s=1): r=ImageEnhance.Color(ImageEnhance.Brightness(c.convert('RGB')).enhance(h)).enhance(s).convert('RGBA');r.putalpha(c.split()[3]);return r
for n in('platte','sandplatte'):
    c=heller(stueck(n,1,28,24,voll=23),1.12);aus(n,c);t=Image.new('RGBA',c.size);q=c.crop((0,1,28,24)).resize((28,19),Image.LANCZOS);q.putalpha(q.split()[3].point(lambda v:255 if v>127 else 0));t.paste(q,(0,5));aus(n+'_tief',heller(t,.8))
aus('tor',heller(stueck('tor',1,32,48,voll=48),1.1));o=stueck('tor_offen',2,32,48,voll=13);c=Image.new('RGBA',(32,48));c.paste(o,(0,-3));aus('tor_offen',heller(c,1.12))
h=heller(stueck('hebel',1,28,36),1.12);aus('hebel_l',h);aus('hebel_r',h.transpose(0))
for n in('rot','blau'): aus('stein_'+n,heller(stueck('stein_'+n,1,18,20,24),1.12,1.1))
aus('ziel_glut',stueck('ziel_glut',1,32,32));aus('ziel_flut',stueck('ziel_flut',5,32,32));aus('laterne_glut',heller(stueck('laterne_glut',2,14,20,30),1.25,1.1));aus('laterne_flut',heller(stueck('laterne_flut',2,14,20,30),1.15));aus('eingang',heller(stueck('eingang',1,64,72,64),1.12))
# Steg: die Platten aus der Mitte des gemalten Stegs, dunkle Seiten
a=Image.open(roh('steg',1)).convert('RGB');b=a.crop((290,140,478,140+300)).resize((22,32),Image.LANCZOS);c=Image.new('RGBA',(32,32));q=Image.new('RGBA',(26,32),(38,36,30,255));q.paste(b,(2,0));c.paste(q,(3,0));aus('steg',heller(c,.86))
def naht(n,z,f,x0=60,y0=60):                                                  # 32x32 nahtlos in alle Richtungen
    t=np.array(Image.open(roh(n,z)).convert('RGB').crop((x0,y0,x0+44*f,y0+44*f)).resize((44,44),Image.LANCZOS)).astype(float)
    for _ in(0,1): w=np.linspace(0,1,12)[:,None,None];k=t[:32].copy();k[:12]=t[:12]*w+t[32:44]*(1-w);t=k.transpose(1,0,2)
    return t
T=lambda t:Image.fromarray(t.clip(0,255).astype(np.uint8));scharf=lambda t:t+.6*(t-nd.gaussian_filter(t,(1,1,0),mode='wrap'))
W=scharf(naht('wasser',2,11));yy,xx=np.mgrid[0:32,0:32]
for i in range(3): p=2*np.pi*i/3;u=[yy+1.6*np.sin(2*np.pi*xx/32+p),xx+1.6*np.sin(2*np.pi*yy/32+p+1)];aus(f'wasser_{i+1}',T(np.dstack([nd.map_coordinates(W[...,j],u,order=1,mode='grid-wrap') for j in range(3)])*1.12))
s=scharf(naht('schlick',1,9,330,40));aus('schlick',T((s-s.mean((0,1)))*1.5+np.array([104,128,44])))
G=scharf(naht('glut',1,10));G=(G*np.array([1.0,.8,.8])).clip(0,255)
a,m=frei(roh('flammen',4),schein=60);L,_=nd.label(nd.binary_dilation(m,iterations=4));O=nd.find_objects(L);O=[o for o in O if (o[0].stop-o[0].start)>150];F=[]
for o in O:
    q=np.dstack([a[o],m[o]*255.]).astype(np.uint8);im=Image.fromarray(q);d=np.array(im);r=nd.binary_dilation(~m[o],iterations=9)&m[o]&(d[...,:3].sum(-1)<260);d[r,:3]=(206,62,20);F.append(Image.fromarray(d))
print(len(F),'Flammen')
for i in range(4):
    c=Image.new('RGBA',(32,40));c.paste(T(G*(1+.08*[0,1,0,-1][i])),(0,8))
    for j,(x,y,h) in enumerate(((2,23,20),(18,24,22),(10,32,23),(26,31,21),(3,39,20),(19,39,22))):
        f=F[(i+j*3)%len(F)];g=h+[0,2,-1,1][(i+j)%4];f=f.resize((round(f.width*g/f.height),g),Image.LANCZOS);f.putalpha(f.split()[3].point(lambda v:255 if v>120 else 0))
        for dx in(-32,0,32): c.alpha_composite(f,(0,0)) if 0 else c.paste(f,(x-f.width//2+dx,y-g),f)
    aus(f'feuer_{i+1}',c)
# Steinrand fuer Becken: liegt innen auf dem Beckenfeld, je Seite ein Bild. oben hat zusaetzlich den Schatten der Kante
from PIL import ImageDraw
st=np.array(Image.open(H+'/bilder/gf_wurzel1.png').convert('RGB').crop((96,320,128,352))).astype(float)
def rand(n,quer,hell,schatten=0):
    c=np.zeros((32,32,4));t=st*hell;c[:5,:,:3]=t[13:18];c[:5,:,3]=255;c[0,:,:3]*=1.18;c[4,:,:3]=(30,30,28)
    for x in(0,15,16,31): c[1:4,x,:3]*=.72 if x in(15,31) else 1.1
    for i in range(schatten): c[5+i,:,3]=120*(1-i/schatten);c[5+i,:,:3]=(8,12,16)
    im=Image.fromarray(c.clip(0,255).astype(np.uint8));aus('rand_'+n,im.rotate(quer))
rand('oben',0,1.12,6);rand('links',90,1.05);rand('unten',180,1.22);rand('rechts',270,1.0)
