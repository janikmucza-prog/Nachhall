# Packt die gemalten Innenräume und schreibt das Verzeichnis dazu.
#
#   python3 tools/innenbogen.py BILDER raum1 raum2 …      BILDER ist der Ordner mit <karte>.png (Zweig claude/figuren-wesen-design, werkstatt/baukasten/innen/bilder)
#
# Geschrieben werden grafik/land/innen/<karte>.webp und der Block BILDER in js/08t_land_innen.js (Karte -> Fingerabdruck). Räume, die nicht genannt sind, bleiben, wie sie sind.
import sys, re, io, json, hashlib, pathlib
from PIL import Image
ROOT = pathlib.Path(__file__).resolve().parent.parent
QUELLE, NAMEN, GUETE = pathlib.Path(sys.argv[1]), sys.argv[2:], 86
ziel, js = ROOT / 'grafik/land/innen', ROOT / 'js/08t_land_innen.js'
ziel.mkdir(parents=True, exist_ok=True)
text = js.read_text(encoding='utf8'); vorn, rest = text.split('// BILDER ANFANG\n', 1); block, hinten = rest.split('// BILDER ENDE', 1)
stand = dict(re.findall(r'(\w+): 0x([0-9a-f]{8})', block)); summe = 0
for n in NAMEN:
    p = io.BytesIO(); Image.open(QUELLE / (n + '.png')).convert('RGB').save(p, 'WEBP', quality=GUETE, method=6); d = p.getvalue()
    (ziel / (n + '.webp')).write_bytes(d); stand[n] = hashlib.sha1(d).hexdigest()[:8]; summe += len(d)
zeilen, zeile = [], ' '
for n in sorted(stand):
    s = ' %s: 0x%s,' % (n, stand[n])
    if len(zeile) + len(s) > 170: zeilen.append(zeile); zeile = ' '
    zeile += s
js.write_text(vorn + '// BILDER ANFANG\nconst BILDER = {\n' + '\n'.join(zeilen + [zeile]) + '\n};\n// BILDER ENDE' + hinten, encoding='utf8')
print(len(NAMEN), 'Räume gepackt,', summe // 1024, 'KB, im Verzeichnis', len(stand))
