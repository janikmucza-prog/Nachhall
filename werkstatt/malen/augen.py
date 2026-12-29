# augen.py : setzt NUR die Augen aus einer nachgebesserten Fassung in das Ausgangsbild. Maul, Zaehne, Beine und Umriss bleiben Punkt fuer Punkt stehen.
#   python augen.py auswahl.json ZIELZAHL     auswahl.json: {"20": "bilder/020_v_73.png", ...}  ->  bilder/020_v_ZIELZAHL.png
import sys, json, glob
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from PIL import Image
import einbau as E


def lage(e, n):
    """Umrechnung von Spielpunkten (128) in Punkte des Gemaeldes, dazu die freigestellte Figur"""
    m = E.freistellen(n, e, min(e['hoehe'], 116 - e.get('schwebt', 0)), 128, e.get('augen', []), [])
    ys, xs = np.where(m); s = E.massstab(ys.max() + 1 - ys.min(), xs.max() + 1 - xs.min(), min(e['hoehe'], 116 - e.get('schwebt', 0)), 128)
    return m, s, (lambda x, y: ((x - 64) / s + (xs.min() + xs.max() + 1) / 2, (y - E.boden(e, 128)) / s + ys.max() + 1))


def setze(a):
    e, p, ziel = a
    alt = E.laden(e['vorn'], e.get('weg'), e.get('dick')); neu = np.array(Image.open(E.os.path.join(E.HIER, p)).convert('RGB').resize(alt.shape[1::-1])).astype(float)
    m, s, zu = lage(e, alt); Y, X = np.mgrid[:alt.shape[0], :alt.shape[1]]
    d = np.abs(alt - neu).max(-1); d = (d + sum(E.schub(d, *r) for r in E.NACHBARN)) / 5 > 38
    M = np.zeros(m.shape, bool); A = []
    ell = lambda cx, cy, rx, ry: ((X - cx) / rx) ** 2 + ((Y - cy) / ry) ** 2 < 1
    for q in e['augen']:
        cx, cy = zu(q[0], q[1]); rx, ry = max(q[2] / s, 7), max(q[3] / s, 7)
        kern, hof = ell(cx, cy, rx * 1.45 + 2, ry * 1.5 + 2), ell(cx, cy, rx * 2 + 7, ry * 2.1 + 7)
        L, g = E.flecken(d & hof, True); an = set(np.unique(L[kern])) - {0}
        F = kern.copy()
        for i in an: F |= L == i
        F = E.enger(E.weiter(F, 5), 3) & hof
        M |= F; ys, xs = np.where(F & d) if (F & d).any() else np.where(F)
        A.append(F)
    M &= m
    rand = E.weiter(M, 4) & ~E.weiter(M, 1) & m & (alt.min(-1) > 30)
    t = np.median(alt[rand] - neu[rand], 0) if rand.sum() > 20 else np.zeros(3)
    if np.abs(t).max() > 60: t[:] = 0
    w = M.astype(float); w = (w * 4 + sum(E.schub(w, *r) for r in E.NACHBARN)) / 8 * M; w = np.where(E.enger(M, 1), 1, w)[..., None]
    aus = alt * (1 - w) + np.clip(neu + t, 0, 255) * w
    naht = float(np.abs(alt - neu - t).max(-1)[E.weiter(M, 1) & ~E.enger(M, 1)].mean())
    Image.fromarray(aus.round().astype(np.uint8)).save(E.os.path.join(E.HIER, ziel))
    return e['name'], round(naht), int(M.sum())


if __name__ == '__main__':
    W = json.load(open(sys.argv[1])); z = sys.argv[2]
    N = {k['name']: k['nr'] for p in glob.glob(E.HIER + '/entwurf/entwurf_*.json') for k in json.load(open(p))}
    J = [(e, W[str(N[e['name']])], f"bilder/{N[e['name']]:03d}_v_{z}.png") for e in json.load(open(E.HIER + '/einbau.json')) if str(N[e['name']]) in W]
    ohne = [N[j[0]['name']] for j in J if not j[0]['augen']]; print('ohne Augenpunkt, bleibt:', *ohne)
    with ProcessPoolExecutor(4) as x: R = list(x.map(setze, [j for j in J if j[0]['augen']]))
    print(len(R), 'gesetzt; auffaellige Naht:', [r[:2] for r in sorted(R, key=lambda r: -r[1])[:20]])
