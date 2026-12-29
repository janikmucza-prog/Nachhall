# Packt die gemalten Teile der Stadt Mittendrin in einen Bogen und schreibt das Verzeichnis dazu (Block BOGEN in js/08t_stadt.js).
#
#   python3 tools/stadtbogen.py STADTORDNER WERKSTATT      STADTORDNER: die Stücke der Stadt (kajuete_rot.png, s_topf.png, ...). WERKSTATT: Ordner mit baukasten/unterblau und unterblau/. Beides liegt nicht im Spiel. Braucht pillow, numpy, scipy
#
# Gleiche Form wie tools/landbogen.py (grafik/land/<land>/teile.webp, verlustfrei). Die Stücke sind schon in Spielgröße, nur die Große Glocke wird auf die Breite ihrer Felder gebracht.
#   PUTZEN   Reste vom Freistellen: Krümel vom Nachbarbild am Rand, weiße Löcher in Henkeln, graue Bodenbalken
#   LICHT    ungefähre Mitten der hellen Fenster und Lampen, von Hand am Bild abgelesen. Das Werkzeug misst dort nach (Schwerpunkt und Größe des hellen Flecks) und schreibt die gemessenen Werte
import sys, json, hashlib, pathlib
import numpy as np
from PIL import Image
from scipy import ndimage as nd
ROOT, STADT, WERK = pathlib.Path(__file__).resolve().parent.parent, pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
ZIEL, JS, BREIT, LUFT = ROOT / 'grafik/land/mittendrin', ROOT / 'js/08t_stadt.js', 1024, 2
HAUS = ['muschel_rosa', 'glocke', 'amphore_ton', 'helm_kupfer', 'boje', 'buddel_gruen', 'seeigel', 'schnecke_blau', 'schnecke_tuerkis', 'kajuete_tuerkis', 'rasthaus', 'helm_patina', 'glockenhalle', 'grosse_glocke', 'boot', 'muschel_senf', 'schnecke_gross', 'buddel_blau', 'amphore_tuerkis', 'kajuete_rot', 'kramladen', 'truhe']
KLEIN = ['stand_a', 'stand_b', 'stand_c', 'kette', 'fische'] + ['s_' + n for n in 'kisten haken stuehle putzzeug briefkasten schuhe kuchen fernrohr muetzen topf tafel tisch glocken stiefel spielzeug waesche kuebel seife leiter oel faesser ware stuhl post noten seil fahrrad wecker denkmal beet beet2 netz giesskanne boot'.split()]
FAM = ['faecher_lila', 'orgel_lila', 'kissen_lila', 'geweih_lila', 'becher_tuerkis', 'hirn_tuerkis', 'tisch_tuerkis', 'becher_blau', 'finger_blau', 'tisch_rosa', 'hirn_rosa', 'geweih_rosa', 'faecher_rosa', 'geweih_orange']
BAU = ['kor_' + n + '_' + g for n in FAM for g in 'kmg'] + ['kor_' + n + '_k' for n in ('kissen_gelb', 'hirn_gruen', 'anemone_rosa', 'anemone_orange')] + ['kor_' + n + '_m' for n in ('kissen_gelb', 'anemone_rosa', 'anemone_orange', 'anemone_tuerkis')] + ['tang1_m', 'tang1_g', 'tang2_m', 'tang2_g', 'tang3_m', 'tang3_g', 'seegras_blau', 'seegras_gruen', 'brunnen']
LAMPEN = ['laterne', 'bank']
LICHT = {
    'muschel_rosa': [(77, 73, 11), (32, 138, 8), (96, 131, 4), (68, 131, 4)], 'glocke': [(70, 104, 11), (87, 170, 4), (113, 166, 4)], 'amphore_ton': [(69, 64, 7), (109, 124, 6), (24, 125, 5), (54, 126, 5)],
    'helm_kupfer': [(73, 80, 25), (26, 153, 6)], 'boje': [(57, 24, 9), (57, 102, 7), (23, 158, 6), (92, 158, 6), (58, 156, 5)], 'buddel_gruen': [(51, 42, 15), (51, 118, 5), (119, 125, 8), (23, 117, 4)],
    'seeigel': [(27, 124, 9), (87, 127, 5)], 'schnecke_blau': [(111, 40, 6), (110, 93, 10), (50, 101, 6)], 'schnecke_tuerkis': [(37, 38, 6), (37, 88, 8), (93, 92, 4)],
    'kajuete_tuerkis': [(32, 65, 7), (60, 65, 7), (82, 64, 7), (22, 129, 8), (50, 129, 8), (138, 128, 9), (83, 135, 5)], 'rasthaus': [(45, 69, 8), (109, 57, 8), (109, 108, 11), (141, 115, 10), (90, 147, 5), (61, 145, 4)],
    'helm_patina': [(89, 94, 28), (30, 171, 6), (146, 169, 6), (118, 159, 4), (89, 162, 4)], 'glockenhalle': [(32, 177, 11), (222, 177, 11), (114, 196, 5), (80, 178, 6)],
    'grosse_glocke': [(148, 166, 19), (70, 175, 13), (224, 175, 13), (51, 264, 10), (244, 264, 10), (149, 336, 5), (194, 328, 4)], 'boot': [(79, 63, 11), (128, 63, 11), (38, 150, 9), (154, 150, 8), (91, 145, 4), (118, 143, 4)],
    'muschel_senf': [(87, 69, 10), (24, 133, 8), (154, 133, 7), (88, 126, 5), (60, 124, 4)], 'schnecke_gross': [(80, 29, 7), (165, 54, 6), (164, 130, 10), (85, 152, 5)], 'buddel_blau': [(47, 43, 14), (24, 115, 6), (121, 122, 9), (54, 117, 5)],
    'amphore_tuerkis': [(88, 68, 8), (33, 133, 9), (60, 131, 5), (88, 132, 5), (144, 132, 9)], 'kajuete_rot': [(32, 62, 7), (61, 64, 7), (81, 64, 7), (21, 130, 7), (51, 130, 9), (136, 129, 8), (87, 135, 5)],
    'kramladen': [(91, 60, 7), (83, 101, 11), (87, 168, 5), (42, 170, 12), (132, 168, 14)], 'truhe': [(63, 63, 10), (145, 63, 10), (156, 167, 8), (89, 165, 4), (117, 165, 4)],
    'stand_a': [], 'stand_b': [], 'stand_c': [], 'laterne': [(13, 33, 8)], 's_topf': [], 's_oel': [(28, 12, 4)],
}


def lies(p):
    a = np.array(Image.open(p).convert('RGBA')).astype(np.uint8); a[a[..., 3] < 128] = 0; a[a[..., 3] >= 128, 3] = 255; return a


def weiss(a): c = a[..., :3].astype(int); return (a[..., 3] > 0) & (c.min(-1) > 214) & (c.max(-1) - c.min(-1) < 26)


def loch(a, x0, y0, x1, y1, ab=6):
    """Weiße Flecken in diesem Ausschnitt werden durchsichtig"""
    m = np.zeros(a.shape[:2], bool); m[y0:y1, x0:x1] = weiss(a)[y0:y1, x0:x1]; L, n = nd.label(m); g = nd.sum(m, L, range(1, n + 1)); m = np.isin(L, [i + 1 for i, q in enumerate(g) if q >= ab]); a[m] = 0


def weg(a, x0, y0, x1, y1): a[y0:y1, x0:x1] = 0


def kante(a, y0, y1, x0, bauch):
    """Der rechte Rand ist im Bogen des Zeichners gerade abgeschnitten: rund weiterführen und dunkel umranden"""
    vor = x0
    for y in range(y0, y1):
        x = int(round(x0 + bauch * np.sin((y - y0) / (y1 - y0) * np.pi * 0.62))); a[y, x + 1:] = 0
        for q in range(min(vor, x), x + 1):
            if a[y, q - 1, 3] or a[y, q, 3]: a[y, q] = (24, 36, 84, 255)
        vor = x


PUTZEN = {
    'muschel_senf': lambda a: a.__setitem__((slice(100, 121), slice(38, 66)), np.where((a[100:121, 38:66, 2].astype(int) - a[100:121, 38:66, 0] > 45)[..., None] & (a[100:121, 38:66, 2:3] > 130), 0, a[100:121, 38:66])),
    'muschel_rosa': lambda a: (weg(a, 0, 140, 14, 167), weg(a, 0, 158, 28, 167)), 'glocke': lambda a: weg(a, 137, 188, 148, 204), 'amphore_ton': lambda a: weg(a, 135, 90, 148, 159), 'seeigel': lambda a: weg(a, 134, 132, 148, 162),
    'schnecke_blau': lambda a: (loch(a, 112, 100, 134, 126), kante(a, 61, 126, 126, 7)), 'schnecke_tuerkis': lambda a: (weg(a, 0, 84, 16, 124), loch(a, 12, 84, 32, 118)), 'kajuete_tuerkis': lambda a: loch(a, 90, 56, 106, 80),
    'rasthaus': lambda a: loch(a, 172, 60, 194, 82), 'kajuete_rot': lambda a: (loch(a, 90, 70, 104, 82), loch(a, 130, 68, 164, 82, 3)), 'kramladen': lambda a: (weg(a, 169, 186, 180, 200), loch(a, 2, 156, 16, 186)),
    'grosse_glocke': lambda a: [weg(a, 0, 70, max(0, int(78 - (y - 74) * 1.05)), y + 1) if False else a.__setitem__((y, slice(0, max(0, int(80 - (y - 72) * 1.0)))), 0) for y in range(66, 94)],
    's_wecker': lambda a: loch(a, 6, 0, 28, 12), 's_faesser': lambda a: loch(a, 46, 0, 78, 30), 's_giesskanne': lambda a: (loch(a, 20, 0, 34, 24), a.__setitem__((slice(17, 25), slice(27, 39)), 0)), 's_kuchen': lambda a: loch(a, 6, 22, 32, 39, 4),
    's_stuehle': lambda a: a.__setitem__((slice(38, 42), slice(0, 70)), np.where((np.ptp(a[38:42, :, :3].astype(int), -1) < 26)[..., None], 0, a[38:42])), 's_boot': lambda a: None, 's_netz': lambda a: a.__setitem__((slice(44, 55), slice(43, 64)), np.where((a[44:55, 43:64, 1].astype(int) > a[44:55, 43:64, 0].astype(int) + 14)[..., None], 0, a[44:55, 43:64])),
}


def kleiner(a, f):
    """Verkleinern ohne halbe Punkte am Rand"""
    h, w = a.shape[:2]; W, H = round(w * f), round(h * f); q = np.dstack([a[..., :3].astype(np.float32) * (a[..., 3:] > 0), a[..., 3].astype(np.float32)]); r = np.dstack([np.array(Image.fromarray(q[..., i]).resize((W, H), Image.LANCZOS)) for i in range(4)])
    al = r[..., 3] > 127; o = np.zeros((H, W, 4), np.uint8); o[..., :3] = (r[..., :3] / np.maximum(r[..., 3:], 1) * 255).clip(0, 255); o[..., 3] = al * 255; o[~al] = 0; return o


def messen(a, L):
    """Schwerpunkt und Größe des hellen Flecks um jede angegebene Stelle"""
    c = a[..., :3].astype(int); hell = (a[..., 3] > 0) & (c.sum(-1) > 470) & (c[..., 0] > c[..., 2] + 20) & (c[..., 0] > 190); gruen = (a[..., 3] > 0) & (c[..., 1] > 150) & (c[..., 1] > c[..., 0] + 8); y, x = np.mgrid[:a.shape[0], :a.shape[1]]; aus = []
    for px, py, r in L:
        nah = np.hypot(x - px, y - py) < r + 2.5; m = hell & nah
        if m.sum() < r * r * .5: m = gruen & nah
        if m.sum() < r * r * .5: aus.append([px, py, r]); continue
        aus.append([round(float(x[m].mean())), round(float(y[m].mean())), max(3, round(float((m.sum() / np.pi) ** .5) + .6))])
    return aus


def main():
    teile, licht = {}, {}
    for ordner, namen in ((STADT, HAUS + KLEIN), (WERK / 'baukasten/unterblau', BAU), (WERK / 'unterblau', LAMPEN)):
        for n in namen:
            a = lies(ordner / (n + '.png'))
            if n in PUTZEN: PUTZEN[n](a)
            if n in HAUS + KLEIN:                                              # lose Krümel, die nach dem Putzen übrig sind
                L, k = nd.label(a[..., 3] > 0, np.ones((3, 3))); g = nd.sum(a[..., 3] > 0, L, range(1, k + 1)); a[np.isin(L, [i + 1 for i, q in enumerate(g) if q < (14 if n in HAUS else 3)])] = 0
            L = LICHT.get(n)
            if n == 'grosse_glocke': f = 288 / a.shape[1]; a = kleiner(a, f); L = [(p * f, q * f, r * f) for p, q, r in L]; L = [(round(p), round(q), round(r)) for p, q, r in L]
            if L: licht[n] = messen(a, L)
            teile[n] = a
    ZIEL.mkdir(parents=True, exist_ok=True); wo, x, y, zeile = {}, 0, 0, 0
    for n, a in sorted(teile.items(), key=lambda t: (-t[1].shape[0], t[0])):
        h, w = a.shape[:2]
        if x + w > BREIT: x, y, zeile = 0, y + zeile + LUFT, 0
        wo[n] = [x, y, w, h]; x += w + LUFT; zeile = max(zeile, h)
    B = np.zeros((y + zeile, BREIT, 4), np.uint8)
    for n, (x, y, w, h) in wo.items(): B[y:y + h, x:x + w] = teile[n]
    Image.fromarray(B).save(ZIEL / 'teile.webp', lossless=True, quality=100, method=6); stand = hashlib.sha1((ZIEL / 'teile.webp').read_bytes()).hexdigest()[:8]
    js = lambda o: json.dumps(o, separators=(',', ':')).replace('"', "'"); T = '  // BOGEN ANFANG (schreibt tools/stadtbogen.py)\n  stand: %s,\n  teile: %s,\n  licht: %s,\n' % (js(stand), js(wo), js(licht))
    if JS.exists(): s = JS.read_text(); a, b = s.index('  // BOGEN ANFANG'), s.index('  // BOGEN ENDE'); JS.write_text(s[:a] + T + s[b:])
    print(len(wo), 'Teile', B.shape, (ZIEL / 'teile.webp').stat().st_size // 1024, 'KB', stand); return T


if __name__ == '__main__':
    if len(sys.argv) > 3: pathlib.Path(sys.argv[3]).write_text(main())
    else: main()
