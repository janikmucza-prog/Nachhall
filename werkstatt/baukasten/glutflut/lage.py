# lage.py ORT NAME NUMMER|fertig ... : wie weit das gemalte Bild oertlich gegen die Vorlage verschoben ist (Punkte, je 4x4 Felder). Kleiner als 5 ist gut
import sys,numpy as np
from PIL import Image
from scipy import ndimage as nd
a,n=sys.argv[1:3]
for z in sys.argv[3:]:
    L=Image.open(f'{a}/leer/{n}.png').convert('L');R=Image.open(f'bilder/{n}.png' if z=='fertig' else f'{a}/roh/{n}_{z}.png').convert('L').resize(L.size,Image.LANCZOS);f=lambda q:nd.gaussian_gradient_magnitude(np.array(q).astype(float),1.5);A,B=f(L),f(R);h,w=A.shape;M=[]
    for y in range(0,h-127,64):
        for x in range(0,w-127,64):
            p=A[y:y+128,x:x+128];q=B[y:y+128,x:x+128];p=p-p.mean();q=q-q.mean();c=np.fft.fftshift(np.fft.ifft2(np.fft.fft2(q)*np.conj(np.fft.fft2(p))).real)[64-15:64+16,64-15:64+16];i,j=np.unravel_index(c.argmax(),c.shape);M.append((abs(i-15)+abs(j-15),x//32,y//32,j-15,i-15))
    M.sort(reverse=True);print(n,z,'schlimmste',M[:3],'Mittel %.1f'%np.mean([m[0] for m in M]))
