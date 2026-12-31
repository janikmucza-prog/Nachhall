# zwei.py : zweiter Durchgang. Nimmt bilder/NAME.png (erster Durchgang) als Vorlage und malt es 1,5fach groesser mit feinerem Boden
import json,os,sys
from PIL import Image
H=os.environ.get('ORT') or os.path.dirname(os.path.abspath(__file__));K=json.load(open(H+'/stuecke.json'))
P={'arten':{'z':{'vor':"Refine this top-down video game landscape map into a much more detailed hand painted pixel art scene. Keep all colours, keep the layout, keep every path, house, tree, rock, lake and object exactly at its place and size. Add fine detail to the empty ground: many scattered tiny stones and pebbles, fine grainy ash, small tufts of grass, small ferns, and rows of small stones with grass along both edges of the light paths, some flat stepping stones in the paths. Lava stays inside its stream. The lava and the water stay smooth and empty. No leaves on the ground, no puddles, no waves on the ground, no cracks, no fire, no flames, no new big objects. It shows ",'nach':" Crisp thin dark outlines, rich textures, clear contrast, soft shadows. No text, no letters, no people, no animals."}},'stuecke':{}}
if os.path.exists(H+'/zwei_vor.txt'): P['arten']['z']['vor']=open(H+'/zwei_vor.txt').read()
r=lambda v:round(v/64)*64
for n in sys.argv[1:]:
    a=Image.open(f'{H}/bilder/{n}.png').convert('RGB');w,h=a.size;k=min(1.5,1600/max(w,h));b=a.copy();b.thumbnail((1152,1152),Image.LANCZOS);b.save(f'{H}/zwei/vorlage/{n}.png')
    P['stuecke'][n]={'art':'z','vorlage':[n],'malen':[r(w*k),r(h*k)],'text':K['stuecke'][n]['text']}
json.dump(P,open(H+'/zwei/stuecke.json','w'),ensure_ascii=False,indent=1)
