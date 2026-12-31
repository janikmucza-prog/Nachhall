# Packt die gemalten Teile einer Landschaft in wenige Bögen und schreibt das Verzeichnis dazu.
#
#   python3 tools/landbogen.py gruenwirr WERKSTATT      WERKSTATT ist der Ordner mit baukasten/ und haeuser/ (liegt nicht im Spiel)
#
# Gelesen wird baukasten/<land>/plan.json (dateien: Name -> Datei, dazu, was wohin kommt) und je Ordner liste.json (licht).
# Geschrieben werden grafik/land/<land>/teile.webp und boden.webp (verlustfrei) und der Block BOGEN in js/08t_land_<land>.js.
# Alles andere in dieser Datei (Karten, Zuordnung, Häuser) schreibt man von Hand, siehe docs/landschaften.md.
# Im Verzeichnis stehen nur Teile, die die Landschaft wirklich braucht: Jeder Name aus dateien muss in der Datei auch vorkommen, sonst bleibt er draußen.
import sys, os, re, json, hashlib, io, pathlib
from PIL import Image
ROOT = pathlib.Path(__file__).resolve().parent.parent
LAND, WERK = sys.argv[1], pathlib.Path(sys.argv[2])
BREIT, LUFT = 1024, 2
RESTE = {'haus_spieler', 'haus_bo', 'halle_kraft', 'riesenbaum', 'l_haus'}      # hier blieben beim Freistellen weiße Krümel zwischen den Ranken stehen
quelle = WERK / 'baukasten' / LAND
plan = json.loads((quelle / 'plan.json').read_text(encoding='utf8'))
ziel, js = ROOT / 'grafik/land' / LAND, ROOT / ('js/08t_land_%s.js' % LAND)
text = js.read_text(encoding='utf8')
vorne, rest = text.split('  // BOGEN ANFANG', 1)
hinten = rest.split('  // BOGEN ENDE', 1)[1]
gebraucht = set(re.findall(r"'([\w]+)'", vorne + hinten))
gebraucht |= {b + '_' + g for b in gebraucht for g in 'kmg'}          # Bäume heißen ohne ihre Größe


def putzen(im):
    """Farbe unter durchsichtigen Punkten weg, dazu die dünnen Standlinien links und rechts vom Haus: nur zwei Punkte hoch, sie schwebten sonst über dem Gras."""
    im = im.convert('RGBA'); p = im.load(); w, h = im.size
    for x in range(w):
        unten = next((y for y in range(h - 1, h - 5, -1) if p[x, y][3]), None); oben = unten
        while oben and p[x, oben - 1][3]: oben -= 1
        if h > 110 and abs(x - w / 2) > 28 and unten is not None and unten - oben < 3:      # in der Mitte liegt die unterste Stufe der Treppe
            for y in range(oben, unten + 1): p[x, y] = (0, 0, 0, 0)
        for y in range(h):
            if p[x, y][3] == 0: p[x, y] = (0, 0, 0, 0)
    return im


def kruemel(im):
    """Kleine weiße Flecken, die an Durchsichtiges stoßen, sind Reste vom Hintergrund."""
    p = im.load(); w, h = im.size; weiss = lambda x, y: 0 <= x < w and 0 <= y < h and p[x, y][3] and min(p[x, y][:3]) > 140 and max(p[x, y][:3]) - min(p[x, y][:3]) < 40; war = set()
    for y in range(h):
        for x in range(w):
            if (x, y) in war or not weiss(x, y): continue
            menge, offen, rand = [], [(x, y)], False; war.add((x, y))
            while offen:
                a, b = offen.pop(); menge.append((a, b))
                for q in ((a + 1, b), (a - 1, b), (a, b + 1), (a, b - 1)):
                    if not (0 <= q[0] < w and 0 <= q[1] < h) or p[q][3] == 0: rand = True
                    elif q not in war and weiss(*q): war.add(q); offen.append(q)
            if rand and len(menge) < 60:
                for q in menge: p[q] = (0, 0, 0, 0)
    return im


def packe(teile):
    """Regalweise, die hohen zuerst."""
    x = y = hoch = 0; platz = {}
    for name, im in sorted(teile.items(), key=lambda t: (-t[1].height, t[0])):
        if x + im.width > BREIT: x = 0; y += hoch + LUFT; hoch = 0
        platz[name] = (x, y, im.width, im.height); x += im.width + LUFT; hoch = max(hoch, im.height)
    bogen = Image.new('RGBA', (BREIT, y + hoch), (0, 0, 0, 0))
    for name, (a, b, _, _) in platz.items(): bogen.paste(teile[name], (a, b))
    return platz, bogen


teile, boden, licht = {}, {}, {}
for name, datei in plan['dateien'].items():
    if name not in gebraucht: print('nicht gebraucht:', name); continue
    pfad = (quelle / datei).resolve(); im = Image.open(pfad)
    if im.mode == 'RGB': boden[name] = im.convert('RGBA'); continue      # Bodenkacheln sind voll deckend
    teile[name] = kruemel(putzen(im)) if name in RESTE else putzen(im); liste = pfad.parent / 'liste.json'
    for e in json.loads(liste.read_text(encoding='utf8')):
        if e['datei'] == pfad.name and e.get('licht'): licht[name] = e['licht']
ziel.mkdir(parents=True, exist_ok=True)
zeilen, stand = [], hashlib.sha1()
for bogen, menge in (('teile', teile), ('boden', boden)):
    platz, bild = packe(menge); puffer = io.BytesIO(); bild.save(puffer, 'WEBP', lossless=True, quality=100, method=6)
    png = io.BytesIO(); bild.save(png, 'PNG', optimize=True); daten = puffer.getvalue(); stand.update(daten)
    (ziel / (bogen + '.webp')).write_bytes(daten)
    print('%-6s %4d x %-4d %7d Bytes (als PNG wären es %d)' % (bogen, *bild.size, len(daten), len(png.getvalue())))
    zeilen.append('  %s: {      // Name: x, y, Breite, Höhe%s\n' % (bogen, ', dazu die Lichter als [x, y, halbe Breite] im Bild' if bogen == 'teile' else ''))
    for name in menge:
        zeilen.append('    %s: %s,\n' % (name, json.dumps(list(platz[name]) + ([licht[name]] if name in licht else []))))
    zeilen.append('  },\n')
block = "  // BOGEN ANFANG (schreibt tools/landbogen.py, nicht von Hand ändern)\n  stand: '%s',\n%s" % (stand.hexdigest()[:8], ''.join(zeilen))
js.write_text(vorne + block + '  // BOGEN ENDE' + hinten, encoding='utf8')
print('Verzeichnis in', js.relative_to(ROOT))
