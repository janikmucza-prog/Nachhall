# Nach klein.py aufrufen: python putzen.py ORDNER [haus ...]  Entfernt weisse Papierreste zwischen Blaettern und Wurzeln.
# Weiss, das von hellem Licht umgeben ist (Fenster, Kerzen), bleibt stehen, ebenso breite Flaechen wie der Kokosrand.
from PIL import Image
import numpy as np,sys,os,json
from scipy import ndimage as nd
O=sys.argv[1]
for n in sys.argv[2:] or list(json.load(open(O+'/wahl.json'))):
    for f in(f'{O}/{n}.png',f'{O}/gross/{n}.png'):
        if not os.path.exists(f): continue
        a=np.array(Image.open(f).convert('RGBA')).astype(int);s=a.shape[0]/150;hell=a[...,:3].mean(-1)
        w=(a[...,3]>0)&(a[...,:3].min(-1)>222)&(np.ptp(a[...,:3],-1)<16);L,k=nd.label(w);z=0
        for i in range(1,k+1):
            m=L==i
            if m.sum()<4*s*s or np.ptp(np.where(m)[1])>40*s: continue
            ring=nd.binary_dilation(m,iterations=max(2,round(2.5*s)))&~nd.binary_dilation(m,iterations=1)&(a[...,3]>0)
            if ring.any() and hell[ring].mean()>150: continue
            a[m]=0;z+=1
        # Bodenstrich: wo ueber den untersten Zeilen nichts steht, ragt nur eine Linie heraus
        o=a[...,3]>0;H=a.shape[0];d=max(3,round(9*s));frei=~o[H-d-round(6*s):H-d].any(0);a[H-d:][:,frei]=0
        Image.fromarray(a.astype(np.uint8)).save(f)
    print(n,z,end='; ')
