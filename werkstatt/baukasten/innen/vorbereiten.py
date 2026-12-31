# vorbereiten.py LEER : legt aus den leeren Raumbildern (Ordner LEER, je NAME.png) die Vorlagen und die Malliste stuecke.json an. Beschreibungen in texte.txt, "S=" heisst schlicht: Waende und Boden duerfen ganz neu werden
import sys,os,json
from PIL import Image
H=os.path.dirname(os.path.abspath(__file__));L=sys.argv[1];os.makedirs(H+'/vorlage',exist_ok=True)
VOR="Repaint this top-down video game room as a beautiful, highly detailed hand painted pixel art scene: crisp thin dark outlines, vivid cheerful saturated colours, bright even light, rich visible textures and patterns on every surface, plastic soft shading, small shadows under the furniture. "
TREU=" Keep exactly the same bright colours, keep all patterns of the floor, the walls and the surroundings outside the room, only paint them finer and richer. Same camera, same room outline, same size, the exact position of every single thing unchanged. Every object stays the same kind of object in the same colour at the same place. The free floor stays free."
FREI=" Keep the camera, the size of the room and the exact position of every single piece of furniture unchanged, every object stays the same kind of object in the same colour at the same place, but give walls and floor much more character. The floor is seen from above, only the top strip is the back wall. The free floor stays free, no new objects on the floor."
ZIMMER=" Keep every piece of furniture exactly at its place and in its size, same kind of object, same colour. Nothing else on the floor, nothing hangs into the room, no plants on the floor except the potted ones. View from above, no perspective."
NACH=" No light rays, no people, no text, no letters, no numbers."
P={'arten':{'treu':{'vor':VOR,'nach':TREU+NACH},'schlicht':{'vor':VOR,'nach':FREI+NACH}},'stuecke':{}}
P['arten']['zimmer']={'vor':VOR,'nach':ZIMMER+NACH}
for z in open(H+'/texte.txt').read().splitlines():
    n,t=z.split('=',1);s=t[:2] in('S=','Z=');zi=t[:2]=='Z=';t=t[2:] if s else t;a=Image.open(f'{L}/{n}.png').convert('RGB');k=max(1,min(1024/max(a.size),3.4)) if max(a.size)<1024 else 1.0
    b,h=[max(256,round(v*k/64)*64) for v in a.size];v=a.resize((b,h),Image.LANCZOS)
    if max(b,h)>1024: q=1024/max(b,h);v=v.resize((round(b*q),round(h*q)),Image.LANCZOS)
    v.save(f'{H}/vorlage/{n}.png');P['stuecke'][n]={'art':'zimmer' if zi else 'schlicht' if s else 'treu','vorlage':[n],'malen':[b,h],'mass':list(a.size),'text':'It is a '+t+'.'}
json.dump(P,open(H+'/stuecke.json','w'),ensure_ascii=False,indent=1);print(len(P['stuecke']),sum(p['malen'][0]*p['malen'][1] for p in P['stuecke'].values())/1e6,'Megapixel')
