# zeile.py [id ...] : setzt Haeuserzeilen in Hohenfrost aus eigenen Hausformen zusammen (haeuser/zeilen.json). Bildgroesse und Lage bleiben wie in stadt/hohenfrost/ID.png
# Je Teil: name, z (roh/NAME_Z.png), b Breite, x Mitte im Bild, dazu wahlweise h Hoehe, alt=[x0,x1] Ausschnitt aus einem schon fertigen Bild
import sys,os,json,random
import numpy as np
from PIL import Image
H=os.path.dirname(os.path.abspath(__file__))+'/';sys.path.insert(0,H);sys.path.insert(0,H+'..');sys.path.insert(0,H+'../../unterblau')
from ausschneiden import frei
from klein import klein
from haus_neu import bau
def teil(t):
    if 'alt' in t:
        q=bau(H[:-1],t['name'],dict(ort='hohenfrost',id=t['id'],z=t['z'],farbe=.01,hell=0,schnee=1));q=q[:,t['alt'][0]:t['alt'][1]];return Image.fromarray(q)
    a,m=frei(f"{H}haeuser/roh/{t['name']}_{t['z']}.png",**t.get('frei',{}))
    for u in t.get('weg',[]): hh,ww=m.shape;m[int(u[1]*hh):int(u[3]*hh),int(u[0]*ww):int(u[2]*ww)]=False # Beiwerk am Rand abschneiden
    Y,X=np.where(m);a=a[Y.min():Y.max()+1,X.min():X.max()+1];m=m[Y.min():Y.max()+1,X.min():X.max()+1];b=t['b'];h=t.get('h',round(b*a.shape[0]/a.shape[1]))
    q=klein(a,m,(b,h),110)
    if t.get('blau'): r,g,bl=[q[...,i].astype(int) for i in range(3)];v=(r>g)&(bl>r-12)&(bl-g>18);q[...,0]=np.where(v,(g*.9+r*.1),r).astype(np.uint8);q[...,1]=np.where(v,np.clip(g+(r-g)*.45,0,255),g).astype(np.uint8) # rosa Grund schimmert durch Glas
    return Image.fromarray(q)
OFFEN={'95':[(136,212)],'123':[(74,146)]};OHNE=('204','212') # Durchgaenge bleiben frei
def ding(n,f,sp): q=Image.open(H+n+'.png').convert('RGBA');q=q.resize((max(6,round(q.width*f)),max(6,round(q.height*f))),Image.LANCZOS);return q.transpose(Image.FLIP_LEFT_RIGHT) if sp else q
def fuellen(i,gr,yu,B):
    # Luecken zwischen den Haeusern: hinten verschneite Tannen, vorn Busch, Fels, Holz oder Eis. Alles bleibt im Bild und damit auf gesperrten Feldern
    if i in OHNE: return B
    r=random.Random(int(i)*7+3);a=np.array(B)[...,3]>110;W,h=gr;hoch=np.array([yu-np.where(a[:,x])[0].min() if a[:,x].any() else 0 for x in range(W)]);zu=np.zeros(W,bool)
    for u,v in OFFEN.get(i,[]): zu[u:v]=True
    hinten=Image.new('RGBA',gr);vorn=Image.new('RGBA',gr);L=[];x=6
    unten=a[max(0,yu-30):yu].any(0)
    while x<W-6:                                                      # Taeler in der Dachlinie
        t=slice(max(0,x-9),min(W,x+10))
        if hoch[t].mean()<62 and not zu[max(0,x-24):x+24].any(): L.append(x);x+=r.randint(30,44)
        else: x+=5
    for x in L:
        for n,dx,dy in((r.choice(['p_tanne1','p_tanne4','p_tanne2']),r.randint(-14,14),12),(r.choice(['p_tanne2','p_tanne3','p_tanne3']),0,3)):
            q=Image.open(H+n+'.png');f=min(r.uniform(96,128),yu-dy-2)/q.height;q=ding(n,f,r.random()<.5);X=min(max(0,x+dx-q.width//2),W-q.width)
            if zu[X+8:X+q.width-8].any(): continue
            k=Image.new('RGBA',gr);k.paste(q,(X,yu-dy-q.height));hinten.alpha_composite(k)
    x=0
    while x<W:                                                        # freie Stellen am Boden
        if unten[x] or zu[x]: x+=1;continue
        e=x
        while e<W and not unten[e] and not zu[e]: e+=1
        if e-x>=12:
            n=r.choice(['p_busch','p_fels2','s_holz','k_kristall2','p_busch','p_haufen','p_stumpf','k_kristall']);b=Image.open(H+n+'.png').width;q=ding(n,min(1,max(.62,(e-x+16)/b)),r.random()<.5);X=min(max(0,(x+e)//2-q.width//2),W-q.width)
            if not zu[X:X+q.width].any(): k=Image.new('RGBA',gr);k.paste(q,(X,yu-q.height));vorn.alpha_composite(k)
        x=e
    hinten.alpha_composite(B);hinten.alpha_composite(vorn);return hinten
if __name__=='__main__':
    for i,L in json.load(open(H+'haeuser/zeilen.json')).items():
        if len(sys.argv)>1 and i not in sys.argv[1:]: continue
        A=Image.open(f'{H}stadt/hohenfrost/{i}.png').convert('RGBA');yu=A.getbbox()[3];B=Image.new('RGBA',A.size)
        for t in L:
            q=teil(t);x=round(t['x']-q.width/2);y=yu-q.height if 'alt' not in t else 0
            if y<0 or x<0 or x+q.width>A.width: print(i,t['name'],'ragt heraus',x,y,q.size,A.size)
            k=Image.new('RGBA',A.size);k.paste(q,(x,y));B.alpha_composite(k)
        B=fuellen(i,A.size,yu,B)
        B.save(f'{H}haeuser/hohenfrost/{i}.png')
