# Packt die gemalten Kampfplätze nach grafik/kampf und schreibt js/08t_kampfbilder.js (Name -> Fingerabdruck)
#   python3 tools/kampfbilder.py ORDNER      ORDNER: werkstatt/kampf des Zeichen-Zweigs, je Platz ein NAME.png mit 480 x 232
import sys, io, hashlib, pathlib
from PIL import Image
ROOT = pathlib.Path(__file__).resolve().parent.parent; ziel = ROOT / 'grafik/kampf'; ziel.mkdir(parents=True, exist_ok=True); wo, summe = {}, 0
for p in sorted(pathlib.Path(sys.argv[1]).glob('*.png')):
    b = Image.open(p).convert('RGB'); assert b.size == (480, 232), p
    d = io.BytesIO(); b.save(d, 'WEBP', quality=90, method=6); d = d.getvalue(); (ziel / (p.stem + '.webp')).write_bytes(d); wo[p.stem] = hashlib.sha1(d).hexdigest()[:8]; summe += len(d)
(ROOT / 'js/08t_kampfbilder.js').write_text("'use strict';\n// Von tools/kampfbilder.py geschrieben: gemalte Kampfplätze in grafik/kampf, Name -> Fingerabdruck. Wo welcher gilt, steht in js/08t_kampfplatz.js\nconst KAMPFBILDER = {\n%s\n};\n" % '\n'.join("  %s: '%s'," % q for q in wo.items()), encoding='utf8')
print(len(wo), 'Kampfplätze,', summe // 1024, 'KB')
