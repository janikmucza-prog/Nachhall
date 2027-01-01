# probe.py NAME ZIEL [auf] : setzt Raum und Einzelstuecke nach dem Plan zusammen, nur zum Anschauen
import json,os,sys
from PIL import Image
H=os.path.dirname(os.path.abspath(__file__));n=sys.argv[1];auf=sys.argv[3] if len(sys.argv)>3 else '';P=json.load(open(H+'/plan.json'))[n]['plan'];a=Image.open(f'{H}/bilder/{n}.png').convert('RGBA');D=lambda q:Image.open(f'{H}/ding/{q}.png').convert('RGBA')
F=dict(zip('ABCDEYZHIJKLM',[(255,150,140),(150,190,255),(255,225,110),(170,240,150),(220,160,255),(255,200,120),(130,230,230),(255,150,190),(190,200,255),(200,240,120),(255,190,150),(160,230,200),(230,180,255)]))
def farbe(im,c): r=Image.composite(Image.merge('RGB',[im.split()[i].point(lambda v,k=c[i]:v*k//255) for i in range(3)]),im.convert('RGB'),im.convert('L').point(lambda v:255 if v>165 else 0)).convert('RGBA');r.putalpha(im.split()[3]);return r
def leg(im,x,y,u=0): a.alpha_composite(im,(x*32+16-im.width//2,max(0,y*32+32-u-im.height)))
for y,z in enumerate(P):
    for x,c in enumerate(z):
        if c in'~%': leg(D('wasser_1' if c=='~' else 'schlick'),x,y)
SP={'\\':'spiegel_a','/':'spiegel_b','}':'spiegelfest_a','{':'spiegelfest_b','=':'fenster','p':'auge_zu','q':'auge_auf','>':'lampe_rechts','<':'lampe_links','u':'lampe_oben','v':'lampe_unten'};TOR=('tor_stein','tor_stein_offen') if 'wurzel' not in n else ('tor','tor_offen')
if any('#' in z for z in P):                                                # Dunkel: im Spiel liegt es ueber dem Boden, wo kein Strahl hinfaellt
    for y,z in enumerate(P):
        for x,c in enumerate(z):
            if c=='#': a.alpha_composite(Image.new('RGBA',(32,32),(24,16,40,150)),(x*32,y*32))
for y,z in enumerate(P):
    for x,c in enumerate(z):
        st=z[x-1:x]=='%' or z[x+1:x+2]=='%'
        if c=='^': leg(D(f'feuer_{(x+y)%4+1}'),x,y)
        if c in'^~%':                                                      # Steinrand, wo kein gleiches Becken, kein Steg und keine Mauer anschliesst
            for dx,dy,r in((0,-1,'oben'),(-1,0,'links'),(1,0,'rechts'),(0,1,'unten')):
                q=P[y+dy][x+dx]
                if q!=c and not(c=='%' and q in F) and not(q=='|' and dy==0) and not(c=='^' and r=='oben'): leg(D('rand_'+r),x,y)
        if c=='^': pass
        elif c in SP: leg(D(SP[c]),x,y)
        elif c in'gf': leg(farbe(D('platte'),(255,110,90) if c=='g' else (110,160,255)),x,y,4)
        elif c in'GFPQ': leg(farbe(D(TOR[c in auf]),{'G':(255,110,90),'F':(110,160,255),'P':(255,225,140),'Q':(255,200,120)}[c]),x,y)
        elif c in'abcdeyz' : leg(farbe(D('sandplatte' if c in'yz' else 'platte'),F[c.upper()]),x,y,4)
        elif c in F: leg(D('schlick'),x,y) if st else 0;leg(D('steg') if st else farbe(D(TOR[c in auf]),F[c]),x,y)
        elif c in'123': leg(D('hebel_l' if c!='2' else 'hebel_r'),x,y,2)
        elif c in'rw': leg(D('stein_rot' if c=='r' else 'stein_blau'),x,y,15)
        elif c in'XV': leg(D('ziel_glut' if c=='X' else 'ziel_flut'),x,y)
a.convert('RGB').save(sys.argv[2])
