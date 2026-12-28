# Schreibt Auftraege fuer reihe.py (langsames Malen auf diesem Rechner): python hier.py ziel.json vorn|hinten startzahl nr nr ...
import sys,json,glob,os,re
H=os.path.dirname(os.path.abspath(__file__));t=open(H+'/wolke.py').read();STIL=re.search(r"STIL='(.*)'",t).group(1);HINTEN=re.search(r"HINTEN='(.*)'",t).group(1)
z,s,n,nrn=sys.argv[1],sys.argv[2],int(sys.argv[3]),[int(x) for x in sys.argv[4:]]
E={k['nr']:k for p in glob.glob(H+'/entwurf/entwurf_*.json') for k in json.load(open(p))}
J=[]
for i in nrn:
    if s=='vorn': J.append([f'{i:03d}_v',n,384,0,E[i]['vorn']+STIL,[]])
    else:
        v=sorted(glob.glob(f'{H}/bilder/{i:03d}_v_*.png'))
        if v: J.append([f'{i:03d}_h',n,384,0,HINTEN+E[i]['hinten'],[v[0]]])
        else: print(i,'keine Vorderansicht')
json.dump(J,open(z,'w'))
