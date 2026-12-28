# Malt die Entwuerfe auf fremden Grafikkarten (Cloudflare Workers AI, Gratiskontingent).
# python wolke.py KONTO vorn|hinten startzahl [nr nr ...]   Schon vorhandene Bilder werden uebersprungen.
# Der Schluessel steht nicht hier: die Umgebung fuegt ihn selbst an.
import sys,json,base64,glob,os,threading
from concurrent.futures import ThreadPoolExecutor
import requests
HIER=os.path.dirname(os.path.abspath(__file__));KONTO,SEITE,ZAHL=sys.argv[1],sys.argv[2],int(sys.argv[3]);NUR={int(x) for x in sys.argv[4:]}
URL=f'https://api.cloudflare.com/client/v4/accounts/{KONTO}/ai/run/@cf/black-forest-labs/flux-2-klein-4b'
STIL=' Pixel art sprite with crisp visible square pixels, side view facing left, full body, strong simple silhouette, bright saturated colors, soft cel shading lit from the upper left, one clean dark outline, monster battle sprite for a handheld RPG, plain white background, no shadow, no text.'
HINTEN='Show the same creature from behind, moving away from the viewer toward the upper right, same body plan and same number of legs, seen from diagonally behind. Back of the head visible, face hidden. Same colors, same markings, same pixel art style, plain white background, no shadow. '
os.makedirs(f'{HIER}/bilder',exist_ok=True);halt=threading.Event()
def wahl(nr):  # von Hand gewaehlte Vorderansicht, sonst die erste
    p=f'{HIER}/wahl.json';w=json.load(open(p)) if os.path.exists(p) else {}
    return w.get(str(nr)) or next(iter(sorted(glob.glob(f'{HIER}/bilder/{nr:03d}_v_*.png'))),None)
def mal(k):
    nr=k['nr'];ziel=f'{HIER}/bilder/{nr:03d}_{SEITE[0]}_{ZAHL}.png'
    if halt.is_set() or os.path.exists(ziel): return
    f={'prompt':(None,(k['vorn']+STIL) if SEITE=='vorn' else HINTEN+k['hinten']),'width':(None,'512'),'height':(None,'512'),'seed':(None,str(ZAHL*1000+nr))}
    if SEITE=='hinten':
        v=wahl(nr)
        if not v: return print(nr,'keine Vorderansicht')
        from PIL import Image;import io
        b=io.BytesIO();Image.open(v if os.path.isabs(v) else f'{HIER}/{v}').convert('RGB').resize((500,500),0).save(b,'PNG');f['input_image_0']=('v.png',b.getvalue(),'image/png')
    try:
        a=requests.post(URL,files=f,timeout=120)
        if a.status_code!=200:
            print(nr,k['name'],a.status_code,a.text[:200],flush=True)
            if a.status_code in(401,403,429): halt.set()
            return
        open(ziel,'wb').write(base64.b64decode(a.json()['result']['image']));print(nr,k['name'],'fertig',flush=True)
    except Exception as e: print(nr,k['name'],'Fehler',str(e)[:150],flush=True)
L=[k for p in sorted(glob.glob(f'{HIER}/entwurf/entwurf_*.json')) for k in json.load(open(p)) if not NUR or k['nr'] in NUR]
with ThreadPoolExecutor(4) as e: list(e.map(mal,L))
