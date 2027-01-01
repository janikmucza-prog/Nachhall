# leer2.py : wie leer.py, fuer Lichttempel (Sandstein und Messing) und Farbentempel (helle Fliesen, Mohn und Kornblumen auf den Mauern). Ergebnis licht/leer und farbe/leer
import json,os,random,math
from PIL import Image,ImageDraw,ImageFilter,ImageChops
H=os.path.dirname(os.path.abspath(__file__));T1=Image.open(f'{H}/../innen/bilder/tempel1.png').convert('RGB');hell=lambda c,t:tuple(max(0,min(255,int(v+t))) for v in c)
saeule=T1.crop((64,182,96,254))
def mal(im,c): g=im.convert('L').point(lambda v:min(255,int(v*1.55)));return Image.merge('RGB',[g.point(lambda v,k=k:v*k//255) for k in c])
ART={'licht':dict(boden=[(236,212,160),(228,202,148),(242,222,176),(224,194,140)],fuge=(176,140,88),kopf=(126,78,44),kopf2=(150,96,54),front=(222,166,84),sims=(250,216,136),rand=(244,206,122),saeule=(255,226,164)),
     'farbe':dict(boden=[(238,230,208),(230,220,196),(244,238,220),(226,214,188)],fuge=(176,160,132),kopf=(46,92,44),kopf2=(62,112,52),front=(178,112,86),sims=(244,214,178),rand=(232,200,164),saeule=(255,246,226))}
SONNEN={}
for n,P in json.load(open(H+'/plan.json')).items():
    art='licht' if 'licht' in n else 'farbe' if 'farbe' in n else None
    if not art: continue
    A=ART[art];p=P['plan'];h,w=len(p),len(p[0]);R=random.Random(n);o=Image.new('RGB',(w*32,h*32));d=ImageDraw.Draw(o)
    rand=lambda x,y:x in(0,w-1) or y in(0,h-1);W=lambda x,y:not(0<=x<w and 0<=y<h) or p[y][x] in '|=' or (p[y][x] in 'pq' and rand(x,y))
    for y in range(h):
        for x in range(w):
            if W(x,y): continue
            X,Y=x*32,y*32;c=hell(R.choice(A['boden']),R.randint(-5,5));d.rectangle((X,Y,X+31,Y+31),fill=A['fuge']);d.rounded_rectangle((X+1,Y+1,X+30,Y+30),3,fill=c);d.line((X+3,Y+2,X+28,Y+2),fill=hell(c,14));d.line((X+3,Y+29,X+28,Y+29),fill=hell(c,-22))
            if R.random()<.3: a,b=X+R.randint(4,26),Y+R.randint(3,10);[d.line((a,b,a:=a+R.randint(-6,6),b:=b+R.randint(3,8)),fill=hell(c,-48)) for _ in range(3)]
            if R.random()<.25: [d.point((X+R.randint(3,28),Y+R.randint(3,28)),fill=hell(c,-34)) for _ in range(9)]
            if W(x,y-1): s=Image.new('RGBA',(32,10));ImageDraw.Draw(s).rectangle((0,0,32,10),fill=(70,40,30,110));o.paste(s.convert('RGB'),(X,Y),s.split()[3])
    for y in range(h):
        for x in range(w):
            if not W(x,y): continue
            X,Y=x*32,y*32;vorn=not W(x,y+1);d.rectangle((X,Y,X+31,Y+31),fill=A['kopf'])
            if art=='licht':
                for j in range(2):
                    for i in range(-1,2): a=X+i*22+(j+y)%2*11+x%2*6;d.rectangle((max(a,X),Y+j*16,min(a+20,X+31),Y+j*16+14),fill=hell(A['kopf2'],R.randint(-12,10))) if a+20>X and a<X+31 else 0
            if vorn:
                d.rectangle((X,Y+6,X+31,Y+31),fill=hell(A['front'],-50))
                for j in range(2):
                    for i in range(-1,2):
                        a=max(X,X+i*20+j*10);e=min(a+18,X+31)
                        if e>a: d.rectangle((a,Y+10+j*11,e,Y+19+j*11),fill=hell(A['front'],R.randint(-10,10)))
                d.rectangle((X,Y,X+31,Y+8),fill=A['sims']);d.line((X,Y+9,X+31,Y+9),fill=hell(A['front'],-90))
                if art=='farbe': c=(206,52,40) if x<w/2 else (46,92,204);d.rectangle((X,Y+20,X+31,Y+22),fill=c)
            for a,b,q in((-1,0,(X,Y,X+4,Y+31)),(1,0,(X+27,Y,X+31,Y+31)),(0,-1,(X,Y,X+31,Y+5))):
                if not W(x+a,y+b): d.rectangle(q,fill=A['rand'])
    M=[(x,y) for y in range(h) for x in range(w) if W(x,y) and W(x,y+1) and p[y][x]=='|'];voll=[q for q in M if all(W(q[0]+a,q[1]+b) for a in(-1,0,1) for b in(-1,0,1))]
    if art=='licht':                                                         # Sonnenscheiben und Messingringe auf dicken Mauern, dazu trockenes Gras
        weg=[]
        for x,y in R.sample(voll,len(voll)):
            if x in(0,w-1) or y in(0,h-1) or len(weg)>6 or any(abs(x-a)+abs(y-b)<4 for a,b in weg): continue
            weg.append((x,y));SONNEN.setdefault(n,[]).append((x,y));X,Y=x*32+16,y*32+16
            for i in range(12): t=i*math.pi/6;d.line((X,Y,X+15*math.cos(t),Y+15*math.sin(t)),fill=(232,170,60),width=3)
            d.ellipse((X-9,Y-9,X+9,Y+9),fill=(246,200,84),outline=(110,62,28));d.ellipse((X-4,Y-4,X+4,Y+4),fill=(206,240,248))
        for x,y in R.sample(M,len(M)//4):
            X,Y=x*32+R.randint(8,24),y*32+26
            for i in range(9): d.line((X,Y,X+(i-4)*3,Y-R.randint(8,16)),fill=R.choice([(222,150,52),(198,108,40),(238,184,84)]),width=2)
    else:                                                                    # Blumenbeete auf den Mauern: links Mohn, rechts Kornblumen, in der Mitte beides
        for x,y in M:
            for _ in range(9): a,b=x*32+R.randint(3,28),y*32+R.randint(3,28);d.ellipse((a-4,b-4,a+4,b+3),fill=hell((66,122,52),R.randint(-24,26)))
            for _ in range(6):
                a,b=x*32+R.randint(4,27),y*32+R.randint(4,27);rot=R.random()<(.95 if x<w/2-2 else .05 if x>w/2+1 else .5);c=(218,48,38) if rot else (58,98,226);d.ellipse((a-4,b-4,a+4,b+4),fill=hell(c,-50));d.ellipse((a-3,b-4,a+3,b+2),fill=c);d.ellipse((a-1,b-2,a+1,b),fill=(40,24,30) if rot else (190,210,255))
    for y in range(h):
        for x in range(w):
            if p[y][x]=='m': d.rectangle((x*32,y*32,x*32+31,y*32+63),fill=(255,246,214));d.rectangle((x*32+3,y*32+3,x*32+28,y*32+60),outline=(214,186,130))
            if p[y][x]=='o': o.paste(mal(saeule,A['saeule']),(x*32,y*32-42))
    os.makedirs(f'{H}/{art}/leer',exist_ok=True);o.save(f'{H}/{art}/leer/{n}.png');json.dump({'D':[],'z':p},open(f'{H}/{art}/leer/{n}.json','w'))
json.dump(SONNEN,open(f'{H}/licht/sonnen.json','w'))
