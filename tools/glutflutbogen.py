# Packt die Einzelstücke von Glut und Flut in ein Bild und schreibt js/08y_glutflut_bogen.js.
#   python3 tools/glutflutbogen.py ORDNER      ORDNER: werkstatt/baukasten/glutflut/ding des Zeichen-Zweigs
# Die vier Räume packt tools/innenbogen.py
import sys, io, hashlib, json, pathlib
from PIL import Image
ROOT = pathlib.Path(__file__).resolve().parent.parent; L = sorted(pathlib.Path(sys.argv[1]).glob('*.png')); x = y = h = 0; wo, bilder = {}, []
for p in L:
    b = Image.open(p).convert('RGBA')
    if x + b.width > 256: x, y, h = 0, y + h + 1, 0
    wo[p.stem] = [x, y, b.width, b.height]; bilder.append((b, x, y)); x += b.width + 1; h = max(h, b.height)
o = Image.new('RGBA', (256, y + h))
for b, x, y in bilder: o.paste(b, (x, y))
d = io.BytesIO(); o.save(d, 'WEBP', lossless=True, quality=100, method=6); d = d.getvalue(); (ROOT / 'grafik/glutflut.webp').write_bytes(d)
(ROOT / 'js/08y_glutflut_bogen.js').write_text("'use strict';\n// Von tools/glutflutbogen.py geschrieben: wo jedes Stück in grafik/glutflut.webp liegt [x, y, Breite, Höhe]\nGLUTFLUT.BOGEN = { stand: '%s', wo: {\n%s\n} };\n" % (hashlib.sha1(d).hexdigest()[:8], '\n'.join('  %s: %s,' % (n, json.dumps(q)) for n, q in wo.items())), encoding='utf8')
print(len(wo), 'Stücke,', len(d) // 1024, 'KB')
