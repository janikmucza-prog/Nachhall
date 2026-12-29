# spiegel.py : dreht den gemalten Spiegel schraeg auf seinen Sockel (o_spiegel, gespiegelt fuer die andere Richtung)
import os
from PIL import Image
O=os.path.dirname(os.path.abspath(__file__))+'/';g=Image.open(O+'gross/o_spiegel.png').convert('RGBA');w,h=g.size;c=round(h*.885);m=g.crop((0,0,w,c)).rotate(-26,expand=True,resample=Image.BICUBIC);s=g.crop((0,c,w,h))
q=Image.new('RGBA',(m.width,m.height+s.height-round(h*.11)));q.alpha_composite(s,((q.width-w)//2,q.height-s.height));q.alpha_composite(m,(0,0));q=q.crop(q.getbbox());k=q.resize((round(q.width*76/q.height),76),Image.LANCZOS)
a=k.split()[3].point(lambda v:255 if v>120 else 0);k=k.convert('RGB').quantize(28,dither=0).convert('RGBA');k.putalpha(a);k.save(O+'o_spiegel.png')
