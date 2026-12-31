# Misst, um wie viele Punkte ein Möbel im gemalten Innenraum neben seinem alten Platz steht, und schreibt den Block VERSATZ in js/08t_land_innen.js.
#
#   python3 tools/innenversatz.py BILDER raum1 raum2 …      BILDER wie bei tools/innenbogen.py
#
# Verglichen werden Kanten: der alte Umriss samt Zeichnung gegen das neue Bild, bis 16 Punkte in jede Richtung. Eingetragen wird nur, was deutlich besser passt als der alte Platz.
# Damit stimmt der Ausschnitt, der im Spiel vor der Figur steht. Räume, die nicht genannt sind, bleiben, wie sie sind.
import sys, re, io, json, base64, asyncio, pathlib
import numpy as np
from PIL import Image
from scipy.ndimage import sobel, gaussian_filter, binary_dilation
from playwright.async_api import async_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
QUELLE, NAMEN, WEIT = pathlib.Path(sys.argv[1]), sys.argv[2:], 16
HOLEN = """(id) => { const k = KARTEN[id], L = LANDBILD.von(k), t = k.tore[0]; for (const i of k.items || []) SP.flags[i.flag] = 1; if (L) L.zustand = 'fehlt'; ladeKarte(id, t[0], t[1], 1); W.wechsel = null; k.gemalt = false; k.teile = null;
  const D = kartenTeile(k).dinge.filter(o => o.b && isFinite(o.x) && isFinite(o.t)), c = document.createElement('canvas'); c.width = Math.max(1, ...D.map(o => o.b.width)); c.height = Math.max(1, D.reduce((s, o) => s + o.b.height, 0)); const X = c.getContext('2d'); let y = 0;
  const liste = D.map(o => { X.drawImage(o.b, 0, y); y += o.b.height; return [o.x, o.t, o.b.width, o.b.height, y - o.b.height]; }); return { bild: c.toDataURL(), liste }; }"""


async def alte_dinge():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--allow-file-access-from-files']); s = await b.new_page(); s.on('pageerror', lambda e: print('SEITENFEHLER', str(e)[:300])); aus = {}
        await s.add_init_script("window.__ohneSchleife = true;"); await s.goto('file://' + str(ROOT / 'index.html')); await s.wait_for_timeout(400)
        await s.evaluate("UI.length = 0; SP = neuerStand('Test'); SP.flags.starter = 'Zündel'; SP.flags.intro = SP.flags.boKampf = 1; SP.team = [neueKreatur(wesenNr('Zündel'), 20)]; 0")
        for n in NAMEN: aus[n] = await s.evaluate(HOLEN, n)
        await b.close(); return aus


def kanten(a):
    g = gaussian_filter(a @ np.array([.3, .55, .15]), 0.8); return np.log1p(np.hypot(sobel(g, 0), sobel(g, 1)))


def messen(name, alt):
    bogen = np.asarray(Image.open(io.BytesIO(base64.b64decode(alt['bild'].split(',')[1]))).convert('RGBA')).astype(float); neu = np.asarray(Image.open(QUELLE / (name + '.png')).convert('RGB')).astype(float)
    P = WEIT + 4; E = np.pad(kanten(neu), P, mode='edge'); aus = []
    for x, t, w, h, oy in alt['liste']:
        rx, rt = round(x), round(t); b = bogen[oy:oy + h, :w]; m = b[..., 3] > 150; x0, y0, x1, y1 = max(0, rx), max(0, rt), min(neu.shape[1], rx + w), min(neu.shape[0], rt + h)
        if m.sum() < 80 or x1 - x0 < 8 or y1 - y0 < 8: continue
        voll = np.pad(np.where(m[..., None], b[..., :3], b[..., :3][m].mean(0)), ((3, 3), (3, 3), (0, 0)), constant_values=200); mm = binary_dilation(np.pad(m, 3), iterations=2); teil = np.s_[y0 - rt + 3:y1 - rt + 3, x0 - rx + 3:x1 - rx + 3]
        mm = mm[teil]; k = kanten(voll)[teil][mm]; k = (k - k.mean()) / (k.std() + 1e-6)
        def guete(dx, dy): q = E[y0 + dy + P:y1 + dy + P, x0 + dx + P:x1 + dx + P][mm]; return float((k * (q - q.mean())).mean() / (q.std() + 1e-6))
        grob = max((guete(dx, dy), dx, dy) for dx in range(-WEIT, WEIT + 1, 2) for dy in range(-WEIT, WEIT + 1, 2)); fein = max((guete(dx, dy), dx, dy) for dx in range(grob[1] - 1, grob[1] + 2) for dy in range(grob[2] - 1, grob[2] + 2))
        if fein[0] > 0.3 and fein[0] - guete(0, 0) > 0.1 and max(abs(fein[1]), abs(fein[2])) > 1: aus.append('%d,%d:%d,%d' % (rx, rt, fein[1], fein[2]))
    return ' '.join(dict.fromkeys(aus)), len(alt['liste'])


js = ROOT / 'js/08t_land_innen.js'; text = js.read_text(encoding='utf8'); vorn, rest = text.split('// VERSATZ ANFANG\n', 1); block, hinten = rest.split('// VERSATZ ENDE', 1)
stand = dict(re.findall(r"(\w+): '([^']*)'", block)); n = m = 0
for name, alt in asyncio.run(alte_dinge()).items():
    s, zahl = messen(name, alt); stand.pop(name, None); n += zahl; m += len(s.split())
    if s: stand[name] = s
js.write_text(vorn + '// VERSATZ ANFANG\nconst VERSATZ = {\n' + ''.join("  %s: '%s',\n" % q for q in sorted(stand.items())) + '};\n// VERSATZ ENDE' + hinten, encoding='utf8')
print(len(NAMEN), 'Räume,', n, 'Möbel,', m, 'verschoben')
