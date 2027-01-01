# raum.py : nach asche/fertig.py: Raum 4 oben den Boden frei raeumen (Wurzeln und Blaetter auf Gehfeldern durch saubere Platten ersetzen)
import os
from PIL import Image,ImageDraw,ImageFilter
H=os.path.dirname(os.path.abspath(__file__));p=H+'/bilder/gf_wurzel4.png';a=Image.open(p).convert('RGB');q=a.copy()
def her(x,y,b,h,nx,ny,schatten=0):
    s=q.crop((x*32,y*32,(x+b)*32,(y+h)*32))
    if schatten: m=Image.linear_gradient('L').transpose(Image.FLIP_TOP_BOTTOM).resize((b*32,14)).point(lambda v:int(v*.5));s.paste(Image.new('RGB',(b*32,14),(24,24,34)),(0,0),m)
    w=Image.new('L',s.size,0);ImageDraw.Draw(w).rectangle((1,1,b*32-2,h*32-2),fill=255);a.paste(s,(nx*32,ny*32),w.filter(ImageFilter.GaussianBlur(.6)))
her(1,9,7,2,1,1,1);her(11,8,7,2,11,1,1);her(6,8,1,1,2,3);her(12,8,1,1,16,3);her(3,9,1,1,2,4);her(3,5,1,1,1,4) if 0 else None
a.quantize(250,dither=0).save(p,optimize=True)
