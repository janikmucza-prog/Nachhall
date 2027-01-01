# Packt die gemalten Bilder des Parks (Wartplatz und neun Zonen) und schreibt js/08t_land_park_bogen.js.
#
#   python3 tools/parkbogen.py BILDER [--probe ORDNER] [karte …]      BILDER: werkstatt/baukasten/park des Zeichen-Zweigs (bilder/ und ding/)
#
# Der Zeichner liefert jede Karte als ein fertiges Bild, wie im Aschenland. Gemessen wird darum mit denselben Werkzeugen (tools/aschebogen.py): Umrisse der alten Dinge, am neuen Bild nachgezogen.
# Der Wartplatz hat zwei Bilder, alle Ländertore zu und alle offen. Gespeichert werden beide und je Tor eine weiche Fläche, in der sie sich unterscheiden (1/8 Größe). Das Spiel blendet damit jedes Tor einzeln auf.
# Bäume und Felsen an den Toren haben je nach Zustand andere Umrisse. Darum gibt es dort zwei Sätze Schablonen, jede mit ihrem Tor und ihrem Zustand.
import sys, io, json, asyncio, hashlib, pathlib, base64
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from playwright.async_api import async_playwright
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import aschebogen as AB
from stufenbogen import ROOT, packe, sauber, GUETE

KARTEN = 'sg_platz schonung stillwasser mooshang pk_heide pk_schnee pk_kristall pk_lagune pk_wueste pk_vulkan'.split()
LAENDERTORE = ['pk_heide', 'pk_schnee', 'pk_kristall', 'pk_lagune', 'pk_wueste', 'pk_vulkan']
MITTE = {'pk_kristall': (40, 26, 14), 'pk_lagune': (80, 27, 19), 'pk_wueste': (140, 25, 20), 'pk_vulkan': (200, 19, 20), 'pk_schnee': (240, 17, 18), 'pk_heide': (280, 16, 16)}      # Blatt, Sockel (KARTEN.sg_platz.sockel)
DINGE = {'sg_platz': KARTEN[1:], 'stillwasser': ['ansitz', 'kahn'], 'mooshang': ['hoehle', 'hoehle2', 'ohr']}      # Einzelstücke: js/08t_land_park.js holt sie aus dem Vorrat
OHNE_LICHT = {'pk_kristall'}                                                                                      # im Glimmgang gibt es keine Nacht
LAMPE_FEST = {'mooshang': (16, 0, 5, 4), 'pk_schnee': (15, -12, 5, 7)}      # matte Laternen: wo im Feld das Glas sitzt (Mitte x, y, halbe Breite, halbe Höhe)
KLEIN = 8

# Dieselbe Frage ans Spiel wie im Aschenland. Dazu: alle Länder besucht oder keins, im Wasser kommt man schwimmend überall hin, Laternen stehen in o.licht
def tausch(t, alt, neu): assert t.count(alt) == 1, alt; return t.replace(alt, neu)
FRAGE = tausch(AB.FRAGE, "const k = KARTEN[id]", "SP.besucht = window.__offen ? { strohweiler: 1, daunendorf: 1, pilzgarten: 1, fundhafen: 1, siebenbrunn: 1, russheim: 1 } : {}; const k = KARTEN[id]")
FRAGE = tausch(FRAGE, "b.height = D.reduce((a, o) => a + o.b.height, 0)", "const wo = new Map(); { let u = 0; for (const o of D) if (!wo.has(o.b)) { wo.set(o.b, u); u += o.b.height; } b.height = u; }")      # jedes Bild nur einmal, sonst wird der Bogen höher, als der Browser kann
FRAGE = tausch(FRAGE, "const Y = b.getContext('2d'); let y = 0;", "const Y = b.getContext('2d'); for (const [q, u] of wo) Y.drawImage(q, 0, u);")
FRAGE = tausch(FRAGE, "Y.drawImage(o.b, 0, y); y += o.b.height; return", "return")
FRAGE = tausch(FRAGE, "oy: y - o.b.height", "oy: wo.get(o.b)")
FRAGE = tausch(FRAGE, "|| frei(...p))", "|| frei(...p) || k.z[p[1]][p[0]] === '~')")
FRAGE = tausch(FRAGE, "licht: o.b.fensterlicht || []", "licht: [], lampe: (o.licht || []).map(l => [Math.round(l[0]), Math.round(l[1])])")


async def fragen(namen):
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--allow-file-access-from-files']); aus = {}
        for offen in (False, True):
            s = await b.new_page(); s.on('pageerror', lambda e: print('SEITENFEHLER', str(e)[:300])); await s.add_init_script("window.__ohneSchleife = true; window.__offen = %s;" % json.dumps(offen)); await s.goto('file://' + str(ROOT / 'index.html')); await s.wait_for_timeout(400)
            for n in namen:
                if offen and n != 'sg_platz': continue
                r = aus[n + '_offen' * offen] = await s.evaluate(FRAGE, n); r['bild'] = np.asarray(Image.open(io.BytesIO(base64.b64decode(r['bild'].split(',')[1]))).convert('RGBA'))
            await s.close()
        await b.close(); return aus


def lies(p): return np.asarray(Image.open(p).convert('RGB')).copy()


def schablonen(neu, k):
    """Je altem Ding, hinter dem eine Figur stehen kann, seine Fläche im neuen Bild: [(Fußpunkt, Maske)]"""
    H, W = neu.shape[:2]; frei = np.zeros((H, W), bool); alle = frei.copy()
    for i, j in k['geh']: frei[j * 32:j * 32 + 32, i * 32:i * 32 + 32] = True
    fund = lambda o: o['w'] < 48 and k['z'][min(k['h'] - 1, max(0, o['t'] + o['h'] - 6) // 32)][min(k['w'] - 1, max(0, o['x'] + o['w'] // 2) // 32)] in 'TE'      # Beutel und Briefe stellt das Spiel hin
    dinge = [o for o in k['dinge'] if o['extra'] is None and not fund(o)]; U = [AB.flaeche(k, o, W, H) for o in dinge]
    for m in U: alle |= m
    boden = frei & ~nd.binary_dilation(alle, iterations=4); aus = []; kreise = {}
    for o, m in sorted(zip(dinge, U), key=lambda t: (t[0]['y'], t[0]['x'], t[0]['t'])):
        y = round(o['y'], 2); kr = kreise.get(y)
        if kr is None: kr = kreise[y] = AB.dahinter(k, o['y'], W, H)
        if (m & kr).sum() < 12: continue
        f = AB.nachziehen(neu, m, boden) & kr
        if f.sum() < .6 * (m & kr).sum(): f |= nd.binary_opening(m, iterations=1) & kr      # Laub auf Wiese, Moos auf Moos: Farben trennen das nicht. Der Zeichner hält sich aber auf wenige Punkte an die alten Umrisse
        if f.sum() >= 24: aus.append((y, f))
    return aus


def lampen(neu, k, fest=None):
    """Laternen: der helle warme Fleck dort, wo die alte Laterne ihr Licht hatte"""
    r, g, b = (neu[..., i].astype(int) for i in range(3)); aus = []
    for o in k['dinge']:
        for x, y in o['lampe']:
            if fest:
                mx, my, a, c = fest; x0, y0 = x // 32 * 32 + mx - a, int(o['y']) // 32 * 32 + my - c; Y, X = np.mgrid[-c:c + 1, -a:a + 1]; m = (X / (a + .3)) ** 2 + (Y / (c + .3)) ** 2 <= 1
                f = np.zeros(m.shape + (4,), np.uint8); f[m, :3] = np.clip(neu[y0:y0 + 2 * c + 1, x0:x0 + 2 * a + 1].astype(float)[m] * .5 + np.array([255, 206, 112]) * .55, 0, 255); f[m, 3] = 235; aus.append((f, x0, y0, round(o['y'], 2), [x0 + a, y0 + c, 9, 0])); continue
            s = np.s_[max(0, y - 22):y + 23, max(0, x - 16):x + 17]; L, n = nd.label(nd.binary_closing((r[s] > 175) & (g[s] > 120) & (r[s] - b[s] > 55), iterations=1)); gut = []
            for i, q in enumerate(nd.find_objects(L), 1):
                h, w = q[0].stop - q[0].start, q[1].stop - q[1].start; n = (L[q] == i).sum()
                if n >= 12 and w <= 22 and h <= 26: gut.append((n - 2 * abs((q[1].start + q[1].stop) / 2 - 16), i, q))
            if not gut: print('   keine Lampe gefunden bei', x // 32, y // 32); continue
            _, i, q = max(gut, key=lambda t: t[0]); m = nd.binary_fill_holes(L[q] == i); h, w = m.shape; y0, x0 = s[0].start + q[0].start, s[1].start + q[1].start
            f = np.zeros((h, w, 4), np.uint8); f[m, :3] = np.clip(neu[y0:y0 + h, x0:x0 + w].astype(float)[m] * .75 + np.array([255, 214, 122]) * .4, 0, 255); f[m, 3] = 255; aus.append((f, x0, y0, round(o['y'], 2), [x0 + w // 2, y0 + h // 2, 10, 0]))
    return aus


def torflaechen(zu, auf, tore):
    """Je Ländertor die weiche Fläche, in der sich die beiden Bilder des Wartplatzes unterscheiden"""
    H, W = zu.shape[:2]; d = nd.gaussian_filter(np.minimum(np.abs(zu.astype(int) - auf).sum(-1), 200).astype(float), 6) > 34; d = nd.binary_dilation(nd.binary_fill_holes(nd.binary_closing(np.pad(d, 40, 'edge'), iterations=12)), iterations=8)[40:-40, 40:-40]
    Y, X = np.mgrid[:H, :W]; L = [(t[0] * 32 + 16, t[1] * 32 + 16) for n in LAENDERTORE for t in tore if t[2] == n]; fern = np.stack([np.hypot(X - x, Y - y) for x, y in L]); nah = fern.argmin(0); aus = {}
    korn, schnee = (LAENDERTORE.index(n) for n in ('pk_heide', 'pk_schnee')); beide = (nah == korn) | (nah == schnee); nah[beide] = np.where(Y < np.where(X < 160, 402, 450), korn, schnee)[beide]      # hier verläuft die gemalte Grenze, nicht auf halbem Weg
    for i, n in enumerate(LAENDERTORE): aus[n] = np.clip(nd.gaussian_filter((d & (nah == i) & (fern[i] < 430)).astype(float), 7, mode='nearest'), 0, 1)
    # In der Platzmitte hat jedes Land ein Blütenblatt (Winkel im Uhrzeigersinn ab oben) und einen Sockel. Die liegen weit weg vom Tor und gehen mit ihm auf
    weit = np.hypot(X - 719, Y - 558); winkel = np.degrees(np.arctan2(X - 719, 558 - Y)) % 360
    for n, (w, sx, sy) in MITTE.items(): aus[n] = np.maximum(aus[n], ((weit > 10) & (weit < 64) & (np.abs(winkel - w) < 20)) | (np.hypot(X - sx * 32 - 16, Y - sy * 32 - 10) < 24))
    return aus


def baue(name, K, quelle, probe):
    k = K[name]; neu = lies(quelle / 'bilder' / (name + '.png')); H, W = neu.shape[:2]; assert (W, H) == (k['w'] * 32, k['h'] * 32), name
    bilder, stanzen, licht, vorn = {}, [], [], np.zeros((H, W), bool); satz = [(y, f, None) for y, f in schablonen(neu, k)]; lampe = [l + (None,) for l in lampen(neu, k, LAMPE_FEST.get(name))] if name not in OHNE_LICHT else []
    vorrat = {n: n for n in DINGE.get(name, [])}; auf = None
    if name == 'sg_platz':
        auf = lies(quelle / 'bilder/sg_platz_offen.png'); ko = K['sg_platz_offen']; F = torflaechen(neu, auf, k['tore'])
        def wohin(f):
            n = max(F, key=lambda t: (F[t] * f).sum()); return n if (F[n] * f).sum() > .4 * f.sum() else None
        punkt = lambda l: np.s_[l[1]:l[1] + 2, l[0]:l[0] + 2]; wo = lambda l: next((n for n in F if F[n][punkt(l[4])].mean() > .5), None)
        satz = [(y, f, (n, 0) if n else None) for y, f, _ in satz for n in [wohin(f)]] + [(y, f, (n, 1)) for y, f in schablonen(auf, ko) for n in [wohin(f)] if n]
        lampe = [l[:5] + ((n, 0) if n else None,) for l in lampe for n in [wo(l)]] + [l + ((n, 1),) for l in lampen(auf, ko) for n in [wo(l)] if n]
        for n, m in F.items(): a = np.zeros((H // KLEIN, W // KLEIN, 4), np.uint8); a[..., :3] = 255; a[..., 3] = (m.reshape(H // KLEIN, KLEIN, W // KLEIN, KLEIN).mean((1, 3)) * 255).round(); bilder['ftor_' + n] = sauber(a); vorrat['tor_' + n] = 'ftor_' + n
    for i, (y, f, tor) in enumerate(satz):
        if tor is None or not tor[1]: vorn |= f
        ys, xs = np.where(f); s = np.s_[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; h, w = f[s].shape; a = np.zeros((h, w, 4), np.uint8); a[f[s]] = 255; bilder['s%d' % i] = Image.fromarray(a); stanzen.append(['s%d' % i, int(xs.min()), int(ys.min()), y] + ([list(tor)] if tor else []))
    for i, (f, x, t, y, l, tor) in enumerate(lampe): bilder['n%d' % i] = Image.fromarray(f); licht.append(['n%d' % i, x, t, y, l] + ([list(tor)] if tor else []))
    gras = AB.halme(neu, k)
    if gras: bilder['hoch'] = gras
    for n in DINGE.get(name, []): bilder[n] = sauber(Image.open(quelle / 'ding' / (n + '.png')).convert('RGBA'))
    if probe:
        v = neu.astype(float).copy(); v[vorn] = v[vorn] * .4 + np.array([255, 40, 200]) * .6; v = v.astype(np.uint8)
        for _, x, t, y, l, *_r in licht: v[max(0, l[1] - 3):l[1] + 3, max(0, l[0] - 3):l[0] + 3] = (0, 255, 255)
        Image.fromarray(v).save(probe / (name + '_vor.png'))
    ziel = ROOT / 'grafik/land/park'; ziel.mkdir(parents=True, exist_ok=True); summe = hashlib.sha1(); groesse = 0
    def schreibe(datei, im, **mehr):
        nonlocal groesse
        p = io.BytesIO(); im.save(p, 'WEBP', method=6, **mehr); d = p.getvalue(); (ziel / (datei + '.webp')).write_bytes(d); summe.update(d); groesse += len(d)
    schreibe(name, Image.fromarray(neu), quality=GUETE)
    if auf is not None: schreibe(name + '_offen', Image.fromarray(auf), quality=GUETE)
    platz, bogen = packe(bilder); schreibe(name + '_teile', bogen, lossless=True, quality=100, exact=False)
    V = {'stand': summe.hexdigest()[:8], 'farbe': '#%02x%02x%02x' % tuple(neu[::8, ::8].reshape(-1, 3).mean(0).astype(int)), **({'hoch': platz['hoch']} if gras else {}), 'flicken': [], 'vorrat': {n: platz[b] for n, b in vorrat.items()}, 'extras': {},
         'stanzen': [platz[a] + r for a, *r in stanzen], 'licht': [platz[a] + r for a, *r in licht], 'dinge': []}
    print('%-12s %3d Schablonen, %2d Lampen, %d KB' % (name, len(stanzen), len(licht), groesse // 1024)); return V


def main():
    arg = sys.argv[1:]; probe = None
    if '--probe' in arg: i = arg.index('--probe'); probe = pathlib.Path(arg[i + 1]); probe.mkdir(parents=True, exist_ok=True); del arg[i:i + 2]
    quelle = pathlib.Path(arg[0]); namen = arg[1:] or KARTEN; js = ROOT / 'js/08t_land_park_bogen.js'; alt = {}
    if js.exists():
        for z in js.read_text(encoding='utf8').splitlines():
            if z.startswith('PARKBOGEN('): n, d = z[10:-2].split(', ', 1); alt[json.loads(n)] = d
    K = asyncio.run(fragen(namen))
    with ProcessPoolExecutor(4) as P:
        for n, v in zip(namen, P.map(baue, namen, [{m: K[m] for m in K if m.startswith(n)} for n in namen], [quelle] * len(namen), [probe] * len(namen))): alt[n] = json.dumps(v, ensure_ascii=False, separators=(',', ':'))
    js.write_text("'use strict';\n// Verzeichnis der gemalten Parkkarten, geschrieben von tools/parkbogen.py, nicht von Hand ändern. Angemeldet wird in js/08t_land_park.js\n" + ''.join('PARKBOGEN(%s, %s);\n' % (json.dumps(n), alt[n]) for n in KARTEN if n in alt), encoding='utf8')


if __name__ == '__main__': main()
