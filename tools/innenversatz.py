# Misst, um wie viele Punkte ein Möbel im gemalten Innenraum neben seinem alten Platz steht, und schreibt den Block VERSATZ in js/08t_land_innen.js.
#
#   python3 tools/innenversatz.py BILDER raum1 raum2 …      BILDER wie bei tools/innenbogen.py
#
# Verglichen werden Kanten: der alte Umriss samt Zeichnung gegen das neue Bild, bis 16 Punkte in jede Richtung. Eingetragen wird nur, was deutlich besser passt als der alte Platz.
# Ein Bild ist im Ganzen etwas verschoben oder gestreckt. Darum zählt ein Platz mehr, der zu den anderen Möbeln passt: gleiche Nachbarn, etwa eine Reihe Steine, werden so nicht verwechselt.
# Damit stimmt der Ausschnitt, der im Spiel vor der Figur steht. Räume, die nicht genannt sind, bleiben, wie sie sind.
import sys, re, io, json, base64, asyncio, pathlib
import numpy as np
from PIL import Image
from scipy.ndimage import sobel, gaussian_filter, binary_dilation
from playwright.async_api import async_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
QUELLE, NAMEN, WEIT = pathlib.Path(sys.argv[1]), sys.argv[2:], 16
HOLEN = """(id) => { const k = KARTEN[id], L = LANDBILD.von(k), t = k.tore[0]; for (const i of k.items || []) SP.flags[i.flag] = 1; if (L) L.zustand = 'fehlt'; ladeKarte(id, t[0], t[1], 1); W.wechsel = null; k.gemalt = false; k.teile = null;
  const D = (k.alles ? k.alles() : kartenTeile(k)).dinge.concat(k.schonImBild ? k.schonImBild() : []).filter(o => o.b && isFinite(o.x) && isFinite(o.t)), c = document.createElement('canvas'); c.width = Math.max(1, ...D.map(o => o.b.width)); c.height = Math.max(1, D.reduce((s, o) => s + o.b.height, 0)); const X = c.getContext('2d'); let y = 0;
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


def ebene(M):
    """Wohin der Raum als Ganzes verrutscht ist: dx und dy als Ebene über x und y, Ausreißer zählen nicht. Ohne genug Möbel: keine Vorhersage"""
    if len(M) < 6: return None
    A = np.array([[x, y, 1] for x, y, *_ in M], float); A[:, :2] /= 500; Z = np.array([m[2:4] for m in M], float); gut = np.abs(Z - np.median(Z, 0)).max(1) <= 6
    for _ in range(3):
        if gut.sum() < 5: return None
        K = np.linalg.lstsq(np.vstack([A[gut], [[.5, 0, 0], [0, .5, 0]]]), np.vstack([Z[gut], np.zeros((2, 2))]), rcond=None)[0]; gut = np.abs(A @ K - Z).max(1) <= 4
    return lambda x, y: np.array([x / 500, y / 500, 1]) @ K


def messen(name, alt):
    bogen = np.asarray(Image.open(io.BytesIO(base64.b64decode(alt['bild'].split(',')[1]))).convert('RGBA')).astype(float); neu = np.asarray(Image.open(QUELLE / (name + '.png')).convert('RGB')).astype(float)
    P = WEIT + 4; E = np.pad(kanten(neu), P, mode='edge'); aus, erst, fest, D = [], [], [], []
    for x, t, w, h, oy in alt['liste']:
        rx, rt = round(x), round(t); b = bogen[oy:oy + h, :w]; m = b[..., 3] > 150; x0, y0, x1, y1 = max(0, rx), max(0, rt), min(neu.shape[1], rx + w), min(neu.shape[0], rt + h)
        if m.sum() < 80 or x1 - x0 < 8 or y1 - y0 < 8: continue
        voll = np.pad(np.where(m[..., None], b[..., :3], b[..., :3][m].mean(0)), ((3, 3), (3, 3), (0, 0)), constant_values=200); mm = binary_dilation(np.pad(m, 3), iterations=2); teil = np.s_[y0 - rt + 3:y1 - rt + 3, x0 - rx + 3:x1 - rx + 3]
        mm = mm[teil]; k = kanten(voll)[teil][mm]; k = (k - k.mean()) / (k.std() + 1e-6); D.append((rx, rt, x0, y0, x1, y1, mm, k))
    def guete(d, dx, dy): _, _, x0, y0, x1, y1, mm, k = d; q = E[y0 + dy + P:y1 + dy + P, x0 + dx + P:x1 + dx + P][mm]; return float((k * (q - q.mean())).mean() / (q.std() + 1e-6))
    def suche(d, nahe):
        wert = lambda dx, dy: (guete(d, dx, dy) + (0.3 if nahe is not None and max(abs(dx - nahe[0]), abs(dy - nahe[1])) <= 5 else 0), dx, dy); R = range(-WEIT, WEIT + 1, 2)
        grob = max(wert(dx, dy) for dx in R for dy in R); return max(wert(dx, dy) for dx in range(grob[1] - 1, grob[1] + 2) for dy in range(grob[2] - 1, grob[2] + 2))
    for d in D:
        g, dx, dy = suche(d, None)
        if g > 0.3: erst.append((d[0], d[1], dx, dy))
    plan = ebene(erst)
    for d in D:
        nahe = plan and plan(d[0], d[1]); _, dx, dy = suche(d, nahe); g = guete(d, dx, dy); sicher = g > 0.3 and g - guete(d, 0, 0) > 0.1
        if not sicher and nahe is not None: dx, dy = map(round, nahe)      # nichts zu erkennen: wie die anderen
        gilt = sicher or nahe is not None; fest.append([d, dx if gilt else 0, dy if gilt else 0, gilt])
    for i, (d, dx, dy, gilt) in enumerate(fest):      # ein Möbel, das ganz anders verrutscht ist als seine Nachbarn, ist meist eine Verwechslung: Passt es bei ihnen fast so gut, gilt ihr Platz
        N = sorted((f for f in fest if f[0] is not d), key=lambda f: (f[0][0] - d[0]) ** 2 + (f[0][1] - d[1]) ** 2)[:5]
        if gilt and len(N) > 2:
            mx, my = (int(np.median([f[k] for f in N])) for k in (1, 2))
            if max(abs(dx - mx), abs(dy - my)) >= 8:
                g, a, b = max((guete(d, x, y), x, y) for x in range(mx - 4, mx + 5) for y in range(my - 4, my + 5) if max(abs(x), abs(y)) <= WEIT)
                if g > 0.6 * guete(d, dx, dy) or max(abs(dx), abs(dy)) >= WEIT: dx, dy = a, b
        if gilt and max(abs(dx), abs(dy)) > 1: aus.append('%d,%d:%d,%d' % (d[0], d[1], dx, dy))
    return ' '.join(dict.fromkeys(aus)), len(alt['liste'])


js = ROOT / 'js/08t_land_innen.js'; text = js.read_text(encoding='utf8'); vorn, rest = text.split('// VERSATZ ANFANG\n', 1); block, hinten = rest.split('// VERSATZ ENDE', 1)
stand = dict(re.findall(r"(\w+): '([^']*)'", block)); n = m = 0
for name, alt in asyncio.run(alte_dinge()).items():
    s, zahl = messen(name, alt); stand.pop(name, None); n += zahl; m += len(s.split())
    if s: stand[name] = s
js.write_text(vorn + '// VERSATZ ANFANG\nconst VERSATZ = {\n' + ''.join("  %s: '%s',\n" % q for q in sorted(stand.items())) + '};\n// VERSATZ ENDE' + hinten, encoding='utf8')
print(len(NAMEN), 'Räume,', n, 'Möbel,', m, 'verschoben')
