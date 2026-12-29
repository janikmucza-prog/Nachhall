# Malt die Entwuerfe auf fremden Grafikkarten (Cloudflare Workers AI, Gratiskontingent).
# python wolke.py KONTO vorn|hinten startzahl [nr nr ...]   Schon vorhandene Bilder werden uebersprungen.
# Der Schluessel steht nicht hier: entweder fuegt ihn die Umgebung an, oder KOPFDATEI nennt eine Datei ausserhalb des Projekts mit der Zeile Authorization.
import sys,json,base64,glob,os,threading
from concurrent.futures import ThreadPoolExecutor
import requests
HIER=os.path.dirname(os.path.abspath(__file__));KONTO,SEITE,ZAHL=sys.argv[1],sys.argv[2],int(sys.argv[3]);NUR={int(x) for x in sys.argv[4:]}
URL=f'https://api.cloudflare.com/client/v4/accounts/{KONTO}/ai/run/@cf/black-forest-labs/flux-2-klein-4b'
STIL=' Original whimsical fantasy creature drawn as detailed pixel art with crisp visible square pixels, side view facing left, whole body in frame with margin, strong clear silhouette, one coherent flowing body, bright saturated colors, rich soft shading lit from the upper left with highlights, one clean dark outline, plain white background, no shadow, no text.'
HINTEN='Show the same creature from behind, moving away from the viewer toward the upper right, same body plan and same number of legs, seen from diagonally behind. Back of the head visible, face hidden. Same colors, same markings, same pixel art style, plain white background, no shadow. '
DREHEN=os.environ.get('SATZ') or 'Turn this same creature around: now it faces right and slightly away, a three quarter back view seen over its shoulder, we see its back and the back of its head. Same creature design, same body plan, same number of legs, same colors, same markings, same size, same crisp pixel art style, one clean dark outline, whole body in frame, plain white background, no shadow, no text.'
GLEICH=' Keep everything else exactly the same: same creature, same face, same pose, same size, same colors, same crisp pixel art style, facing left, whole body in frame, plain white background, no shadow.'
FLICK=json.load(open(os.environ.get('FLICKDATEI',f'{HIER}/flick.json'))) # kleine Ausbesserungen am vorhandenen Bild: python wolke.py KONTO flick STARTZAHL [nr ...]
KOPF=dict([open(os.environ['KOPFDATEI']).read().strip().split(': ',1)]) if os.environ.get('KOPFDATEI') else {}
os.makedirs(f'{HIER}/bilder',exist_ok=True);halt=threading.Event()
EIN={e['name']:e for e in json.load(open(f'{HIER}/einbau.json'))}
def wahl(k):  # die Vorderansicht, die im Spiel steckt, schon ohne Schatten und Spritzer
    from PIL import Image;import numpy as np,io,einbau
    e=EIN.get(k['name'])
    if not e: return None
    b=io.BytesIO();Image.fromarray(einbau.laden(e['vorn'],e.get('weg'),e.get('dick')).round().clip(0,255).astype(np.uint8)).resize((500,500),0).save(b,'PNG');return b.getvalue()
def mal(k):
    nr=k['nr'];ziel=f'{HIER}/bilder/{nr:03d}_{"h" if SEITE=="hinten" else "v"}_{ZAHL}.png'
    if halt.is_set() or os.path.exists(ziel): return
    f={'prompt':(None,{'vorn':lambda:k['vorn']+STIL,'hinten':lambda:DREHEN if os.environ.get('DREHEN') else HINTEN+('' if os.environ.get('OHNETEXT') else k['hinten']),'flick':lambda:FLICK[str(nr)]+GLEICH}[SEITE]()),'width':(None,'512'),'height':(None,'512'),'seed':(None,str(ZAHL*1000+nr))}
    if SEITE=='vorn' and k.get('vorlage') and not os.environ.get('OHNEVORLAGE'): f['input_image_0']=('v.png',open(f'{HIER}/'+k['vorlage'],'rb').read(),'image/png')  # Feld vorlage: Bild der ersten Stufe, damit die Familie zusammenpasst
    if SEITE!='vorn':
        v=wahl(k)
        if not v: return print(nr,'keine Vorderansicht')
        f['input_image_0']=('v.png',v,'image/png')
    try:
        a=requests.post(URL,files=f,headers=KOPF,timeout=120)
        if a.status_code!=200:
            print(nr,k['name'],a.status_code,a.text[:200],flush=True)
            if a.status_code in(401,403,429): halt.set()
            return
        open(ziel,'wb').write(base64.b64decode(a.json()['result']['image']));print(nr,k['name'],'fertig',flush=True)
    except Exception as e: print(nr,k['name'],'Fehler',str(e)[:150],flush=True)
L=[k for p in sorted(glob.glob(f'{HIER}/entwurf/entwurf_*.json')) for k in json.load(open(p)) if not NUR or k['nr'] in NUR]
if SEITE=='flick': L=[k for k in L if str(k['nr']) in FLICK]
with ThreadPoolExecutor(4) as e: list(e.map(mal,L))
