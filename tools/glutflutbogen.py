# Packt Einzelstücke in ein Bild und schreibt das Verzeichnis dazu (ORDNER liegt im Zeichen-Zweig unter werkstatt/baukasten/glutflut)
#   python3 tools/glutflutbogen.py ORDNER            ding:   grafik/glutflut.webp und js/08y_glutflut_bogen.js
#   python3 tools/glutflutbogen.py ORDNER spiele     spiele: grafik/spiele.webp und js/08z_spiele_bogen.js
# Die Räume packt tools/innenbogen.py
import sys, io, hashlib, pathlib
from PIL import Image
ZIEL = {'glutflut': ('js/08y_glutflut_bogen.js', 'GLUTFLUT'), 'spiele': ('js/08z_spiele_bogen.js', 'SPIELE')}; name = sys.argv[2] if len(sys.argv) > 2 else 'glutflut'; datei, wem = ZIEL[name]
ROOT = pathlib.Path(__file__).resolve().parent.parent; bilder = [(p.stem, Image.open(p).convert('RGBA')) for p in sorted(pathlib.Path(sys.argv[1]).glob('*.png'))]; breit = max(256, max(b.width for _, b in bilder)); x = y = h = 0; wo, lage = {}, []
for n, b in bilder:
    if x + b.width > breit: x, y, h = 0, y + h + 1, 0
    wo[n] = [x, y, b.width, b.height]; lage.append((b, x, y)); x += b.width + 1; h = max(h, b.height)
o = Image.new('RGBA', (breit, y + h))
for b, x, y in lage: o.paste(b, (x, y))
d = io.BytesIO(); o.save(d, 'WEBP', lossless=True, quality=100, method=6); d = d.getvalue(); (ROOT / 'grafik' / (name + '.webp')).write_bytes(d)
(ROOT / datei).write_text("'use strict';\n// Von tools/glutflutbogen.py geschrieben: wo jedes Stück in grafik/%s.webp liegt [x, y, Breite, Höhe]\n%s.BOGEN = { stand: '%s', wo: {\n%s\n} };\n" % (name, wem, hashlib.sha1(d).hexdigest()[:8], '\n'.join('  %s: %s,' % (k, v) for k, v in wo.items())), encoding='utf8')
print(len(wo), 'Stücke,', len(d) // 1024, 'KB')
