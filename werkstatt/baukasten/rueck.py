# rueck.py : schiebt ein gemaltes Bild zurecht, bis seine Kanten wieder genau auf dem alten Bild liegen (sonst passen Wege und Tueren nicht zum Raster).
# Das Malprogramm verschiebt und streckt Bilder um einige Punkte. Erst das ganze Bild (Verschiebung und Streckung), dann stueckweise der kleine Rest
import numpy as np
from scipy import ndimage as nd
def kante(Y): Y=nd.gaussian_filter(Y,1);g=np.hypot(nd.sobel(Y,0),nd.sobel(Y,1));return np.minimum(g/(nd.gaussian_filter(g,20)+12),4)
def ganz(kn,ka,w=30):                                                       # N[y+dy] passt auf A[y]
    F=np.fft.rfft2;c=np.fft.irfft2(F(kn-kn.mean())*np.conj(F(ka-ka.mean())),kn.shape);c=np.roll(c,(w,w),(0,1))[:2*w+1,:2*w+1];y,x=np.unravel_index(c.argmax(),c.shape);return int(y)-w,int(x)-w,float((c.max()-c.mean())/(c.std()+1e-9))
def messen(kn,ka,g=256,s=128,w=24):                                          # je Fenster die Verschiebung: Mitte y,x, dy,dx, Guete
    h,b=ka.shape;g=min(g,h,b);s=min(s,g//2);w=min(w,g//2-1);f=np.outer(np.hanning(g),np.hanning(g));R=[]
    for y in sorted({*range(0,h-g+1,s),h-g}):
        for x in sorted({*range(0,b-g+1,s),b-g}): dy,dx,q=ganz(kn[y:y+g,x:x+g]*f,ka[y:y+g,x:x+g]*f,w);R.append((y+g/2,x+g/2,dy,dx,q))
    return np.array(R)
def strecke(R):                                                             # Ausgleichsgerade fuer dy und dx, Ausreisser fallen heraus
    X=np.c_[np.ones(len(R)),R[:,:2]*[len(set(R[:,0]))>2,len(set(R[:,1]))>2]];ok=np.ones(len(R),bool)
    for _ in range(4):
        P=[np.linalg.lstsq(X[ok],R[ok,k],rcond=None)[0] for k in(2,3)];e=np.hypot(X@P[0]-R[:,2],X@P[1]-R[:,3]);ok=e<=max(1.5,np.median(e)*2)
    return P,ok.mean()
def holen(N,dy,dx,o=1,m='nearest'): h,b=N.shape[:2];yy,xx=np.mgrid[0:h,0:b].astype(float);q=[yy+dy,xx+dx];return nd.map_coordinates(N,q,order=o,mode=m) if N.ndim==2 else np.stack([nd.map_coordinates(N[...,k],q,order=o,mode=m) for k in range(3)],-1)
def zurecht(N,A,spiegel=False):                                              # spiegel: leere Raender aus dem neuen Bild fuellen statt aus dem alten (True) oder den Rand zusammenschieben ('stauchen')
    h,b=A.shape[:2];kn,ka=kante(N[...,0]),kante(A[...,0]);yy,xx=np.mgrid[0:h,0:b].astype(float);DY,DX=np.zeros((h,b)),np.zeros((h,b));B=[]
    for i in range(2):
        P,ok=strecke(messen(holen(kn,DY,DX) if i else kn,ka,w=30 if i==0 else 12));uy,ux=[p[0]+p[1]*yy+p[2]*xx for p in P];DY,DX=nd.map_coordinates(DY,[yy+uy,xx+ux],order=1,mode='nearest')+uy,nd.map_coordinates(DX,[yy+uy,xx+ux],order=1,mode='nearest')+ux
    B.append('Strecke bis %.0f'%np.hypot(DY,DX).max());R=messen(holen(kn,DY,DX),ka,128,64,7)
    ys,xs=np.unique(R[:,0]),np.unique(R[:,1]);q=R.reshape(len(ys),len(xs),5);w=np.clip(q[...,4]-3,.02,3);w[np.hypot(q[...,2],q[...,3])>6]=.02
    g=lambda v:nd.gaussian_filter(nd.median_filter(v,3)*w,.8)/nd.gaussian_filter(w,.8);iy,ix=np.interp(yy[:,0],ys,range(len(ys))),np.interp(xx[0],xs,range(len(xs)));I=np.meshgrid(iy,ix,indexing='ij')
    uy,ux=[nd.map_coordinates(g(q[...,k]),I,order=1,mode='nearest') for k in(2,3)];DY,DX=[nd.map_coordinates(v,[yy+uy,xx+ux],order=1,mode='nearest')+u for v,u in((DY,uy),(DX,ux))]
    if spiegel=='stauchen':                                                 # Rand sanft zusammenschieben, dann fehlt nichts und nichts wird gespiegelt
        k=90;q,p=yy+DY,xx+DX;f=lambda t:np.clip(t,0,1)
        q-=np.maximum(q[-1:]-(h-1),0)*f((yy-(h-1-k))/k)+np.minimum(q[:1],0)*f((k-yy)/k);p-=np.maximum(p[:,-1:]-(b-1),0)*f((xx-(b-1-k))/k)+np.minimum(p[:,:1],0)*f((k-xx)/k);DY,DX=q-yy,p-xx
    M=holen(N,DY,DX,m='mirror' if spiegel else 'nearest');u=(yy+DY<1)|(yy+DY>h-2)|(xx+DX<1)|(xx+DX>b-2);u=nd.gaussian_filter(nd.binary_dilation(u,iterations=3).astype(float),1.5)[...,None];M=M if spiegel else M*(1-u)+A*u;r=messen(kante(M[...,0]),ka,192,96,8);r=np.hypot(r[:,2],r[:,3]);B.append('Rest Mittel %.1f, daneben(>2) %d von %d'%(np.median(r),(r>2).sum(),len(r)));return M,*B
