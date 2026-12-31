# Packt die gemalten Bilder des Aschenlands für js/08t_land_asche.js und schreibt js/08t_land_asche_bogen.js.
#
#   python3 tools/aschebogen.py BILDER [--probe ORDNER] [karte …]      BILDER: werkstatt/baukasten/asche des Zeichen-Zweigs (bilder/ und ding/)
#
# Der Zeichner liefert jede Karte als ein fertiges Bild. Was vor einer Figur stehen muss, sagt das Spiel selbst: Seine alten Dinge haben Umriss und Fußpunkt.
# Der Umriss wird am neuen Bild nachgezogen (GrabCut), denn gemalte Büsche und Felsen sind etwas anders geformt. Ausgeschnitten wird nur, wohin eine Figur kommen kann.
# Dazu misst das Werkzeug Fenster und Lampen für die Nacht, die Lava (sie fließt und leuchtet) und die Rauchplätze.
# Braucht opencv-python-headless, scipy, Pillow, playwright.
import sys, io, json, base64, asyncio, hashlib, pathlib
import numpy as np
import cv2
from PIL import Image
from scipy import ndimage as nd
from playwright.async_api import async_playwright
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from stufenbogen import ROOT, packe, sauber, GUETE

KARTEN = 'aschenstrand glutpass krater1 krater2 krater3 krater4 lavafurt russheim hammerglut phoenixnest obsidianfeld schwefelweg'.split()
KALT = {'krater1', 'krater2', 'krater4'}                                    # ein zweites Bild, bis Phönax wieder brennt
IM_BILD = {'ascheschlund', 'aschewrack', 'aschefernrohr', 'aschehandtuch', 'kletterwand', 'felsblock'}      # Aufgabendinge, die der Zeichner ins Bild gemalt hat
OHNE_LAVA = {'phoenixnest', 'schwefelweg', 'obsidianfeld', 'krater3'}      # goldenes Stroh und bunter Sinter fließen nicht
KEIN_LICHT = {'hammerglut': [(340, 381)]}                                # eine orange Fahne
NICHT = {'krater3': [(315, 535)], 'hammerglut': [(817, 1132)]}            # keine Schablone: Boden, und die Glut hinter dem Hammer
STUECK = 900                                                               # breiter wird kein Stück im Bogen

# Aufgabendinge mit eigenem Bild: Name im Spiel -> Fassungen [Datei, Bedingung]. Die erste, die gilt, wird gezeigt
warm = lambda n: [[n + '_warm', 'asche_fertig'], [n, None]]
DINGE = {
    'ascheburg': warm('burg'), 'aschemann': warm('mann'), 'aschestaffelei': warm('staffelei'), 'aschedecke': [['decke2', 'asche_fertig'], ['decke', None]], 'aschehaufen': [['haufen', None]],
    'aschewinde': [['winde', None]], 'ascheperle': [['perle', None]], 'ascheschiff': [['schiff', None]], 'aschenest': [['nest2', 'asche_ei'], ['nest', None]],
    'ascheschale': [['schale%d' % n, '@schale%d' % n] for n in range(4)], 'aschespiegel': [['spiegel_sonne', '@aschesonne'], ['spiegel', None]], 'ascheprisma': [['prisma_hell', 'asche_strahl'], ['prisma', None]],
}
SCHLOT = {'hammerglut': [[816, 846]]}                                      # die Große Esse
VORRAT = {'krater4': ['glutnest'], 'obsidianfeld': ['windspiel']}          # Bilder, die js/08t_land_asche.js selbst hinstellt

# ---------- Das Spiel fragen ----------
FRAGE = r"""async (id) => {
  SP = neuerStand('T'); UI.length = 0; modus = 'welt'; for (const f of ['intro', 'boKampf', 'asche_fertig', 'ende']) SP.flags[f] = 1; SP.flags.starter = 'Zündel'; SP.team = [neueKreatur(wesenNr('Zündel'), 20)]; SP.zeit = 600;
  const k = KARTEN[id], L = LANDBILD.von(k), t0 = k.tore[0]; if (L) L.zustand = 'fehlt'; ladeKarte(id, t0[0], t0[1], 0); W.wechsel = null;
  const c = document.createElement('canvas'); c.width = k.w * 32; c.height = k.h * 32; const X = c.getContext('2d'); for (let i = 0; i < 400; i++) { zeichneKarte(X, k, 0, 0, c.width, c.height, i, [], 0); if (!k.teile.spaet || !k.teile.spaet.length) break; }
  const t = kartenTeile(k), D = t.dinge.filter(o => o.b && o.b.width > 2 && isFinite(o.x)), b = document.createElement('canvas'); b.width = Math.max(...D.map(o => o.b.width)); b.height = D.reduce((a, o) => a + o.b.height, 0); const Y = b.getContext('2d'); let y = 0;
  const ex = new Map(); for (const e of k.extras || []) { const q = EXTRA_BILD[e.bild](e, k); if (q) ex.set(q, e.bild); }
  const dinge = D.map(o => { Y.drawImage(o.b, 0, y); y += o.b.height; return { x: Math.round(o.x), t: Math.round(o.t), y: o.y, w: o.b.width, h: o.b.height, oy: y - o.b.height, extra: ex.get(o.b) || null, baum: !!o.baum, licht: o.b.fensterlicht || [] }; });
  W.fig = []; W.wesen = []; const stein = new Set([].concat(...(k.saeulen || []).map(q => q.f), (k.trittsteine || [])).map(q => q[0] + ',' + q[1])), tor = new Set(k.tore.map(q => q[0] + ',' + q[1])), geh = [], da = new Set(tor), offen = k.tore.map(q => [q[0], q[1]]);
  while (offen.length) { const [a, e] = offen.pop(); geh.push([a, e]); for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const p = [a + u, e + v], n = p.join(); if (da.has(n) || p[0] < 0 || p[1] < 0 || p[0] >= k.w || p[1] >= k.h || !(stein.has(n) || tor.has(n) || frei(...p))) continue; da.add(n); offen.push(p); } }
  return { w: k.w, h: k.h, bild: b.toDataURL(), dinge, geh, z: k.z.map(r => r.join('')), tore: k.tore, extras: k.extras || [], rauch: (t.rauch || []).map(q => [Math.round(q[0] * 2), Math.round(q[1] * 2)]) };
}"""


async def fragen(namen):
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--allow-file-access-from-files']); s = await b.new_page(); s.on('pageerror', lambda e: print('SEITENFEHLER', str(e)[:300])); aus = {}
        await s.add_init_script("window.__ohneSchleife = true;"); await s.goto('file://' + str(ROOT / 'index.html')); await s.wait_for_timeout(400)
        for n in namen:
            r = aus[n] = await s.evaluate(FRAGE, n); r['bild'] = np.asarray(Image.open(io.BytesIO(base64.b64decode(r['bild'].split(',')[1]))).convert('RGBA'))
        await b.close(); return aus


# ---------- Messen ----------
def flaeche(k, o, W, H):
    """Der alte Umriss eines Dings auf der Karte"""
    m = np.zeros((H, W), bool); a = k['bild'][o['oy']:o['oy'] + o['h'], :o['w'], 3] > 150; x0, y0, x1, y1 = max(0, o['x']), max(0, o['t']), min(W, o['x'] + o['w']), min(H, o['t'] + o['h'])
    if x1 > x0 and y1 > y0: m[y0:y1, x0:x1] = a[y0 - o['t']:y1 - o['t'], x0 - o['x']:x1 - o['x']]
    return m


def dahinter(k, y, W, H):
    """Wo eine Figur stehen kann, die hinter einem Ding mit dem Fußpunkt y steht"""
    m = np.zeros((H, W), bool)
    for i, j in k['geh']:
        if y > j * 32 + 3: m[max(0, j * 32 - 28):j * 32 + 31, max(0, i * 32 - 4):i * 32 + 36] = True
    return m


def fremd(neu, boden, s):
    """Was im Ausschnitt s anders aussieht als der freie Boden ringsum. Geschlossene Umrisse zählen ganz"""
    H, W = boden.shape; weit = np.s_[max(0, s[0].start - 40):min(H, s[0].stop + 40), max(0, s[1].start - 40):min(W, s[1].stop + 40)]; lab = lambda a: cv2.cvtColor(a.astype(np.float32) / 255, cv2.COLOR_RGB2LAB); P = lab(neu[weit])[boden[weit]]
    if len(P) < 200: return np.ones((s[0].stop - s[0].start, s[1].stop - s[1].start), bool)
    P = P[::max(1, len(P) // 4000)].astype(np.float32); cv2.setRNGSeed(1); _, _, C = cv2.kmeans(P, 7, None, (3, 20, .5), 2, cv2.KMEANS_PP_CENTERS); A = lab(cv2.GaussianBlur(neu[s], (3, 3), 0)); d = np.sqrt(((A[:, :, None] - C[None, None]) ** 2).sum(-1)).min(-1)
    m = nd.median_filter((d > 13).astype(np.uint8), 3) > 0; return nd.binary_opening(nd.binary_fill_holes(nd.binary_closing(m, iterations=1)), iterations=1)


def nachziehen(neu, m, boden, rand=7):
    """Der Umriss m, an das neue Bild angepasst. boden: dort ist sicher freier Boden"""
    ys, xs = np.where(m); H, W = m.shape; s = np.s_[max(0, ys.min() - 24):min(H, ys.max() + 25), max(0, xs.min() - 24):min(W, xs.max() + 25)]; M = m[s]; weit = nd.binary_dilation(M, iterations=rand); anders = fremd(neu, boden, s)
    g = np.full(M.shape, cv2.GC_BGD, np.uint8); g[weit] = cv2.GC_PR_BGD; g[M & anders] = cv2.GC_PR_FGD; g[boden[s] & ~weit] = cv2.GC_BGD; f = anders & weit
    if min((g == cv2.GC_PR_FGD).sum(), (g == cv2.GC_BGD).sum()) >= 60:
        try: cv2.setRNGSeed(1); cv2.grabCut(neu[s][..., ::-1].copy(), g, None, np.zeros((1, 65)), np.zeros((1, 65)), 3, cv2.GC_INIT_WITH_MASK); f &= nd.binary_dilation((g == cv2.GC_FGD) | (g == cv2.GC_PR_FGD), iterations=1)
        except cv2.error: pass
    f = nd.binary_fill_holes(nd.binary_opening(f, iterations=1)); L, n = nd.label(f); gross = np.bincount(L.ravel()); gross[0] = 0; aus = np.zeros_like(m); aus[s] = (gross >= 60)[L]; return aus


def lava(name, neu, k, frei):
    """Flüssige Lava: große, satt orange Flächen, nicht auf den Wegen"""
    if name in OHNE_LAVA: return np.zeros(frei.shape, bool)
    r, g, b = (neu[..., i].astype(int) for i in range(3)); m = (r > 205) & (g > 60) & (g < 215) & (b < 95) & (r - b > 130)
    if name == 'glutpass': m = (r > 185) & (r - b > 75) & ~frei
    if name == 'hammerglut':                                              # Kupferdächer sehen aus wie Lava. Hier fließt sie nur im Kanal
        n = np.kron(np.array([[c == '~' for c in z] for z in k['z']]), np.ones((32, 32), bool)); m &= nd.binary_dilation(n, iterations=26)
    L, n = nd.label(nd.binary_closing(m, iterations=1)); gross = np.bincount(L.ravel()); gross[0] = 0; return (gross >= 420)[L]


def scheiben(neu, k, W, H):
    """Fenster und Lampen: helle warme Flecken dort, wo auch die alten Häuser Licht hatten"""
    r, g, b = (neu[..., i].astype(int) for i in range(3)); hell = (r > 205) & (g > 140) & (r - b > 50); aus = []; nah = np.zeros((H, W), bool); Y, X = np.ogrid[:H, :W]
    for o in k['dinge']:
        for l in o['licht']: cx, cy = o['x'] + l[0], o['t'] + l[1]; a, c = max(5, min(l[2], l[3]) * 1.25), max(5, min(l[2], l[3]) * 1.25); nah |= ((X - cx) / (a + 3)) ** 2 + ((Y - cy) / (c + 3)) ** 2 < 1
    L, n = nd.label(nd.binary_closing(hell & nah, iterations=2))
    for i, s in enumerate(nd.find_objects(L), 1):
        m = (L[s] == i) & hell[s]
        if m.sum() < 14: continue
        y0, x0 = s[0].start, s[1].start; f = np.zeros(m.shape + (4,), np.uint8); f[m, :3] = np.clip(neu[s][m].astype(float) * 1.08 + 6, 0, 255); f[m, 3] = 255; h, w = m.shape; aus.append((f, x0, y0, y0 + h, [x0 + w // 2, y0 + h // 2, round(min(24, max(w, h) / 2), 1), 0]))
    for o in k['dinge']:                                                  # Laternen: ein runder warmer Fleck oben auf einem schmalen Ding
        if o['licht'] or o['extra'] or o['baum'] or o['w'] > 60 or o['h'] < 60 or o['h'] < 1.3 * o['w'] or o['x'] < 0 or o['t'] < 0: continue
        s = np.s_[o['t']:o['t'] + o['h'] // 2, o['x']:o['x'] + o['w']]; L, n = nd.label(nd.binary_opening((r[s] > 185) & (g[s] > 85) & (r[s] - b[s] > 70), iterations=2))
        for i, q in enumerate(nd.find_objects(L), 1):
            h, w = q[0].stop - q[0].start, q[1].stop - q[1].start; m = nd.binary_fill_holes(L[q] == i)
            if not (12 <= h <= 30 and 12 <= w <= 30 and .6 < w / h < 1.6 and m.mean() > .55): continue
            x0, y0 = o['x'] + q[1].start, o['t'] + q[0].start; f = np.zeros((h, w, 4), np.uint8); c = neu[y0:y0 + h, x0:x0 + w].astype(float); f[m, :3] = np.clip(c[m] * .75 + np.array([255, 214, 122]) * .4, 0, 255); f[m, 3] = 255; aus.append((f, x0, y0, y0 + h, [x0 + w // 2, y0 + h // 2, 12, 0])); break
    return aus


def halme(neu, k):
    """Halme vor den Beinen im hohen Gras: ein Stück Wiese aus dem Bild, oben ausgefranst. None ohne hohes Gras"""
    z = k['z']; W = sorted(((neu[y * 32 - 3:y * 32 + 35, x * 32 - 3:x * 32 + 35].std(), x, y) for y in range(1, k['h'] - 1) for x in range(1, k['w'] - 1) if all(z[y + b][x + a] == ',' for a in (-1, 0, 1) for b in (0, 1))))
    if not W: return None
    _, x, y = W[len(W) // 3]; a = np.dstack([neu[y * 32 - 3:y * 32 + 35, x * 32 - 3:x * 32 + 35], np.zeros((38, 38), np.uint8)]); zufall = np.random.default_rng(5)
    for i in range(38):
        rand = abs(i - 18.5) / 18.5; oben = int(21 + rand ** 3 * 9 + (0 if i % 4 < 2 else 4) + zufall.integers(0, 4)); a[oben:37 - int(rand ** 4 * 5), i, 3] = 255
    return sauber(a)


# ---------- Bauen ----------
def baue(name, k, quelle, probe):
    neu = np.asarray(Image.open(quelle / 'bilder' / (name + '.png')).convert('RGB')).copy(); H, W = neu.shape[:2]; assert (W, H) == (k['w'] * 32, k['h'] * 32), name
    bilder, B = {}, {'stanzen': [], 'licht': [], 'dinge': [], 'strom': []}; frei = np.zeros((H, W), bool); alle = np.zeros((H, W), bool)
    for i, j in k['geh']: frei[j * 32:j * 32 + 32, i * 32:i * 32 + 32] = True
    dinge = [o for o in k['dinge'] if o['extra'] is None or o['extra'] in IM_BILD]; U = [flaeche(k, o, W, H) for o in dinge]
    for m in U: alle |= m
    boden = frei & ~nd.binary_dilation(alle, iterations=4); vorn = np.zeros((H, W), bool)
    # Lava zuerst: Unter allem, was herausgeschnitten wird, fließt sie nicht
    glut = lava(name, neu, k, frei); weich = nd.gaussian_filter(nd.binary_erosion(glut, iterations=2).astype(float), 1.0)
    # Häuser, die abends aufstehen (Rußheim): eigenes Ding, darunter geht der Boden weiter
    loch = np.zeros((H, W), bool); eigen = set()
    if name == 'russheim':
        for n, o in enumerate(dinge):
            if o['w'] > 100 and not o['baum'] and any(k['z'][y][x] == 'D' and o['x'] < x * 32 and o['x'] + o['w'] > x * 32 + 32 and abs(o['t'] + o['h'] - y * 32 - 32) < 8 for x, y, *_ in k['tore']):
                m = nachziehen(neu, U[n], boden, 5) | nd.binary_erosion(U[n], iterations=3); m[(o['t'] + o['h']):] = False; eigen.add(n); loch |= m
                a = np.dstack([neu, m * 255])[o['t']:o['t'] + o['h'], o['x']:o['x'] + o['w']]; bilder['h%d' % n] = sauber(a.astype(np.uint8)); B['dinge'].append({'x': o['x'], 't': o['t'], 'y': o['y'], 'b': 'h%d' % n})
    for e in k['extras']:                                                 # ein Felsblock, den man wegschlägt
        if e['bild'] == 'felsblock':
            n = next(i for i, o in enumerate(dinge) if o['extra'] == 'felsblock'); o = dinge[n]; m = nachziehen(neu, U[n], boden, 5); eigen.add(n); loch |= m; a = np.dstack([neu, m * 255])[o['t']:o['t'] + o['h'], o['x']:o['x'] + o['w']]; bilder['fels'] = sauber(a.astype(np.uint8)); felsblock = [{'b': 'fels', 'wenn': '!' + e['flag']}]
    fertig = neu.copy()
    if name == 'hammerglut':                                              # der Hammer der Großen Esse bewegt sich: sein Kopf ist ein eigenes Ding, dahinter glüht es
        x0, y0, x1, y1 = 790, 1076, 844, 1103; bilder['hammer'] = Image.fromarray(np.dstack([neu[y0:y1, x0:x1], np.full((y1 - y0, x1 - x0), 255)]).astype(np.uint8)); streifen = neu[y1:y1 + 4, x0:x1].mean(0); fertig[y0 + 4:y1, x0:x1] = np.clip(streifen * np.linspace(.45, 1, y1 - y0 - 4)[:, None, None], 0, 255)
        esse = max((o for o in dinge if o['x'] < x0 and o['x'] + o['w'] > x1 and o['t'] < y0 and o['h'] > 300), key=lambda o: o['h']); B['dinge'].append({'x': x0, 't': y0, 'y': esse['y'] + .2, 'b': 'hammer', 'regt': 'eschhammer', 'rand': 46})
    if loch.any(): fertig = cv2.inpaint(fertig, (nd.binary_dilation(loch, iterations=3) * 255).astype(np.uint8), 5, cv2.INPAINT_TELEA)
    # Schablonen: je Fußpunkt eine
    je = {}
    for n, (o, m) in enumerate(zip(dinge, U)):
        if n in eigen: continue
        kr = dahinter(k, o['y'], W, H)
        if (m & kr).sum() < 12: continue
        f = nachziehen(neu, m, boden) & kr
        if any(f[y - 20:y + 20, x - 6:x + 6].any() for x, y in NICHT.get(name, [])): continue
        if f.sum() >= 24: vorn |= f; je[(round(o['y'], 2), o['x'], o['t'])] = f
    for i, ((y, *_), f) in enumerate(sorted(je.items())):
        ys, xs = np.where(f); s = np.s_[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; h, w = f[s].shape; a = np.zeros((h, w, 4), np.uint8); a[f[s]] = 255; bilder['s%d' % i] = Image.fromarray(a); B['stanzen'].append(['s%d' % i, int(xs.min()), int(ys.min()), y])
    # Lava in Stücken
    weich[vorn | loch] = 0; L, n = nd.label(nd.binary_dilation(weich > .05, iterations=6))
    for i, s in enumerate(nd.find_objects(L), 1):
        for x0 in range(s[1].start, s[1].stop, STUECK):
            q = np.s_[s[0], x0:min(s[1].stop, x0 + STUECK)]; a = np.zeros(weich[q].shape + (4,), np.uint8); a[..., :3] = 255; a[..., 3] = np.round(weich[q] * (L[q] == i) * 15) * 17
            if (a[..., 3] > 0).sum() > 200: key = 'l%d' % len(B['strom']); bilder[key] = sauber(a); B['strom'].append([key, x0, s[0].start])
    for i, (f, x, t, y, l) in enumerate(scheiben(neu, k, W, H)):
        if glut[t:y, x:x + f.shape[1]].mean() > .5 or any(abs(l[0] - a) < 9 and abs(l[1] - c) < 9 for a, c in KEIN_LICHT.get(name, [])): continue
        bilder['n%d' % i] = Image.fromarray(f); B['licht'].append(['n%d' % i, x, t, y, l])
    gras = halme(neu, k)
    if gras: bilder['hoch'] = gras
    # Aufgabendinge
    extras = {}
    for n in sorted({e['bild'] for e in k['extras']}):
        if n == 'felsblock': extras[n] = felsblock
        elif n in IM_BILD: extras[n] = []
        elif n in DINGE:
            L = []
            for datei, wenn in DINGE[n]:
                if datei not in bilder: bilder[datei] = sauber(Image.open(quelle / 'ding' / (datei + '.png')).convert('RGBA'))
                L.append({'b': datei, **({'wenn': wenn} if wenn else {})})
            extras[n] = L
    if name == 'aschenstrand': bilder['schiff'] = sauber(Image.open(quelle / 'ding/schiff.png').convert('RGBA')); extras['ascheschiff'] = [{'b': 'schiff'}]
    for n in VORRAT.get(name, []): bilder['v' + n] = sauber(Image.open(quelle / 'ding' / (n + '.png')).convert('RGBA'))
    if probe:
        v = neu.astype(float).copy(); v[weich > .5] = v[weich > .5] * .5 + np.array([60, 90, 255]) * .5; v[vorn] = v[vorn] * .4 + np.array([255, 40, 200]) * .6; v[loch] = v[loch] * .5 + np.array([60, 255, 120]) * .5; v = v.astype(np.uint8)
        for _, x, t, y, l in B['licht']: v[max(0, l[1] - 3):l[1] + 3, max(0, l[0] - 3):l[0] + 3] = (0, 255, 255)
        Image.fromarray(v).save(probe / (name + '_vor.png')); Image.fromarray(fertig).save(probe / (name + '_grund.png'))
    # ---- Schreiben ----
    ziel = ROOT / 'grafik/land/asche'; ziel.mkdir(parents=True, exist_ok=True); summe = hashlib.sha1(); groesse = 0
    def schreibe(datei, im, **mehr):
        nonlocal groesse
        p = io.BytesIO(); im.save(p, 'WEBP', method=6, **mehr); d = p.getvalue(); (ziel / (datei + '.webp')).write_bytes(d); summe.update(d); groesse += len(d)
    schreibe(name, Image.fromarray(fertig), quality=GUETE)
    if name in KALT: schreibe(name + '_kalt', Image.open(quelle / 'bilder' / (name + '_kalt.png')).convert('RGB'), quality=GUETE)
    platz, bogen = packe(bilder); schreibe(name + '_teile', bogen, lossless=True, quality=100, exact=False); f = fertig[::8, ::8].reshape(-1, 3).mean(0).astype(int); setze = lambda d: {**d, 'b': platz[d['b']]}
    V = {'stand': summe.hexdigest()[:8], 'farbe': '#%02x%02x%02x' % tuple(f), **({'hoch': platz['hoch']} if gras else {}), 'rauch': k['rauch'] + SCHLOT.get(name, []), 'flicken': [], 'vorrat': {n: platz['v' + n] for n in VORRAT.get(name, [])}, 'extras': {n: [setze(d) for d in L] for n, L in extras.items()},
         'strom': [platz[a] + [x, y] for a, x, y in B['strom']], 'stanzen': [platz[a] + [x, y, r] for a, x, y, r in B['stanzen']], 'licht': [platz[a] + [x, y, r, l] for a, x, y, r, l in B['licht']], 'dinge': [setze(d) for d in B['dinge']]}
    print('%-13s %3d Schablonen, %3d Lichter, %2d Lava, %d Dinge, %d KB' % (name, len(B['stanzen']), len(B['licht']), len(B['strom']), len(B['dinge']), groesse // 1024)); return V


def main():
    arg = sys.argv[1:]; probe = None
    if '--probe' in arg: i = arg.index('--probe'); probe = pathlib.Path(arg[i + 1]); probe.mkdir(parents=True, exist_ok=True); del arg[i:i + 2]
    quelle = pathlib.Path(arg[0]); namen = arg[1:] or KARTEN; js = ROOT / 'js/08t_land_asche_bogen.js'; alt = {}
    if js.exists():
        for z in js.read_text(encoding='utf8').splitlines():
            if z.startswith('ASCHEBOGEN('): n, d = z[11:-2].split(', ', 1); alt[json.loads(n)] = d
    kurz = lambda v: json.dumps(v, ensure_ascii=False, separators=(',', ':'))
    for n, k in asyncio.run(fragen(namen)).items(): alt[n] = kurz(baue(n, k, quelle, probe))
    js.write_text("'use strict';\n// Verzeichnis der gemalten Aschenland-Karten, geschrieben von tools/aschebogen.py, nicht von Hand ändern. Angemeldet wird in js/08t_land_asche.js\n" + ''.join('ASCHEBOGEN(%s, %s);\n' % (json.dumps(n), alt[n]) for n in KARTEN if n in alt), encoding='utf8')


if __name__ == '__main__': main()
