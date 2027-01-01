# klein.py NAME ROHBILD [hoch] : schneidet aus dem gemalten Bild (doppelte Groesse) den Streifen 480 x 232 heraus. hoch = Abstand des Streifens vom unteren Rand
# Je Spielpunkt zaehlt die Farbe, die in seinem 2x2-Feld am haeufigsten ist oder der Mitte am naechsten liegt: so bleiben die Kanten hart.
import sys,os
import numpy as np
from PIL import Image
H=os.path.dirname(os.path.abspath(__file__));n,roh=sys.argv[1:3];hoch=int(sys.argv[3]) if len(sys.argv)>3 else 0
a=np.asarray(Image.open(roh).convert('RGB')).astype(float);h,w=a.shape[:2];f=w//480;u=h-hoch*f;a=a[u-232*f:u,:480*f]
q=a.reshape(232,f,480,f,3).transpose(0,2,1,3,4).reshape(232,480,f*f,3);m=np.median(q,2,keepdims=True);i=((q-m)**2).sum(3).argmin(2)
b=np.take_along_axis(q,i[...,None,None],2)[:,:,0];Image.fromarray(b.astype(np.uint8)).quantize(160,dither=Image.Dither.NONE).convert('RGB').save(f'{H}/{n}.png',optimize=True)
