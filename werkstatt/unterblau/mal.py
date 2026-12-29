# mal.py KONTO STARTZAHL [name ...] : malt die Stuecke aus stuecke.json, als Stilvorlage dienen Haeuser aus dem Spiel (vorlage/)
# ORDNER=... malt die Stuecke eines anderen Ordners. Den Schluessel nennt KOPFDATEI, eine Datei ausserhalb des Projekts. Ergebnis: roh/NAME_STARTZAHL.png
import sys,json,base64,os,threading
from concurrent.futures import ThreadPoolExecutor
import requests
HIER=os.path.dirname(os.path.abspath(__file__));H=os.environ.get('ORDNER',HIER);KONTO,ZAHL,NUR=sys.argv[1],int(sys.argv[2]),sys.argv[3:]
URL=f'https://api.cloudflare.com/client/v4/accounts/{KONTO}/ai/run/@cf/black-forest-labs/flux-2-klein-4b'
KOPF=dict([open(os.environ['KOPFDATEI']).read().strip().split(': ',1)]) if os.environ.get('KOPFDATEI') else {}
ST=json.load(open(f'{H}/stuecke.json'));A=ST['arten'];halt=threading.Event();os.makedirs(f'{H}/roh',exist_ok=True)
def mal(n):
    k=ST['stuecke'][n];a=A[k['art']];z=f'{H}/roh/{n}_{ZAHL}.png'
    if halt.is_set() or os.path.exists(z): return
    f={'prompt':(None,a['vor']+k['text']+a['nach']),'width':(None,str(k['malen'][0])),'height':(None,str(k['malen'][1])),'seed':(None,str(ZAHL*100+list(ST['stuecke']).index(n)))}
    for i,v in enumerate(k.get('vorlage',a.get('vorlage',[]))): f[f'input_image_{i}']=(v+'.png',open(next(p for p in(f'{H}/vorlage/{v}.png',f'{HIER}/vorlage/{v}.png') if os.path.exists(p)),'rb').read(),'image/png')
    try:
        r=requests.post(URL,files=f,headers=KOPF,timeout=170)
        if r.status_code!=200:
            print(n,r.status_code,r.text[:200],flush=True)
            if r.status_code in(401,403,429): halt.set()
            return
        open(z,'wb').write(base64.b64decode(r.json()['result']['image']));print(n,'fertig',flush=True)
    except Exception as e: print(n,'Fehler',str(e)[:150],flush=True)
with ThreadPoolExecutor(6) as e: list(e.map(mal,NUR or ST['stuecke']))
