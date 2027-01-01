# klein.py [NAME ...] : schneidet nach wahl.json (Name: Nummer des gemalten Bildes, erste Zeile) den Streifen 480 x 232 aus roh/NAME_NUMMER.png
# Je Spielpunkt zaehlt die Farbe seines 2x2-Feldes, die der Mitte am naechsten liegt: so bleiben die Kanten hart.
import sys,os,json
import numpy as np
from PIL import Image
H=os.path.dirname(os.path.abspath(__file__));W=json.load(open(f'{H}/wahl.json'))
DAEMPFEN={'frost':(232,240,252),'gletscher':(228,240,250),'kueste':(246,240,232),'st_hohenfrost':(228,236,250),'st_daunendorf':(228,236,250)}  # zu grelle Boeden: so hell ist Weiss hoechstens
for n in sys.argv[1:] or W:
    z,oben,*spiegel=W[n];a=np.asarray(Image.open(next(p for e in('png','webp') if os.path.exists(p:=f'{H}/roh/{n}_{z}.{e}'))).convert('RGB')).astype(float)[oben*2:(oben+232)*2]
    q=a.reshape(232,2,480,2,3).transpose(0,2,1,3,4).reshape(232,480,4,3);m=np.median(q,2,keepdims=True);i=((q-m)**2).sum(3).argmin(2);b=np.take_along_axis(q,i[...,None,None],2)[:,:,0]
    if spiegel: b=b[:,::-1]                                               # dritte Zahl in wahl.json: gespiegelt
    if n in DAEMPFEN: b*=np.array(DAEMPFEN[n])/255
    Image.fromarray(b.round().astype(np.uint8)).quantize(200,dither=Image.Dither.NONE).save(f'{H}/{n}.png',optimize=True)
# die vier Gletscher: gleiches Bild, eigener Farbton
DREH={'gletscher2':(-10,.55),'gletscher3':(-24,1.),'gletscher4':(62,.95)}
if not sys.argv[1:] or 'gletscher' in sys.argv[1:]:
    h,s,v=[np.asarray(k).astype(int) for k in Image.open(f'{H}/gletscher.png').convert('RGB').convert('HSV').split()]
    for n,(d,f) in DREH.items(): Image.merge('HSV',[Image.fromarray(k.astype(np.uint8)) for k in((h+d*255//360)%256,(s*f).clip(0,255),v)]).convert('RGB').quantize(200,dither=Image.Dither.NONE).save(f'{H}/{n}.png',optimize=True)
