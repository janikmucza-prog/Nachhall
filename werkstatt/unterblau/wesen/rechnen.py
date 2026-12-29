# Rechnet die acht Unterblau-Wesen mit dem Rechenweg aus werkstatt/malen/einbau.py um. Eintraege: einbau.json hier im Ordner (Bildpfade ab werkstatt/malen).
# Schreibt klein/NAME_v.png und _h.png zum Ansehen und wesen_zeilen.json (fertige Zeilen fuer js/02e_gemalt.js, wie sie einbau.py selbst schreiben wuerde)
import sys,os,json
H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H+'/../../malen');import einbau as E
import numpy as np
from PIL import Image,ImageDraw
from concurrent.futures import ProcessPoolExecutor
def eins(e):
    F,G,B,Z,meld=E.kreatur(e,E.laden(e['vorn'],e.get('weg'),e.get('dick')),E.laden(e['hinten'],e.get('weg_hinten'),e.get('dick_hinten')));os.makedirs(H+'/klein',exist_ok=True)
    P=np.zeros((len(F)+1,4),np.uint8);P[1:,:3]=np.array(F).round();P[1:,3]=255
    for q in 'vh': Image.fromarray(P[B[q]]).save(f'{H}/klein/{e["name"]}_{q}.png')
    P[1:,:3]=np.array(G).round();Image.fromarray(P[B['v']]).save(f'{H}/klein/{e["name"]}_glanz.png')
    if '--raster' in sys.argv: E.raster(B['v'],F,f'{sys.argv[-1]}/{e["name"]}.png')
    t=E.satz_von({**e});return e['name'],t[0],t[1]
if __name__=='__main__':
    os.chdir(H+'/../../malen');raus={}
    with ProcessPoolExecutor(4) as p:
        for n,z,m in p.map(eins,json.load(open(H+'/einbau.json'))): raus[n]=z;print('\n'.join(m))
    json.dump(raus,open(H+'/wesen_zeilen.json','w'),ensure_ascii=False,indent=0)
