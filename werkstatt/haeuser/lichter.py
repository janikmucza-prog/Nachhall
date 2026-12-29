# Sucht leuchtende Fenster und Laternen in den fertigen Bildern und traegt sie in liste.json ein: "licht": [[x, y, halbe Breite], ...] in Bildpunkten ab der linken oberen Ecke
# python lichter.py ORDNER [name ...]
from PIL import Image
import numpy as np,sys,json
from scipy import ndimage as nd
# von Hand nachgetragen, wo die Suche irrt (helle Wand, Stoffbahnen)
HAND={'h_muschel_rosa':[[47, 133, 5], [94, 133, 5]], 'h_muschel_senf':[[44, 128, 10], [126, 128, 10], [85, 93, 7]], 'h_amphore_rot':[[35, 131, 5]], 'h_amphore_tuerkis':[[25, 64, 7], [52, 64, 7], [80, 64, 7], [105, 96, 5], [127, 96, 5], [148, 96, 5]], 'h_helm_patina':[[49, 108, 10], [86, 108, 10], [122, 108, 10]], 'h_buddel_gruen':[], 'h_buddel_blau':[[46, 29, 6], [24, 90, 6], [46, 92, 8], [73, 89, 6], [46, 140, 5]], 'h_seeigel':[[34, 109, 8], [105, 109, 8]], 'h_schnecke_blau':[[76, 99, 6]], 'h_schnecke_tuerkis':[[40, 90, 6], [65, 90, 6], [90, 90, 6], [15, 145, 7], [39, 145, 6], [92, 145, 6], [115, 145, 6]], 'h_schnecke_gross':[[99, 114, 11], [45, 160, 12], [153, 161, 12], [131, 152, 4]], 'h_kajuete_tuerkis':[[45, 36, 7], [73, 36, 7], [102, 36, 7], [132, 36, 7]], 'h_glocke':[[98, 97, 6], [24, 163, 9], [102, 163, 9]], 'leuchtspalte':[[28, 20, 16]],'knopfhaus':[[92,82,11],[48,115,10],[133,115,10]],'halle_fund':[[43,86,11],[122,86,11],[43,120,11],[124,120,11]],'fundbuero':[[110,99,9]],'haus_ilva':[[50,109,10],[120,109,10]],'alte_schule':[[42,104,9],[91,99,7],[134,104,9]],'huette_stamm':[[55,75,7],[130,75,7]],'zelt':[],'rasthaus':[[17,77,7],[165,77,7],[47,105,10],[136,105,10],[91,54,6]],'kraemer':[[51,85,8],[129,85,8]],'haus':[[44,107,9],[135,107,9]],'halle_flut':[[51,79,9],[132,79,9],[51,114,9],[134,114,9]],'haus_b2':[[93,49,3],[70,75,8],[113,75,8]],'halle1':[[142,94,12],[112,111,4],[172,111,4],[93,145,13],[191,144,13]]}
O=sys.argv[1];L=json.load(open(O+'/liste.json'))
for v in L:
    n=v['name']
    if sys.argv[2:] and n not in sys.argv[2:]: continue
    a=np.array(Image.open(f'{O}/{n}.png').convert('RGBA')).astype(int);r,g,b=a[...,0],a[...,1],a[...,2]
    w=(a[...,3]>0)&(r>235)&(g>195)&(b>110)&(b<232)&(r-b>18)
    M,k=nd.label(nd.binary_closing(w,iterations=2,structure=np.ones((3,3))));A=[]
    for i in range(1,k+1):
        ys,xs=np.where((M==i)&w)
        if len(xs)<14 or np.ptp(xs)>40 or len(xs)<.35*(np.ptp(xs)+1)*(np.ptp(ys)+1): continue
        A.append([int(xs.mean().round()),int(ys.mean().round()),max(3,int(round(max(np.ptp(xs),np.ptp(ys))/2+1)))])
    if n in HAND: A=HAND[n]
    v['licht']=A
    print(n,A)
json.dump(L,open(O+'/liste.json','w'),ensure_ascii=False,indent=1)
