# einbau.py : macht aus den gemalten PNG (Liste in einbau.json) die Spieldatei js/02e_gemalt.js
#   python einbau.py                  alles neu schreiben
#   python einbau.py --raster ORDNER  dazu je Kreatur ein vergroessertes Bild mit Gitter, zum Ablesen der Augen
#   python einbau.py --probe          Selbstpruefung an gezeichneten Bildern (Schlaufe am Schwanz, weisser Bauch, weisse Augen)
# Felder je Kreatur: name, vorn, hinten (oder null), hoehe (Pixel von 128), farben (15), glanz,
#   augen [[cx,cy,rx,ry,neigung]] in 128er Punkten, augen_hinten in 192er Punkten (neigung darf fehlen: Pixel, um die das rechte Lidende hoeher liegt)
#   glanz [{"von":[240,330],"nach":170}] : Farbton von/bis in Grad wird zu "nach" (oder "dreh": +60). Dazu "s" und "l" als Faktor
#         {"grau":true,"nach":210,"s":0.3} faerbt graue und weisse Toene ein, sonst bleiben sie stehen
# Nur wenn noetig: dicht (1 bei 384, 1 bei 512) so viele Punkte je Seite darf eine Luecke in der Aussenlinie haben, toleranz (28) wie weit der Hintergrund von Weiss abweichen darf, krumen (0.006) kleinster Anteil loser Teile,
#   schwebt (0) Pixel ueber dem Boden, loch / kein_loch [[x,y]] in 128er Punkten: Hintergrund erzwingen oder verbieten
#   (fuer die Rueckseite loch_hinten / kein_loch_hinten in 192er Punkten)
#   weg : Bodenschatten, Spritzer, Funken im Gemaelde loeschen, in Punkten des Gemaeldes (512): [x,y,abstand] fuellt von diesem Punkt aus alles Aehnliche, [[x,y],[x,y],[x,y]...] loescht das Vieleck
#   dick : [[x0,y0,x1,y1,punkte]] in Punkten des Gemaeldes: duenne dunkle Striche (geschlossene Augen, Fuehler) kraeftiger ziehen, damit sie klein sichtbar bleiben (weg_hinten / dick_hinten ebenso)
#   duenn (0.5) und duenn_klein (0.42): ab welcher Deckung ein Punkt zaehlt, kleiner = duenne Fuehler reissen nicht ab
#   schnitt [[[x,y],[x,y],[x,y]]]: Vielecke in 128er Punkten, die ganz weggeschnitten werden (Punkte im Bild VOR dem Schnitt ablesen, Augen und Loecher danach)
import os
os.environ.setdefault('OPENBLAS_NUM_THREADS', '1')
import sys, json, time, zlib, colorsys
import numpy as np
from PIL import Image, ImageDraw
HIER = os.path.dirname(os.path.abspath(__file__))
ZIEL = os.path.join(HIER, '..', '..', 'js', '02e_gemalt.js')
BODEN, BREIT = 118 / 128, 122 / 128
NACHBARN = ((0, 1), (0, -1), (1, 0), (-1, 0))
RUNDUM = NACHBARN + ((1, 1), (1, -1), (-1, 1), (-1, -1))


# ---------- Flaechen ----------
def schub(m, dy, dx, leer=0):
    o = np.full_like(m, leer)
    h, w = m.shape
    o[max(dy, 0):h + min(dy, 0), max(dx, 0):w + min(dx, 0)] = m[max(-dy, 0):h + min(-dy, 0), max(-dx, 0):w + min(-dx, 0)]
    return o


def weiter(m, n=1, r=NACHBARN):
    for _ in range(n):
        m = np.logical_or.reduce([m] + [schub(m, *d) for d in r])
    return m


def enger(m, n=1, r=NACHBARN): return ~weiter(~m, n, r)


def flecken(m, acht=False):
    """zusammenhaengende Flaechen: Nummernbild (0 = nichts) und Groessen"""
    eltern, laeufe, vorher = [0], [], []

    def kopf(a):
        while eltern[a] != a: eltern[a] = eltern[eltern[a]]; a = eltern[a]
        return a
    q = 1 if acht else 0
    for y in range(m.shape[0]):
        k = np.flatnonzero(np.diff(np.concatenate(([0], m[y].astype(np.int8), [0]))))
        jetzt = []
        i = 0
        for a, b in zip(k[::2].tolist(), k[1::2].tolist()):
            nr = 0
            while i < len(vorher) and vorher[i][1] + q <= a: i += 1
            j = i
            while j < len(vorher) and vorher[j][0] < b + q:
                n = kopf(vorher[j][2])
                if nr and n != nr: eltern[max(n, nr)] = min(n, nr); nr = min(n, nr)
                else: nr = n
                j += 1
            if not nr: nr = len(eltern); eltern.append(nr)
            jetzt.append((a, b, nr)); laeufe.append((y, a, b, nr))
        vorher = jetzt
    L = np.zeros(m.shape, np.int32)
    for y, a, b, n in laeufe: L[y, a:b] = kopf(n)
    return L, np.bincount(L.ravel(), minlength=len(eltern))


# ---------- Freistellen ----------
def freistellen(n, e, hoehe, seite, augen, meld):
    """n: Bild als float h,w,3. Gibt Maske der Kreatur zurueck (True = Kreatur)"""
    rand = np.concatenate([n[0], n[-1], n[:, 0], n[:, -1]])
    hell = rand[rand.min(1) > 200]
    if len(hell) < len(rand) * .4: raise SystemExit(f"{e['name']}: Hintergrund ist nicht fast weiss")
    grund = np.median(hell, 0)
    R = 8
    fern = np.pad(np.abs(n - grund).max(-1), R)                 # Rand dazu, damit der Hintergrund rundum zusammenhaengt
    dunkel = np.pad(n.mean(-1), R, constant_values=255)
    k = max(1, round(min(n.shape[:2]) / 384))
    frei = fern < e.get('toleranz', 28)
    # Vom Rand her fuellen, aber nicht durch duenne Luecken in der Aussenlinie
    dicht = e.get('dicht', k)
    L, _ = flecken(enger(frei, dicht))
    weg = weiter(L == L[0, 0], dicht + 1) & frei
    # Warnung: haengt eine grosse Flaeche nur ueber einen schmalen Hals am Hintergrund, kann das Weiss der Kreatur ausgelaufen sein
    L, g = flecken(enger(frei, 3 * k)); eng = [int(i) for i in np.flatnonzero(g > .03 * (~weg).sum()) if i and i != L[0, 0] and (weg & (L == i)).any()]
    if eng: meld.append(f'HINSEHEN: {len(eng)} grosse Flaeche(n) nur durch einen schmalen Spalt mit dem Hintergrund verbunden. Gehoert sie zur Kreatur: "dicht": {3 * k} setzen')
    # Schmale Spalten (zwischen Zacken) nachholen, grosse helle Flaechen hinter einer Luecke gehoeren zur Kreatur
    L, g = flecken(frei & ~weg)
    an = set(np.unique(L[weiter(weg)])) - {0}
    grenze = (~weg).sum() * .004
    for i in an:
        if g[i] < grenze: weg |= L == i
        else: meld.append(f'helle Flaeche an einer Luecke der Aussenlinie behalten ({g[i]} Punkte)')
    # Lage im Spielbild, damit Augen und Punkte umgerechnet werden koennen
    m = ~weg
    m = lose_teile(m, e, [])
    ys, xs = np.where(m)
    y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    s = massstab(y1 - y0, x1 - x0, hoehe, seite)
    zu = lambda x, y: ((x - seite / 2) / s + (x0 + x1) / 2, (y - boden(e, seite)) / s + y1)
    if e.get('schnitt' + ('_hinten' if seite == 192 else '')):    # Vielecke wegschneiden, danach Lage neu bestimmen
        b = Image.new('1', (weg.shape[1], weg.shape[0])); d = ImageDraw.Draw(b)
        for p in e['schnitt' + ('_hinten' if seite == 192 else '')]: d.polygon([zu(*q) for q in p], fill=1)
        weg |= np.array(b); m = lose_teile(~weg, e, []); ys, xs = np.where(m)
        y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1; s = massstab(y1 - y0, x1 - x0, hoehe, seite)
    Y, X = np.mgrid[:m.shape[0], :m.shape[1]]
    auge = np.zeros(m.shape, bool)
    for a in augen:
        cx, cy = zu(a[0], a[1]); auge |= ((X - cx) / (a[2] / s * 1.3)) ** 2 + ((Y - cy) / (a[3] / s * 1.3)) ** 2 < 1
    h = '_hinten' if seite == 192 else ''
    punkte = lambda f: {L[min(max(int(q[1]), 0), L.shape[0] - 1), min(max(int(q[0]), 0), L.shape[1] - 1)] for q in (zu(*p) for p in e.get(f + h, []))} - {0}
    # Eingeschlossene Loecher: so gross, so glatt und so weiss wie der Hintergrund, rundum dunkle Linie, nicht im Auge
    nah = dunkel.copy()                               # dunkelster Punkt hoechstens drei Schritte weiter
    for _ in range(3 * k): nah = np.minimum.reduce([nah] + [schub(nah, *d, 255) for d in RUNDUM])
    aussen = np.median(nah[weiter(weg) & ~weg]) + 25    # so dunkel ist die Aussenlinie: ein echtes Loch hat denselben Saum
    L, g = flecken(frei & ~weg)
    ja, nein = punkte('loch'), punkte('kein_loch')
    voll = np.pad(n, ((R, R), (R, R), (0, 0)), constant_values=255)
    for i in np.flatnonzero(g):
        if i == 0: continue
        gr = g[i] * s * s * (128 / seite) ** 2
        F = L == i
        kern = enger(F, k)
        if kern.sum() < 6: kern = F
        w = voll[kern]
        if gr < 6 and i not in ja:                    # Rest einer schmalen Spalte dicht am Hintergrund, aber kein Zahn
            if voll[F].max(0).min() > grund.min() - 6 and (weiter(F, 4 * k) & weg).any() and not (auge & F).any() and i not in nein: weg |= F
            continue
        ab = float(np.abs(np.median(w, 0) - grund).max()); streu = float(w.std(0).max())
        lin = float((nah[weiter(F) & ~F] < aussen).mean())
        loch = ab <= 3.5 and streu <= 3.5 and lin > .8 and not (auge & F).any()
        teil = F.sum() / (~weg).sum()                 # je groesser, desto strenger: weisse Wesen sollen nicht ausgehoehlt werden
        if loch and (teil > .45 or teil > .15 and max(ab, streu) > 1.6): loch = False; meld.append('grosse weisse Flaeche, sicherheitshalber behalten (loch erzwingt)')
        if i in ja: loch = True
        if i in nein: loch = False
        yy, xx = np.where(F)
        px, py = (xx.mean() - (x0 + x1) / 2) * s + seite / 2, (yy.mean() - y1) * s + boden(e, seite)
        if gr >= 6 or loch:
            meld.append(f"weisse Insel bei {px:.0f},{py:.0f} ({gr:.0f} px, Abstand {ab:.1f}, Streuung {streu:.1f}, Linie {lin:.2f}): {'Loch' if loch else 'bleibt'}")
        if loch: weg |= F
    # Hellen Saum zwischen Hintergrund und dunkler Aussenlinie abschaelen
    tief = dunkel.copy()
    for _ in range(2 * k): tief = np.minimum.reduce([tief] + [schub(tief, *d, 255) for d in NACHBARN])
    for _ in range(2 * k): weg |= weiter(weg) & (fern < 150) & (tief < 90) & (dunkel > 95)
    m = lose_teile(~weg, e, meld)
    if m[R, R:-R].any() or m[-R - 1, R:-R].any() or m[R:-R, R].any() or m[R:-R, -R - 1].any(): meld.append('Kreatur stoesst im Gemaelde an den Bildrand')
    return m[R:-R, R:-R]


def lose_teile(m, e, meld):
    L, g = flecken(m, True)
    g[0] = 0
    klein = np.flatnonzero((g > 0) & (g < g.max() * e.get('krumen', .006)))
    if len(klein): meld.append(f'{len(klein)} Kruemel entfernt')
    return m & ~np.isin(L, klein)


def boden(e, seite): return round((118 - e.get('schwebt', 0)) * seite / 128)
def massstab(h, w, hoehe, seite): return min(hoehe / h, BREIT * seite / w)


def augenmaske(m, augen, hoehe, seite, e):
    """Augen aus dem Spielbild zurueck ins Gemaelde gerechnet"""
    ys, xs = np.where(m); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    s = massstab(y1 - y0, x1 - x0, hoehe, seite); Y, X = np.mgrid[:m.shape[0], :m.shape[1]]; o = np.zeros(m.shape, bool)
    for a in augen: o |= ((X - (a[0] - seite / 2) / s - (x0 + x1) / 2) / (a[2] / s)) ** 2 + ((Y - (a[1] - boden(e, seite)) / s - y1) / (a[3] / s)) ** 2 < 1
    return o & m


# ---------- Farben ----------
def oklab(c):
    c = np.asarray(c, float) / 255
    c = np.where(c > .04045, ((c + .055) / 1.055) ** 2.4, c / 12.92)
    l = np.cbrt(c @ np.array([[.4122214708, .2119034982, .0883024619], [.5363325363, .6806995451, .2817188376], [.0514459929, .1073969566, .6299787005]]))
    return l @ np.array([[.2104542553, 1.9779984951, .0259040371], [.793617785, -2.428592205, .7827717662], [-.0040720468, .4505937099, -.808675766]])


def ruhig(n, m, augen):
    """Gewicht je Punkt: Uebergaenge an Kanten zaehlen wenig, Augen viel"""
    k = np.zeros(m.shape)
    for d in NACHBARN: k = np.maximum(k, np.max([np.abs(n[..., i] - schub(n[..., i], *d)) for i in range(3)], 0))
    return np.where(k > 30, .1, 1.) * np.where(augen, 4, 1)


def palette(proben, gewicht, anzahl):
    """Farben buendeln: haeufige zaehlen gedaempft, damit Augen und kleine Zeichnung ihre Farbe behalten. Farbe 0 ist die Linie"""
    alle, G = np.concatenate(proben), np.concatenate(gewicht)
    _, wo, z = np.unique((alle // 6).astype(int) @ [4096, 64, 1], return_inverse=True, return_counts=True)
    C = np.stack([np.bincount(wo, alle[:, i]) / z for i in range(3)], 1); z = np.bincount(wo, G)
    gut = z >= max(2, G.sum() * 3e-5)
    C, z = C[gut], z[gut]
    BUNT = np.array([1, 1.7, 1.7])                    # Farbton zaehlt mehr als Helligkeit
    O = oklab(C) * BUNT; W = z ** .55
    mitte = [O[(O[:, 0] - W / W.max() * .02).argmin()]]
    d = ((O - mitte[0]) ** 2).sum(1)
    while len(mitte) < min(anzahl, len(C)):
        mitte.append(O[(d * W ** .8).argmax()]); d = np.minimum(d, ((O - mitte[-1]) ** 2).sum(1))
    M = np.array(mitte)
    for _ in range(25):
        a = ((O[:, None] - M[None]) ** 2).sum(-1).argmin(1)
        for k in range(len(M)):
            if (a == k).any(): M[k] = np.average(O[a == k], axis=0, weights=W[a == k])
    F = np.array([np.average(C[a == k], axis=0, weights=z[a == k]) for k in range(len(M)) if (a == k).any()])
    n = np.array([z[a == k].sum() for k in range(len(M)) if (a == k).any()])
    f = np.argsort(oklab(F)[:, 0]); F, n = np.round(F[f]).clip(0, 255), n[f]
    # Weitere fast schwarze Toene fallen mit der Linie zusammen
    O = oklab(F); weg = (O[:, 0] < .2) & (np.hypot(O[:, 1], O[:, 2]) < .035); weg[0] = False
    n[0] += n[weg].sum(); return F[~weg], n[~weg]


def linienfarbe(F, n):
    """Dunkelster Ton der Kreatur: nie reines Schwarz, sondern im Farbton des haeufigsten dunklen Fells"""
    O = oklab(F); bunt = np.hypot(O[:, 1], O[:, 2])
    q = 0
    if bunt[0] < .03:
        w = n * (O[:, 0] < .6) * (bunt >= .03); q = int(w.argmax()) if w.any() else 0
    h, l, s = colorsys.rgb_to_hls(*(F[q] / 255))
    F = F.copy(); F[0] = faerben(F[0], h, min(s, .45), .19); return F


def zuordnen(n, F):
    P = oklab(F); o = oklab(n)
    return np.stack([((o - p) ** 2).sum(-1) for p in P]).argmin(0)


def ton(c): return colorsys.rgb_to_hsv(*(np.asarray(c) / 255))


def faerben(c, h, s, L):
    """Farbe mit Farbton h und Saettigung s bei gleicher empfundener Helligkeit L"""
    u, o = 0., 1.
    for _ in range(22):
        l = (u + o) / 2; r = np.array(colorsys.hls_to_rgb(h % 1, l, s)) * 255
        if oklab(r)[0] < L: u = l
        else: o = l
    return np.round(r).clip(0, 255)


def glanzfarben(F, regeln):
    G = F.copy()
    for i in range(1, len(F)):
        h, s, v = ton(F[i]); O = oklab(F[i]); grau = np.hypot(O[1], O[2]) < .028
        _, l, sl = colorsys.rgb_to_hls(*(F[i] / 255))
        for r in regeln:
            if bool(r.get('grau')) != bool(grau): continue
            if not grau:
                a, b = r['von']; g = h * 360
                if not (a <= g <= b if a <= b else g >= a or g <= b): continue
            nh = r['nach'] / 360 if 'nach' in r else h + r.get('dreh', 0) / 360
            G[i] = faerben(F[i], nh, r.get('s', .3) if grau else min(1, sl * r.get('s', 1)), min(.99, O[0] * r.get('l', 1)))
            break
    return G


# ---------- Verkleinern ----------
def gewichte(ziel, quelle, a, s):
    """Anteil jedes Quellpunkts an jedem Zielpunkt, a: Quellort des ersten Zielrands"""
    r = a + np.arange(ziel + 1) / s
    q = np.arange(quelle)
    return np.clip(np.minimum(r[1:, None], q + 1) - np.maximum(r[:-1, None], q), 0, 1) * s


def verkleinern(m, idx, anzahl, hoehe, seite, e, mini=False):
    ys, xs = np.where(m)
    y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    s = massstab(y1 - y0, x1 - x0, hoehe, seite)
    b = boden(e, seite)
    Wy = gewichte(seite, m.shape[0], y1 - b / s, s); Wx = gewichte(seite, m.shape[1], (x0 + x1) / 2 - seite / 2 / s, s).T
    S = np.stack([Wy @ ((idx == k) & m).astype(float) @ Wx for k in range(anzahl)])
    deck = S.sum(0) >= (e.get('duenn_klein', .42) if mini else e.get('duenn', .5))
    n = np.bincount(idx[m], minlength=anzahl) / m.sum()
    bonus = 1 + .25 * (n < .03)                       # seltene Farben setzen sich eher durch
    bonus[0] = .8 if mini else 1.4                    # klein: weniger Linien, sonst laeuft alles zu
    B = (S * bonus[:, None, None]).argmax(0)
    return putzen(deck, B, mini), s


def putzen(deck, B, mini):
    """Stufen glaetten, Einzelpunkte weg, eine einzige dunkle Aussenlinie. Ergebnis: 0 = leer, 1 = Linie, 2.. = Farben"""
    zahl = lambda m, r: sum(schub(m.astype(int), *d) for d in r)
    deck = deck | (zahl(deck, NACHBARN) >= 4)
    deck = deck & (zahl(deck, RUNDUM) >= 2)
    L, g = flecken(deck, True); g[0] = 0
    deck &= ~np.isin(L, np.flatnonzero(g < 5))
    drin = enger(deck); saum = deck & ~drin
    A = np.where(deck, B, -1); A[saum] = 0
    # Zweite dunkle Reihe direkt hinter der Aussenlinie aufhellen, wenn dahinter keine Linie und kein dunkler Fleck weitergeht
    zwei = drin & ~enger(drin); drei = drin & ~zwei; d = A == 0
    block = weiter(enger(d, 1, RUNDUM), 1, RUNDUM)
    stark = zwei & d & ~block & ~weiter(d & drei, 1, RUNDUM)
    alt = A.copy()
    for y, x in zip(*np.where(stark)):
        n = [alt[y + a, x + b] for a, b in RUNDUM if alt[y + a, x + b] > 0]
        if n: A[y, x] = max(set(n), key=lambda q: (n.count(q), -q))
    return A + 1


def einzelpunkte(A, F, augen, grenze=.13):
    """Einzelne Punkte, die sich kaum abheben, und verlorene Linienpunkte der Umgebung angleichen"""
    O = oklab(F); aus = A.copy(); drin = enger(A > 0); Y, X = np.mgrid[:A.shape[0], :A.shape[1]]; ruhe = np.zeros(A.shape, bool)
    for a in augen: ruhe |= ((X + .5 - a[0]) / (a[2] + 1)) ** 2 + ((Y + .5 - a[1]) / (a[3] + 1)) ** 2 <= 1
    for y, x in zip(*np.where(drin & ~ruhe)):
        n = [A[y + a, x + b] for a, b in RUNDUM if 0 <= y + a < A.shape[0] and 0 <= x + b < A.shape[1]]
        if A[y, x] in n: continue
        w = [q for q in n if q > 1]
        if not w: continue
        q = max(set(w), key=lambda t: (w.count(t), -t))
        if np.sqrt(((O[q - 1] - O[A[y, x] - 1]) ** 2).sum()) < grenze or A[y, x] == 1 and w.count(q) >= 6: aus[y, x] = q
    return aus


# ---------- Augen zu ----------
def lider(A, F, augen):
    """Flicken fuer geschlossene Augen: [x, y, Breite, Punkte], 0 = nichts aendern"""
    hell = oklab(F)[:, 0]; H, W = A.shape; Y, X = np.mgrid[:H, :W]; aus = []
    drin = enger(A > 0)
    for a in augen:
        cx, cy, rx, ry = a[:4]; neig = a[4] if len(a) > 4 else 0
        d = ((X + .5 - cx) / rx) ** 2 + ((Y + .5 - cy) / ry) ** 2
        F1 = (d <= 1) & drin
        ring = (d > 1) & (((X + .5 - cx) / (rx + 2.5)) ** 2 + ((Y + .5 - cy) / (ry + 2.5)) ** 2 <= 1) & (A > 1)
        n = np.bincount(A[ring], minlength=len(F) + 1)
        if not n.any() or not F1.any(): continue
        # nur Farben, die am Augenrand wirklich Fell sind, nicht der eine Glanzpunkt
        ring &= n[A] >= max(2, ring.sum() * .12)
        ry_, rx_ = np.where(ring); rf = A[ring]; o = np.zeros_like(A)
        for y, x in zip(*np.where(F1)):
            g = n[rf] / ((ry_ - y) ** 2 + (rx_ - x) ** 2)      # haeufiges Fell geht vor, eine helle Braue soll nicht ins Lid laufen
            o[y, x] = np.bincount(rf, g).argmax()
        breit = max(1.5, rx * .82); dick = 2 if ry >= 5.5 else 1
        for x in range(int(np.ceil(cx - breit - .5)), int(np.floor(cx + breit - .5)) + 1):
            t = (x + .5 - cx) / breit
            y = int(np.floor(cy + ry * .12 + (1 - t * t) * max(1, ry * .42) - neig * t / 2))
            for k in range(dick if abs(t) < .75 else 1):
                if 0 <= y + k < H and 0 <= x < W and drin[y + k, x]: o[y + k, x] = 1
        ys, xs = np.where(o); y0, x0 = ys.min(), xs.min()
        aus.append([int(x0), int(y0), int(xs.max() + 1 - x0), o[y0:ys.max() + 1, x0:xs.max() + 1]])
    return aus


# ---------- Packen ----------
ZIFFERN = '0123456789abcdefghijklmnopqrstuvwxyz'
def z36(n): return (z36(n // 36) if n >= 36 else '') + ZIFFERN[n % 36]


def packen(A):
    """Laeufe: Buchstabe A..W Farbe, X Y Z = wie oben links, oben, oben rechts, dahinter die Laenge zur Basis 36 (1 entfaellt)"""
    w = A.shape[1]; v = A.ravel().tolist(); n = len(v); hol = lambda i: v[i] if i >= 0 else 0
    art = [[hol(i - w + d) == v[i] for i in range(n)] for d in (-1, 0, 1)]
    lang = [[0] * (n + 1) for _ in range(4)]
    for i in range(n - 1, -1, -1):
        for k in range(3): lang[k + 1][i] = lang[k + 1][i + 1] + 1 if art[k][i] else 0
        lang[0][i] = lang[0][i + 1] + 1 if i + 1 < n and v[i + 1] == v[i] else 1
    # guenstigste Zerlegung von hinten
    kost = [0] * (n + 1); wahl = [None] * n
    for i in range(n - 1, -1, -1):
        best = None
        for k in range(4):
            l = lang[k][i]
            for t in {l, min(l, 35), 1} if l else ():
                c = kost[i + t] + 1 + (0 if t == 1 else 1 if t < 36 else 2 if t < 1296 else 3)
                if best is None or c < best[0]: best = (c, k, t)
        kost[i] = best[0]; wahl[i] = best[1:]
    i = 0; aus = []
    while i < n:
        k, t = wahl[i]; aus.append((chr(65 + v[i]) if k == 0 else 'WXYZ'[k]) + (z36(t) if t > 1 else '')); i += t
    return ''.join(aus)


def entpacken(t, w, h):
    import re
    v = []
    for z, n in re.findall('([A-Z])([0-9a-z]*)', t):
        c = ord(z) - 65
        for _ in range(int(n, 36) if n else 1): q = len(v) - w + c - 24; v.append(c if c < 23 else v[q] if q >= 0 else 0)
    return np.array(v).reshape(h, w)


# ---------- Eine Kreatur ----------
def minihoehe(h): return min(43, 48 * (h / 128) ** .6)
def laden(p, weg=(), dick=()):
    n = np.array(Image.open(os.path.join(HIER, p)).convert('RGB')).astype(float); h, w = n.shape[:2]
    rand = np.concatenate([n[0], n[-1], n[:, 0], n[:, -1]]); hell = rand[rand.min(1) > 200]; grund = np.median(hell, 0) if len(hell) else np.full(3, 255.)
    fort = np.zeros((h, w), bool)
    for q in weg or []:
        if isinstance(q[0], (list, tuple)):
            b = Image.new('1', (w, h)); ImageDraw.Draw(b).polygon([tuple(a) for a in q], fill=1); fort |= np.array(b)
        else:
            x, y, t = q; L, _ = flecken(np.abs(n - n[y, x]).max(-1) < t); f = L == L[y, x]
            fort |= f | weiter(f, 2) & (n.mean(-1) > n[f].mean() - 12)      # samt hellem Saum, die dunkle Linie bleibt
    n[fort] = grund
    for x0, y0, x1, y1, t in dick or []:
        for _ in range(t):
            a = n[y0:y1, x0:x1]; g = np.stack([a] + [np.stack([schub(a[..., i], *d, 255) for i in range(3)], -1) for d in NACHBARN])
            k = g.sum(-1).argmin(0); n[y0:y1, x0:x1] = np.take_along_axis(g, k[None, ..., None], 0)[0]
    return n


def kreatur(e, vorn, hinten):
    """vorn, hinten: Bilder als Zahlenfeld (hinten darf None sein). Gibt Farben, Glanz und Bilder zurueck"""
    meld = []; farben = min(22, e.get('farben', 15)); augen = e.get('augen', [])
    hoehe = min(e['hoehe'], 116 - e.get('schwebt', 0))
    mv = freistellen(vorn, e, hoehe, 128, augen, meld)
    ys, xs = np.where(mv); hoehe = (ys.max() + 1 - ys.min()) * massstab(ys.max() + 1 - ys.min(), xs.max() + 1 - xs.min(), hoehe, 128)
    if hinten is None:       # Notbehelf: Vorderseite gespiegelt
        hinten, mh = vorn[:, ::-1], mv[:, ::-1]
        ah = [[192 - a[0] * 1.5, a[1] * 1.5, a[2] * 1.5, a[3] * 1.5, -(a[4] if len(a) > 4 else 0) * 1.5] for a in augen]
        meld.append('KEINE RUECKSEITE, Vorderseite gespiegelt')
    else:
        ah = e.get('augen_hinten', []); r = []
        mh = freistellen(hinten, e, hoehe * 1.5, 192, ah, r); meld += ['hinten: ' + x for x in r]
    ov, oh = augenmaske(mv, augen, hoehe, 128, e), augenmaske(mh, ah, hoehe * 1.5, 192, e)
    F, n = palette([vorn[mv], hinten[mh]], [ruhig(vorn, mv, ov)[mv], ruhig(hinten, mh, oh)[mh]], farben)
    iv, ih = zuordnen(vorn, F), zuordnen(hinten, F); F = linienfarbe(F, n)
    k = len(F); hm = min(minihoehe(hoehe), boden(e, 48) - 1)   # wer schwebt, darf oben nicht anstossen
    B = {}
    B['v'], sv = verkleinern(mv, iv, k, hoehe, 128, e)
    B['h'], sh = verkleinern(mh, ih, k, hoehe * 1.5, 192, e)
    B['m'], sm = verkleinern(mv, iv, k, hm, 48, e, True)
    B['n'], sn = verkleinern(mh, ih, k, hm, 48, e, True)

    def klein(l, s, seite, sk):   # Augen auf das kleine Bild umrechnen
        f = sk / s
        return [[(a[0] - seite / 2) * f + 24, (a[1] - boden(e, seite)) * f + boden(e, 48), max(1.6, a[2] * f), max(1.6, a[3] * f)] for a in l]
    au = dict(v=augen, h=ah, m=klein(augen, sv, 128, sm), n=klein(ah, sh, 192, sn))
    B = {q: einzelpunkte(a, F, au[q]) for q, a in B.items()}
    Z = {q: lider(B[q], F, au[q]) for q in B}
    G = glanzfarben(F, e.get('glanz') or [])
    if (G == F).all(): meld.append('Glanzfarben sind gleich den normalen Farben')
    if not augen: meld.append('keine Augen angegeben, kein Blinzeln')
    return F, G, B, Z, meld


def hexe(F): return ''.join('%02x%02x%02x' % tuple(int(x) for x in f) for f in F)


KOPF = """'use strict';
// ===================================================================
// NACHHALL  -  Gemalte Kreaturen. ERZEUGT von werkstatt/malen/einbau.py aus einbau.json, nicht von Hand aendern
// Muss nach 02d_wesen_reihen.js geladen werden. Wer hier fehlt, den zeichnen weiter die Dateien davor
// ===================================================================
// Unfertig: diese Kreaturen haben noch kein eigenes Rueckenbild, bis dahin steht die Vorderseite gespiegelt da
const GEMALT_OHNE_RUECKEN=%s;
{
// f Farben (die erste ist die Linie), g Glanzfarben, v vorn 128, h hinten 192, m und n beides klein 48, z Flicken fuer geschlossene Augen [x,y,Breite,Punkte]
const BILDER={
%s
};
"""
FUSS = """// Laeufe lesen: A leer, B..W Farbe, X Y Z = wie der Punkt oben links, oben, oben rechts, dahinter die Laenge zur Basis 36
const lies=(t,w)=>{const B=[];for(const[,z,n]of t.matchAll(/([A-Z])([0-9a-z]*)/g)){const c=z.charCodeAt(0)-65;for(let k=n?parseInt(n,36):1;k--;)B.push(c<23?c:B[B.length-w+c-24]||0);}return B;};
// Hinten 192 auf 128: je Punkt gewinnt die Farbe mit der groessten Flaeche, die Aussenlinie wird neu gezogen
const kleiner=(Q)=>{const B=new Array(16384).fill(0),S=new Float32Array(23);
 for(let y=0;y<128;y++)for(let x=0;x<128;x++){S.fill(0);const u=x>>1,v=y>>1,a=x&1,b=y&1;for(let j=0;j<2;j++)for(let i=0;i<2;i++)S[Q[(v*3+b+j)*192+u*3+a+i]]+=(i===a?1:.5)*(j===b?1:.5);
  if(S[0]<=1.125){let g=0,k=1;for(let c=1;c<23;c++)if(S[c]>g){g=S[c];k=c;}B[y*128+x]=k;}}
 return B.map((c,i)=>c&&!(B[i-1]&&B[i+1]&&B[i-128]&&B[i+128])?1:c);};
const gemaltBild=(c,o)=>{const Z=BILDER[c.name];if(!Z)return null;const hinten=o.view==='back',k=o.mini?(hinten?'n':'m'):hinten?'h':'v';let N=o.mini?48:hinten?192:128,B=lies(Z[k],N);
 if(o.zu)for(const[x,y,w,t]of Z.z[k]||[])lies(t,w).forEach((q,i)=>{if(q)B[(y+(i/w|0))*N+x+i%w]=q;});
 if(N===192&&!o.gross){B=kleiner(B);N=128;}
 const b=document.createElement('canvas');b.width=b.height=N;const g=b.getContext('2d'),D=g.createImageData(N,N),P=new Uint32Array(D.data.buffer),F=o.shiny?Z.g:Z.f;
 const T=[0];for(let i=0;i<F.length;i+=6)T.push((255<<24|parseInt(F.slice(i+4,i+6)+F.slice(i+2,i+4)+F.slice(i,i+2),16))>>>0);
 B.forEach((q,i)=>P[i]=T[q]);g.putImageData(D,0,0);return b;};
const altesBild=wesenCanvas;wesenCanvas=function(c,o){return gemaltBild(c,o||{})||altesBild(c,o);};
window.GEMALTE_BILDER=BILDER; // Anmeldestelle: Länder mit eigenen Wesen hängen ihre Zeilen hier an (js/02e_meer_gemalt.js)
}
"""


def raster(A, F, datei):
    """Zehnfach mit Gitter alle 10 Punkte, zum Ablesen der Augen"""
    n = A.shape[0]; P = np.vstack([[220, 236, 212], F]).astype(np.uint8)
    b = Image.fromarray(P[A]).resize((n * 10, n * 10), 0); d = ImageDraw.Draw(b)
    for i in range(0, n, 10):
        d.line([(i * 10, 0), (i * 10, n * 10)], fill=(255, 0, 0)); d.line([(0, i * 10), (n * 10, i * 10)], fill=(255, 0, 0)); d.text((i * 10 + 2, 0), str(i), fill=(0, 0, 0)); d.text((0, i * 10 + 1), str(i), fill=(0, 0, 0))
    b.save(datei)


def probe():
    """Selbstpruefung: gezeichnetes Wesen mit geschlossener Schwanzschlaufe, Spalt zwischen den Beinen, weissem Bauch, weissen Augen und Kruemeln"""
    gut = True
    for saat in range(12):
        z = np.random.default_rng(saat); gr = [384, 512][saat % 2]; q = 4 * gr / 384; b = Image.new('RGB', (gr * 4, gr * 4), (254, 254, 254)); d = ImageDraw.Draw(b)
        fell = tuple(int(c) for c in z.integers(40, 170, 3)); linie = (14, 10, 20); P = lambda *l: [c * q for c in l]
        wo = int(z.integers(-12, 12)); weit = int(z.integers(0, 14)); bauch = [(250, 244, 226), (246, 246, 252), (254, 254, 254)][saat % 3]
        d.ellipse(P(235 + wo, 90 - weit, 345 + wo, 230), outline=linie, width=int(28 * q)); d.ellipse(P(240 + wo, 95 - weit, 340 + wo, 225), outline=fell, width=int(18 * q))
        for x in (120, 210): d.rounded_rectangle(P(x, 230, x + 40, 345), int(8 * q), fell, linie, int(5 * q))
        d.rounded_rectangle(P(120, 325, 250, 347), int(8 * q), fell, linie, int(5 * q))        # Fuesse stossen aneinander, der Spalt ist zu
        d.ellipse(P(80, 130, 290, 285), fell, linie, int(5 * q)); d.ellipse(P(140, 200, 220, 262), bauch, None if saat % 3 == 2 else linie, int(3 * q))
        d.ellipse(P(60, 60, 200, 190), fell, linie, int(5 * q)); d.ellipse(P(88, 98, 124, 142), (254, 254, 254), linie, int(4 * q)); d.ellipse(P(96, 112, 114, 136), (30, 20, 30))
        d.ellipse(P(340, 340, 344, 344), (90, 90, 90))
        n = np.array(b.resize((gr, gr), Image.LANCZOS)).astype(float) + z.normal(0, .8, (gr, gr, 3)); n = n.clip(0, 255)
        e = dict(name='Probe', hoehe=100, glanz=[{'von': [0, 360], 'dreh': 120}])
        m = freistellen(n, e, 100, 128, [], []); ys, xs = np.where(m); s = massstab(ys.max() + 1 - ys.min(), xs.max() + 1 - xs.min(), 100, 128)
        um = lambda x, y: ((x * gr / 384 - (xs.min() + xs.max() + 1) / 2) * s + 64, (y * gr / 384 - ys.max() - 1) * s + 118)
        a = um(106, 120); e['augen'] = [[*a, 19 * gr / 384 * s, 23 * gr / 384 * s]]
        F, G, B, Z, meld = kreatur(e, n, None)
        for q_, f, h in (('v', 1, 0), ('h', 1.5, 1), ('m', 0, 0)):
            A = B[q_]; S = A.shape[0]; w = xs.max() + 1 - xs.min(); hh = ys.max() + 1 - ys.min()
            s2 = massstab(hh, w, {'v': 100, 'h': 150, 'm': minihoehe(100)}[q_], S)
            def hier(x, y): X = (x * gr / 384 - (xs.min() + xs.max() + 1) / 2) * s2; return A[int((y * gr / 384 - ys.max() - 1) * s2 + boden({}, S)), int(S / 2 + (-X if h else X))]
            ist = dict(Schlaufe=hier(292 + wo, 150) == 0, Beinspalt=hier(185, 305) == 0, Bauch=hier(180, 232) > 0, Augenweiss=hier(106, 105) > 0, Kruemel=hier(342, 342) == 0, Rand=not (A[0].any() or A[-1].any() or A[:, 0].any() or A[:, -1].any()),
                       Linie=(A[(A > 0) & ~enger(A > 0)] == 1).all(), Packen=(entpacken(packen(A), S, S) == A).all())
            if not all(ist.values()): gut = False; print(f'Probe {saat} Bild {q_}: FEHLER bei', ', '.join(k for k, w in ist.items() if not w))
        if '--raster' in sys.argv: o = sys.argv[sys.argv.index('--raster') + 1]; os.makedirs(o, exist_ok=True); raster(B['v'], F, os.path.join(o, f'probe_{saat}.png'))
    print('Selbstpruefung gut' if gut else 'Selbstpruefung NICHT bestanden'); return gut


def satz_von(e):
    """Eine Kreatur fertig verpackt: [Textzeile, Meldungen]"""
    t = time.time()
    F, G, B, Z, meld = kreatur(e, laden(e['vorn'], e.get('weg'), e.get('dick')), laden(e['hinten'], e.get('weg_hinten'), e.get('dick_hinten')) if e.get('hinten') else None)
    for q, A in B.items(): assert (entpacken(packen(A), A.shape[1], A.shape[0]) == A).all(), 'Packfehler'
    z = {q: [[x, y, w, packen(a)] for x, y, w, a in l] for q, l in Z.items() if l}
    satz = dict(f=hexe(F), g=hexe(G), **{q: packen(A) for q, A in B.items()}, z=z)
    text = json.dumps(e['name'], ensure_ascii=False) + ':{' + ','.join(f'{q}:' + json.dumps(w, separators=(',', ':')).replace('"', "'") for q, w in satz.items()) + '}'
    text = text.replace('"', "'").replace("{'v':", '{v:'); teile = ' '.join(f'{q} {len(satz[q])}' for q in 'vhmn')
    if '--raster' in sys.argv:
        o = sys.argv[sys.argv.index('--raster') + 1]; os.makedirs(o, exist_ok=True)
        raster(B['v'], F, os.path.join(o, e['name'] + '_vorn.png')); raster(B['h'], F, os.path.join(o, e['name'] + '_hinten.png'))
    return [text, [f"{e['name']}: {len(text.encode())} Bytes ({teile}), gepackt {len(zlib.compress(text.encode(), 9))}, {len(F)} Farben, {round((time.time() - t) * 1000)} ms"] + ['   ' + m for m in meld]]


def main():
    """Vier Kreaturen gleichzeitig. Unveraenderte kommen aus dem Zwischenspeicher (zwischen/, nicht im Projekt), --frisch rechnet alles neu"""
    import hashlib
    from concurrent.futures import ProcessPoolExecutor
    if '--probe' in sys.argv: sys.exit(0 if probe() else 1)
    E = json.load(open(os.path.join(HIER, 'einbau.json'), encoding='utf-8')); lager = os.path.join(HIER, 'zwischen'); os.makedirs(lager, exist_ok=True)
    selbst = open(os.path.abspath(__file__), 'rb').read()
    def marke(e):
        h = hashlib.sha1(selbst + json.dumps(e, sort_keys=True).encode())
        for q in ('vorn', 'hinten'):
            if e.get(q): h.update(open(os.path.join(HIER, e[q]), 'rb').read())
        return os.path.join(lager, h.hexdigest() + '.json')
    M = [marke(e) for e in E]; offen = [i for i in range(len(E)) if '--frisch' in sys.argv or '--raster' in sys.argv or not os.path.exists(M[i])]
    with ProcessPoolExecutor(4) as pool:
        for i, r in zip(offen, pool.map(satz_von, [E[i] for i in offen])):
            with open(M[i], 'w', encoding='utf-8') as d: json.dump(r, d)
            print('\n'.join(r[1]))
    zeilen = [json.load(open(m, encoding='utf-8'))[0] for m in M]; ohne = [e['name'] for e in E if not e.get('hinten')]
    with open(ZIEL, 'w', encoding='utf-8') as d: d.write(KOPF % (json.dumps(ohne, ensure_ascii=False).replace('"', "'"), ',\n'.join(zeilen)) + FUSS)
    print(f'{len(zeilen)} Kreaturen ({len(offen)} neu gerechnet), {sum(len(z.encode()) for z in zeilen)} Bytes, js/02e_gemalt.js geschrieben')


if __name__ == '__main__': main()
