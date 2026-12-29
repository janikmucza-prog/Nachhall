# pruefen.py NAME FIGUREN : rechnet nach, ob ein Haus oder eine Spur auf Weg, Wasser oder einer Figur steht (Fuss = untere 14 Punkte)
import sys,json,os
from PIL import Image
U=os.path.dirname(os.path.abspath(__file__))+'/';k=sys.argv[1];K=json.load(open(U+f'karten/{k}.json'));Z=json.load(open(U+f'karten/{k}.plan.json'))['raster'];F={(a,b) for a,b,*_ in json.load(open(sys.argv[2]))};n_=0;S=[]
for n,x,y,*f in K.get('spuren',[]):
    b=Image.open(U+n+'.png');b_=b.width*(f[0] if f else 1);x0,x1=x*32-b_/2+4,x*32+b_/2-4;y1=y*32-1
    for i in range(int(x0//32),int(x1//32)+1):
        for j in range(int((y1-13)//32),int(y1//32)+1):
            c=Z[j][i];S.append(f'{i},{j}')
            if c in '=T' or (i,j) in F: n_+=1;print(k,n,(i,j),c,'Figur' if (i,j) in F else '')
print(k,'Treffer',n_,'| sperren:',' '.join(sorted(set(S))))
