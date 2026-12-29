# kacheln.py ORDNER : macht aus gemalten Flaechen nahtlose Kacheln (kacheln.json: name -> datei, ausschnitt, groesse, ruhe, farben)
import sys,json
import numpy as np
from PIL import Image
from scipy import ndimage as nd
O=sys.argv[1];K=json.load(open(O+'/kacheln.json'))
for n,k in K.items():
    im=Image.open(f'{O}/{k["datei"]}').convert('RGB')
    if k.get('ausschnitt'): im=im.crop(k['ausschnitt'])
    g=k['groesse'];r=g//4;im=im.resize((g+r,g+r),Image.BOX);a=np.array(im).astype(float)
    a+=(a.mean((0,1))-nd.gaussian_filter(a,(g/6,g/6,0),mode='nearest'))*.85                      # grosse Helligkeitsflecken ausgleichen
    t=np.linspace(0,1,r);t=(t*t*(3-2*t))
    b=a[:,:g].copy();b[:,:r]=a[:,:r]*t[None,:,None]+a[:,g:g+r]*(1-t)[None,:,None];c=b[:g].copy();c[:r]=b[:r]*t[:,None,None]+b[g:g+r]*(1-t)[:,None,None]
    m=c.mean((0,1));c=m+(c-m)*k.get('ruhe',1)
    if k.get('ton'): c=c*(np.array(k['ton'])/m)
    q=Image.fromarray(c.clip(0,255).astype(np.uint8)).quantize(k.get('farben',24),Image.MEDIANCUT,dither=0).convert('RGB');q.save(f'{O}/{n}.png');print(n,q.size,np.array(q).mean((0,1)).round())
