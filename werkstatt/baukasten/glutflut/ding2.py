# ding2.py : schneidet die Stuecke aus stueck2/ auf Spielgroesse. Lichttempel und Andenken nach ding/, kleine Spiele nach spiele/
import os,sys
import numpy as np
from PIL import Image,ImageEnhance
from scipy import ndimage as nd
H=os.path.dirname(os.path.abspath(__file__));sys.argv=['x','-'];sys.path[:0]=[H+'/../asche/rand',H+'/../../unterblau'];os.makedirs(H+'/spiele',exist_ok=True)
from ausschneiden import frei
from klein import klein
Z=dict(spiegel=1,spiegelfest=1,auge_zu=1,auge_auf=3,lampe_rechts=2,lampe_unten=1,lampe_oben=1,fenster=3,tor=1,tor_offen=3,gf_prisma=2,gf_knopf=1,steinblock=1,schluessel=3,falltuer=1,labtor_zu=2,labtor_auf=1,labboden=1,labdach=2,labwand=1,spurboden=1)
roh=lambda n:f'{H}/stueck2/roh/{n}_{Z[n]}.png';aus=lambda n,im,o='ding':im.save(f'{H}/{o}/{n}.png')
def schnitt(n,w,h,f=48,voll=0,unten=1):
    a,m=frei(roh(n),schein=60);y,x=np.where(m);s=np.s_[y.min():y.max()+1,x.min():x.max()+1];a=a[s];m=m[s]
    if voll: g=(w*16,h*16);a=np.array(Image.fromarray(a.clip(0,255).astype(np.uint8)).resize(g,Image.LANCZOS)).astype(float);m=np.array(Image.fromarray(m).resize(g))
    a=np.pad(a,((1,1),(1,1),(0,0)),mode='edge');m=np.pad(m,1);o=Image.fromarray(klein(a,m,(w+2,h+2),f));o=o.crop(o.getbbox())
    if voll: o=o.resize((w,h),0)
    c=Image.new('RGBA',(w,h));c.paste(o,((w-o.width)//2,h-o.height if unten else (h-o.height)//2));return c
def ton(c,h=1,s=1,k=1): r=ImageEnhance.Contrast(ImageEnhance.Color(ImageEnhance.Brightness(c.convert('RGB')).enhance(h)).enhance(s)).enhance(k).convert('RGBA');r.putalpha(c.getchannel('A'));return r
def gold(c):                                                               # der Drehspiegel bekommt einen goldenen Rahmen, damit man ihn vom festen unterscheidet
    q=np.array(c).astype(float);r=q[...,0]>q[...,2]+12;oben=np.arange(40)[:,None]<31;g=r&oben;q[g,:3]=q[g,:3]*np.array([1.75,1.6,1.25])+np.array([14,8,0]);return Image.fromarray(q.clip(0,255).astype(np.uint8))
for n,q in(('spiegel','spiegel'),('spiegelfest','spiegelfest')): c=gold(ton(schnitt(n,32,40),1.12,1.05)) if n=='spiegel' else ton(schnitt(n,32,40),1.12,1.05);aus(q+'_a',c);aus(q+'_b',c.transpose(0))
for n,h in(('auge_zu',1.3),('auge_auf',1.15),('lampe_unten',1.12),('lampe_oben',1.15)): aus(n,ton(schnitt(n,32,40),h,1.05))
c=ton(schnitt('lampe_rechts',32,40),1.12);aus('lampe_rechts',c);aus('lampe_links',c.transpose(0))
f=Image.new('RGBA',(32,48));f.paste(ton(schnitt('fenster',32,36,voll=1),1.12),(0,12));aus('fenster',f)
aus('tor_stein',ton(schnitt('tor',32,48,voll=1),1.02,1.1));o=schnitt('tor_offen',32,13,voll=1);f=Image.new('RGBA',(32,48));f.paste(o,(0,32));aus('tor_stein_offen',f)
aus('gf_prisma',ton(schnitt('gf_prisma',30,30,64,unten=0),1,1.25).crop((-1,-1,31,31)));aus('gf_knopf',ton(schnitt('gf_knopf',30,30,unten=0),1.1).crop((-1,-1,31,31)))
# kleine Spiele
aus('steinblock',ton(schnitt('steinblock',16,16,24,voll=1),1.35),'spiele');aus('steinblock_gross',ton(schnitt('steinblock',32,32,32,voll=1),1.35),'spiele')
aus('schluessel',ton(schnitt('schluessel',26,26,unten=0),1.12).crop((-3,-3,29,29)),'spiele');aus('falltuer',ton(schnitt('falltuer',32,32,voll=1),1.25),'spiele')
for n in('labtor_zu','labtor_auf'): aus(n,ton(schnitt(n,32,32,64,voll=1),1.05),'spiele')
scharf=lambda t:t+.6*(t-nd.gaussian_filter(t,(1,1,0),mode='wrap'));T=lambda t:Image.fromarray(t.clip(0,255).astype(np.uint8))
def naht(n,fx,fy,hoch=1):
    t=np.array(Image.open(roh(n)).convert('RGB').crop((0,0,44*fx,44*fy)).resize((44,44),Image.LANCZOS)).astype(float);w=np.linspace(0,1,12)[:,None,None]
    if hoch: k=t[:32].copy();k[:12]=t[:12]*w+t[32:]*(1-w);t=k
    t=t[:32].transpose(1,0,2);k=t[:32].copy();k[:12]=t[:12]*w+t[32:]*(1-w);return scharf(k.transpose(1,0,2))
aus('labboden',T(naht('labboden',8,8)*1.12),'spiele');aus('labdach',T(naht('labdach',6,6)*.8),'spiele')
w=naht('labwand',8,12,0);w[:3]=(214,206,244);w[3]=(60,52,92);w[28:]*=np.linspace(.8,.45,4)[:,None,None];aus('labwand',T(w*.8),'spiele')
a=np.array(Image.open(roh('spurboden')).convert('RGB').resize((464,272),Image.LANCZOS)).astype(float);b=np.zeros_like(a);g=a.mean((0,1))
for y in range(17):                                                        # jede Platte genau auf ihr 16er Feld, Fugen von Hand, ruhig und dunkel
    for x in range(29): s=np.s_[y*16:y*16+16,x*16:x*16+16];q=a[s];b[s]=np.array([22,27,62])+(q.mean((0,1))-g)*.5+(q-q.mean((0,1)))*.35
b[::16]*=.62;b[:,::16]*=.62;b[1::16]*=1.12;b[:,1::16]*=1.08;aus('spurboden',T(b),'spiele')
