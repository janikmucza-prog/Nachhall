# teilt alle Kreaturen (ohne die neun Starter) familienweise in sieben Pakete
import re,json
t=json.load(open('inhalte/chronik_texte.json'));L=[]
for z in open('docs/kreaturen_liste.md'):
    if re.match(r'\| \d',z):
        c=[x.strip() for x in z.strip().strip('|').split('|')];L.append(dict(nr=int(c[0]),name=c[1],typen=c[2],gestalt=c[3],stufe=c[4],vorstufe=c[5],selten=c[6],text=t[c[0]]))
F=[];w={}
for k in L:
    if k['vorstufe'] in w: f=w[k['vorstufe']]
    else: f=[];F.append(f)
    f.append(k);w[k['name']]=f
F=[f for f in F if f[0]['nr']>9];N=sum(map(len,F));P=[[]for _ in range(7)];i=0;n=0
for f in F:
    P[min(6,n*7//N)].append(f);n+=len(f)
for i,p in enumerate(P):
    json.dump(p,open(f'werkstatt/malen/entwurf/paket_{i+1}.json','w'),ensure_ascii=False,indent=0);print(i+1,len(p),'Familien',sum(map(len,p)),'Kreaturen',p[0][0]['nr'],p[-1][-1]['nr'])
