# vorbereiten.py LEER : legt aus den leeren Karten (Ordner LEER, je NAME.png) Vorlagen und Malliste an. Karten ueber 1500 Punkte werden in vier Stuecken mit Ueberlappung gemalt
import sys,os,json
from PIL import Image
H=os.environ.get('ORT') or os.path.dirname(os.path.abspath(__file__));L=sys.argv[1];os.makedirs(H+'/vorlage',exist_ok=True)
VOR="Repaint this top-down video game landscape map as a beautiful, highly detailed hand painted pixel art scene: crisp thin dark outlines, rich colours, clear contrast, rich visible textures of stone, moss, leaves and lava on every surface, plastic soft shading, soft shadows where things meet the ground so that everything grows out of the ground. The dark violet grey volcanic ground is soft ash sand with small pebbles, gentle ripples and tiny grass tufts, the light sandy paths are smooth trodden earth with some flat pebbles. No cracks in the ground, no cracks in the paths. It shows "
NACH=" Same camera, same size, same colours of the ground, the exact position of every path, lake, house, tree, rock and object unchanged, same kind of object at the same place. Paths stay free and clearly readable. No text, no letters, no people, no animals, no new objects."
if os.path.exists(H+'/vor.txt'): VOR=open(H+'/vor.txt').read()
P={'arten':{'karte':{'vor':VOR,'nach':NACH}},'stuecke':{},'karten':{}};r=lambda v:max(256,round(v/64)*64)
for z in open(H+'/texte.txt').read().splitlines():
    n,t=z.split('=',1);a=Image.open(f'{L}/{n}.png').convert('RGB');w,h=a.size;T=[(0,0,w,h)]
    if max(w,h)>1600: b,c=1024,832;T=[(x,y,b,c) for y in(0,h-c) for x in(0,w-b)]
    P['karten'][n]={'mass':[w,h],'teile':T}
    for i,(x,y,b,c) in enumerate(T):
        s=n+('' if len(T)==1 else f'_{i}');v=a.crop((x,y,x+b,y+c));k=max(1,min(2,1024/max(b,c)))
        if k>1: v=v.resize((round(b*k),round(c*k)),Image.LANCZOS)
        v.thumbnail((1152,1152),Image.LANCZOS);v.save(f'{H}/vorlage/{s}.png');P['stuecke'][s]={'art':'karte','vorlage':[s],'malen':[r(b*k),r(c*k)],'text':t}
json.dump(P,open(H+'/stuecke.json','w'),ensure_ascii=False,indent=1);print(len(P['stuecke']),sum(p['malen'][0]*p['malen'][1] for p in P['stuecke'].values())/1e6,'Megapixel')
