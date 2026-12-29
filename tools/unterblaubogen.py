# Packt die gemalten Teile der Unterwasserwelt in wenige Bögen und schreibt das Verzeichnis dazu (Block BOGEN in js/08t_unterblau.js).
#
#   python3 tools/unterblaubogen.py WERKSTATT      WERKSTATT ist der Ordner mit baukasten/unterblau und unterblau/ (liegt nicht im Spiel). Braucht pillow, numpy, scipy
#
# Gleiche Form wie tools/landbogen.py (grafik/land/<land>/teile.webp, boden.webp, verlustfrei), dazu kampf.webp. Unterschied: Hier wird aus den großen Bildern
# verkleinert, weil Korallen, Tang und Schiff andere Größen brauchen als im Baukasten. Verkleinert wird mit unterblau/klein.py, also genau wie dort.
#   GRAU   Wuchs. Gespeichert wird nur die Helligkeit von 0 (Umriss) bis 255 (Licht), die Farbe legt js/08t_unterblau.js darüber. So hat jede Karte ihre eigenen Töne
#   BUNT   Einzelstücke in ihren gemalten Farben
import sys, io, json, hashlib, pathlib, importlib.util
import numpy as np
from PIL import Image
ROOT, WERK = pathlib.Path(__file__).resolve().parent.parent, pathlib.Path(sys.argv[1])
BAU, STUECK, ZIEL, JS = WERK / 'baukasten/unterblau', WERK / 'unterblau', ROOT / 'grafik/land/unterblau', ROOT / 'js/08t_unterblau.js'
spec = importlib.util.spec_from_file_location('klein', STUECK / 'klein.py'); K = importlib.util.module_from_spec(spec); spec.loader.exec_module(K)
BREIT, LUFT, FERTIG = 1024, 2, {}
WAHL = {v['datei']: v for w in (BAU, STUECK) for v in json.loads((w / 'wahl.json').read_text()).values()}


def roh(datei, basis=BAU):
    """Großes Bild, freigestellt: (Farben, Maske)"""
    if datei not in FERTIG:
        w = WAHL.get('roh/' + datei, {}); FERTIG[datei] = K.frei(str(basis / 'roh' / datei), w.get('loch', True), w.get('unten'), w.get('schein'), w.get('ab', 70), w.get('dicht', 0))
    return FERTIG[datei]


def gross(name, basis=STUECK):
    a = np.array(Image.open(basis / 'gross' / (name + '.png')).convert('RGBA')).astype(float); return a[..., :3], a[..., 3] > 128


def grau(o):
    """Helligkeit auf 0 bis 255 gestreckt. Der Umriss bleibt dunkel, die Mitte liegt bei der Hälfte der Farbreihe"""
    al = o[..., 3] > 0; l = o[..., :3].astype(float) @ np.array([.35, .5, .15]); innen = l[al & (l > 46)]; a, m, b = np.percentile(innen, [3, 50, 98]); t = np.where(l < m, 0.16 + 0.36 * (l - a) / max(1, m - a), 0.52 + 0.46 * (l - m) / max(1, b - m)); t = np.where(l <= 46, l / 46 * 0.1, t).clip(0, 1)
    r = np.zeros_like(o); r[..., 0] = r[..., 1] = r[..., 2] = np.where(al, (t * 31).round() * 8.2, 0); r[..., 3] = al * 255; return r


def quetsch(quelle, f):
    """Schmaler oder breiter machen, Höhe bleibt"""
    a, m = quelle; b = round(a.shape[1] * f); eng = lambda q: np.array(Image.fromarray(q.astype(np.float32)).resize((b, a.shape[0]), Image.BOX)); return np.dstack([eng(a[..., i]) for i in range(3)]), eng(m * 1.0) > 0.5


def schiff(o):
    """Der gemalte Dampfer, 861 x 342, wird auf seinen Grundriss gebracht: Tor (Mitte bei 435) genau über der Tür, rechts 84 Punkte kürzer, der rote Bauch höher und das Heck voller.
    Neu ist nur Blech, es kommt aus der glatten Stelle in der Mitte des Bildes. Die Schraube fehlt, sie dreht sich im Spiel für sich"""
    o = o.astype(float); weg = 84; h, w, _ = o.shape; o[:122, 660:812, 3] = 0; o[:147, 724:762, 3] = 0
    k = np.abs(o[:, :-weg, :3] - o[:, weg:, :3]).sum(-1)[:, 490:600] + 200 * (o[:, 490:600, 3] != o[:, 490 + weg:600 + weg, 3]); wert, her = k.copy(), np.zeros(k.shape, int)      # die Schnittlinie sucht sich Stellen, an denen beide Seiten gleich aussehen
    for y in range(1, h):
        q = np.pad(wert[y - 1], 1, constant_values=1e9); s = np.stack([q[:-2], q[1:-1], q[2:]]); her[y] = s.argmin(0) - 1; wert[y] += s.min(0)
    x = int(wert[-1].argmin()); neu = np.zeros((h, w - weg, 4))
    for y in range(h - 1, -1, -1): c = 490 + x; neu[y] = np.concatenate([o[y, :c], o[y, c + weg:]]); x = min(k.shape[1] - 1, max(0, x + her[y, x]))
    o = neu; w -= weg; LINIE, HOCH, PLUS = 232, 241, 112; r = np.zeros((h + PLUS, w, 4)); r[PLUS:] = o; blech = o[112:222, 330:488, :3].copy(); bh, bw, _ = blech.shape; mitte = np.median(blech.reshape(-1, 3), 0); rost = np.abs(blech - mitte).sum(-1) > 60; blech[K.nd.binary_dilation(rost, iterations=3)] = mitte; blech = mitte + (blech - mitte) * 0.8; spiegel = lambda v, n: np.where((v // n) % 2 == 0, v % n, n - 1 - v % n)
    fern = K.nd.distance_transform_edt(np.pad(r[..., 3] > 0, ((0, 0), (0, 60)), mode='edge'))[:, :w]      # wie weit es bis zum alten Umriss ist
    alt = np.array([next((y for y in range(h) if o[y, x, 3]), h) for x in range(w)]); xc, links, rechts = 352, 84, w - 4
    for x in range(links, w):
        u = (x - xc) / ((rechts - xc) if x > xc else (xc - links)); hr = HOCH * (1 - (u ** 4 * 0.5 if x > xc else abs(u) ** 2.4 * 0.985)); 
        if x > rechts - 14: hr -= (x - rechts + 14) ** 2 * 0.16
        oben, unten = round(LINIE + PLUS - hr), min(LINIE + PLUS - 6, alt[x] + PLUS + 60)
        r[:oben, x] = 0
        for y in range(oben, max(oben, unten)):
            d = fern[y, x] if y >= alt[x] + PLUS else 0; q = r[y, x, :3].copy(); blau = 1 if d <= 11 else 0 if q[0] < q[1] * 1.75 or q[2] > q[0] * 0.75 else max(0, 1 - (d - 11) / 44)
            if not blau: continue
            c = blech[spiegel(np.array(y - PLUS - 112), bh), spiegel(np.array(x - 330), bw)]; v = 1 - 0.1 * max(0, (y - oben) / 150) - 0.14 * max(0, (x - 560) / 220) + 0.04; r[y, x, :3] = c * v * blau + q * (1 - blau); r[y, x, 3] = 255
        rand = [r[y, x, :3].copy() for y in range(oben, oben + 9)]
        for i in range(9): f = (np.array([38, 24, 44]) if i < 2 else rand[i] * 0.45 + np.array([240, 132, 112]) * 0.55 if i < 6 else rand[i] * 0.75 + np.array([222, 104, 96]) * 0.25); r[oben + i, x] = [*f, 255]
        if x > w - 3: r[oben:LINIE + PLUS, x] = [38, 24, 44, 255]
    for rx, ry, rw, rh, zx, zy in ((456, 96, 52, 30, 300, 74), (310, 140, 44, 30, 470, 52), (330, 190, 60, 36, 212, 104), (520, 200, 34, 30, 640, 92)):      # Rostflecken aus dem Bild, jeder nur einmal
        for y in range(rh):
            for x in range(rw):
                q = o[ry + y, rx + x, :3]
                if q[0] < q[1] * 1.85 and q[0] > q[2] * 1.2 and q.sum() < 330 and r[zy + y, zx + x, 3]: r[zy + y, zx + x, :3] = q
    # zwei Plattennähte mit Nieten
    for n, (y0, y1) in enumerate(((62, 86), (128, 138))):
        for x in range(150 if n else 212, w - 24 if n else 700):
            u = (x - 120) / (w - 150); y = round(y0 + (y1 - y0) * u - np.sin(u * np.pi) * 14); 
            if r[y - 8, x, 3] == 0 or y > alt[x] + PLUS + 8 and alt[x] + PLUS + 8 < 1: continue
            if y < alt[x] + PLUS + 12 or 300 < x < 500: r[y, x, :3] *= 0.62; r[y + 1, x, :3] = r[y + 1, x, :3] * 0.8 + 45; 
            if x % 17 < 3 and (y < alt[x] + PLUS + 4 or 300 < x < 500):
                for j in range(3): r[y + 5 + j, x, :3] = [[214, 150, 140], [150, 92, 92], [92, 44, 56]][j]
    return r.round().clip(0, 255).astype(np.uint8)


teile, boden, kampf = {}, {}, {}
def nimm(name, quelle, hoch, farben=24, breit=2000, ist_grau=False):
    a, m = quelle; o = K.klein(a.clip(0, 255), m, (breit, hoch), farben); teile[name] = Image.fromarray(grau(o) if ist_grau else o)


# ---------- Wuchs, nur Helligkeit ----------
KORALLEN = {'geweih': (52, 'geweih_2', 'geweih_1'), 'faecher': (54, 'faecher_1', 'faecher_2'), 'hirn': (38, 'hirn2_1', 'hirn2_2'), 'orgel': (52, 'orgel_1', 'orgel_2'), 'tisch': (46, 'tisch_2', 'tisch_1'),
            'kissen': (32, 'kissen2_1', 'kissen2_2'), 'becher': (52, 'becher2_1', 'becher2_2'), 'anemone': (44, 'anemone_1', 'anemone_2'), 'finger': (48, 'finger_1', 'finger_2'), 'strauch': (46, 'hirn_1', 'hirn_2')}
for form, (h, *roben) in KORALLEN.items():
    for i, r in enumerate(roben):
        for g, f in (('s', 0.66), ('m', 1), ('g', 1.6)): nimm('kor_%s%d_%s' % (form, i, g), roh('kor_%s.png' % r), round(h * f), 14 if g == 's' else 18, ist_grau=True)
for i, r in enumerate(('tang1_2', 'tang1_1', 'tang2_2')):
    for h in (126, 184, 246, 324): nimm('stamm%d_%d' % (i, h), roh(r + '.png'), h, 18, ist_grau=True)
for h in (66, 90, 114): nimm('tang0_%d' % h, roh('tang2_2.png'), h, 16, ist_grau=True); nimm('tang1_%d' % h, roh('tang2_1.png'), h, 16, ist_grau=True)
nimm('farn0', roh('tang3_2.png'), 56, 18, ist_grau=True); nimm('farn1', roh('tang3_1.png'), 56, 18, ist_grau=True); nimm('farn2', roh('seegras_1.png'), 40, 18, ist_grau=True)
for i, (r, f, h) in enumerate((('seegras_1', 0.62, 30), ('seegras_2', 0.56, 32), ('seegras_1', 0.5, 26), ('seegras_2', 0.68, 26))): nimm('halm%d' % i, quetsch(roh(r + '.png'), f), h, 12, ist_grau=True)      # schmale Büschel, dicht an dicht gesetzt ergeben sie die Wiese
nimm('gras0', roh('seegras_halme_2.png'), 26, 14, 72, ist_grau=True); nimm('gras1', roh('seegras_halme_1.png'), 24, 14, 84, ist_grau=True); nimm('bueschel0', roh('seegras_1.png'), 32, 14, ist_grau=True); nimm('bueschel1', roh('seegras_2.png'), 30, 14, ist_grau=True)
for h in (84, 104, 124): nimm('pfeife_%d' % h, gross('orgelkoralle'), h, 20, ist_grau=True)
nimm('muschel_zu', gross('muschel_zu'), 78, 20, ist_grau=True)
for n in ('zu_3', 'offen_2'): nimm('summ_' + n[:-2], roh('summmuschel_%s.png' % n), 36, 16, ist_grau=True)

# ---------- Einzelstücke in Farbe ----------
nimm('muschel_offen', gross('muschel_offen'), 88, 30); nimm('tisch', gross('tischkoralle'), 132, 30); nimm('tor', gross('korallenbogen'), 226, 48); nimm('abgrund', gross('abgrund', BAU), 142, 40)
nimm('altmuschel', gross('altmuschel'), 184, 48); nimm('glimmkoralle', gross('glimmkoralle'), 64, 24); nimm('webstuhl', roh('webstuhl_3.png'), 188, 40); nimm('spalte', gross('leuchtspalte', BAU), 46, 24); nimm('vorhang', gross('vorhang_zu', BAU), 104, 20)
for i in (1, 2, 3): nimm('schlot%d' % i, roh('schornstein_%d.png' % i), (112, 104, 104)[i - 1], 32)
nimm('steig', quetsch(gross('quelle', BAU), 1.46), 45, 32)      # flacher, wie alles hier von schräg oben gesehen
# Schildkröte: Kopf und Körper getrennt, beide nach links gedreht. Der Kopf macht im Spiel die Augen auf
a, m = roh('schildkroete_3.png'); ys, xs = np.where(m); a, m = a[ys.min():ys.max() + 1, xs.min():xs.max() + 1][:, ::-1], m[ys.min():ys.max() + 1, xs.min():xs.max() + 1][:, ::-1]
nimm('alte', (a, m), 338, 56)
# Das Schiff: Die Schraube kommt weg (sie dreht sich im Spiel für sich), und der rote Bauch wird höher, damit er die Felder deckt. Gestreckt wird nur glattes Blech
a, m = gross('schiff'); h, w = m.shape
def rechteck(x0, y0, x1, y1): return (slice(round(y0 * h / 340), round(y1 * h / 340)), slice(round(x0 * w / 859), round(x1 * w / 859)))
s = rechteck(668, 0, 808, 122); nimm('schraube', (a[s], m[s]), 118, 24)
teile['schiff'] = Image.fromarray(schiff(K.klein(a, m, (861, 342), 64)))

# ---------- Boden und Kampf ----------
for n in 'sand waldgrund schiffssand tiefenfels blasssand riffwand tangwand schwarzfels'.split(): boden[n] = Image.open(BAU / (n + '.png')).convert('RGBA')
for n in 'riff tangwald tiefe schiffsbauch'.split(): kampf[n] = Image.open(STUECK / 'kampf' / (n + '.png')).convert('RGBA')


def packe(menge):
    """Regalweise, die hohen zuerst."""
    x = y = hoch = 0; platz = {}
    for name, im in sorted(menge.items(), key=lambda t: (-t[1].height, t[0])):
        if x + im.width > BREIT: x = 0; y += hoch + LUFT; hoch = 0
        platz[name] = (x, y, im.width, im.height); x += im.width + LUFT; hoch = max(hoch, im.height)
    bogen = Image.new('RGBA', (BREIT, y + hoch), (0, 0, 0, 0))
    for name, (a, b, _, _) in platz.items(): bogen.paste(menge[name], (a, b))
    return platz, bogen


ZIEL.mkdir(parents=True, exist_ok=True); zeilen, stand = [], hashlib.sha1()
for bogen, menge in (('teile', teile), ('boden', boden), ('kampf', kampf)):
    platz, bild = packe(menge); puffer = io.BytesIO(); bild.save(puffer, 'WEBP', lossless=True, quality=100, method=6); daten = puffer.getvalue(); stand.update(daten); (ZIEL / (bogen + '.webp')).write_bytes(daten)
    print('%-6s %4d x %-4d %7d Bytes, %d Teile' % (bogen, *bild.size, len(daten), len(menge))); eintrag = ['%s: %s' % (n, json.dumps(platz[n])) for n in menge]
    zeilen.append('  %s: {      // Name: x, y, Breite, Höhe\n' % bogen + ''.join('    ' + ', '.join(eintrag[i:i + 6]) + ',\n' for i in range(0, len(eintrag), 6)) + '  },\n')
text = JS.read_text(encoding='utf8'); vorne, rest = text.split('  // BOGEN ANFANG', 1); hinten = rest.split('  // BOGEN ENDE', 1)[1]
JS.write_text(vorne + "  // BOGEN ANFANG (schreibt tools/unterblaubogen.py, nicht von Hand ändern)\n  stand: '%s',\n%s  // BOGEN ENDE" % (stand.hexdigest()[:8], ''.join(zeilen)) + hinten, encoding='utf8')
