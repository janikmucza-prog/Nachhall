# Kartenbilder: macht die Bögen in grafik/karte/ aus den Karten des Spiels und schreibt die Tabelle BOGEN in js/08r_karte_welt.js. Übersicht: docs/karte.md
# Aufruf:  python3 tools/kartenbilder.py                 alles neu
#          python3 tools/kartenbilder.py orte gruenwirr  nur Ortsbilder, wahlweise nur bestimmter Länder (Name des Bogens). Ebenso: zeug, boden
#          python3 tools/kartenbilder.py pruefen         ändert nichts: Hat jeder Ort ein Bild, passen Tabelle und Dateien zusammen, sind es höchstens 950 KB
#          python3 tools/kartenbilder.py zeigen <ordner> ändert nichts, legt jeden Bogen als PNG mit Namen in den Ordner
# Ein neuer Ort braucht keine Zeile hier, dann wird die Mitte der Karte genommen. Schöner ist ein Ausschnitt in ORTE.
import asyncio, base64, json, os, re, sys
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WELT_JS, ZIEL = ROOT + '/js/08r_karte_welt.js', ROOT + '/grafik/karte/'
ARGS = ['--no-sandbox', '--disable-background-networking', '--disable-component-update', '--disable-sync', '--no-first-run', '--allow-file-access-from-files']
GRENZE = 950 * 1000                                   # Bytes für alle Bögen zusammen
GUETE = {'orte': .36, 'zeug': .66, 'boden': .72}
# Ausschnitt je Ort in Feldern: Mitte x, Mitte y, Breite. Das Bild ist 4 zu 3, auf der Karte sieht man davon den mittleren Kreis
ORTE = """{
  moosgarten: [7.5, 8, 10], wurzelheim: [12, 6.5, 11], farnpfad: [10, 8, 10], flussaue: [11, 7.5, 11], lianenfurt: [15, 6.5, 14], dickichtweg: [10, 11, 11], tempelhain: [12.5, 4.5, 10],
  blaetterdach: [19, 4, 12], verwachsen: [11, 5.5, 11], irrweg: [10, 6, 11], stelzenried: [17.5, 13.5, 12], schilfsee: [13.5, 6.5, 11], altried: [13.5, 6.5, 10], torfstich: [9, 11, 11], moorlager: [16, 6.5, 10],
  lichtung: [8.5, 5.5, 9], grotte: [10.5, 4.5, 9], nebelinsel: [9.5, 4.5, 10], nebeltreppe: [15, 10, 13], terrassen: [15.5, 6, 17], spiegelhof: [13, 12, 12], windgrat: [15, 11.5, 13], drehhof: [13.5, 13.5, 13],
  archiv: [13, 8, 12], gipfel: [15.5, 5, 13], wolkenbank: [11.5, 7.5, 10], zwischenstufe: [9.5, 5, 9], tropfstein: [14, 10, 11], pilzgarten: [7, 6.5, 9], kristallhalle: [14.5, 11.5, 12],
  echogrotte: [15, 14, 11], unterfluss: [15, 19, 12], schwarzersee: [16, 11.5, 11], stille: [14.5, 18.5, 12], tanzhoehle: [12.5, 5, 11], kristallherz: [10.5, 6, 9], klippenweg: [20, 11, 11],
  fundhafen: [28.5, 15, 12], gezeiten: [15.5, 14, 13], inselkette: [16, 13, 15], leuchtturm: [12.5, 5, 9], wrackbucht: [19, 8, 12], kritzklippe: [12.5, 7, 9], flascheninsel: [11.5, 9.5, 11],
  mondbucht: [13.5, 7, 11], irrlichthain: [12.5, 7.5, 9], geroell: [8.5, 7, 11], quellsee: [12, 7.5, 12], stollen: [10, 7, 10], wispersaal: [7.5, 4.5, 8], versunken: [11, 4, 10], gipfeldach: [11.5, 6.5, 10],
  lerchenweg: [16, 11, 11], strohweiler: [18.5, 6, 12], mohnfelder: [22.5, 12, 14], windallee: [12.5, 14, 11], grosswinden: [27.5, 6, 13], alterkanal: [31, 13.5, 12], scheuchenfeld: [17.7, 11, 12],
  muehle1: [12.5, 7, 11], ernteglueck: [11.5, 9.5, 11], schneepass: [13, 18, 11], daunendorf: [17.5, 16, 12], tannengrund: [17, 12, 12], eisspiegel: [25.5, 13, 13], hohenfrost: [27, 19, 13],
  lawinenhang: [12, 25, 12], gletschertor: [21, 4.5, 13], gletscher1: [16, 12, 13], nordlicht: [13, 11.5, 15], duenenweg: [23, 12, 14], siebenbrunn: [21, 17, 14], knochental: [10, 6, 11],
  flimmerebene: [15.5, 10, 12], tausendtor: [31.5, 19, 13], glaswueste: [17, 10, 12], treibsand: [19, 18, 18], sanduhr1: [13, 8, 14], sternenoase: [15, 13, 14], aschenstrand: [28, 12.5, 12],
  russheim: [23.5, 5.5, 10], schwefelweg: [17, 13, 11], lavafurt: [18, 14, 13], obsidianfeld: [16.5, 17.5, 11], hammerglut: [22.5, 18, 13], glutpass: [17.5, 21, 12], krater1: [17, 12.5, 14],
  phoenixnest: [8.5, 6, 11], liegeriese: [22, 9, 15], treibwiese: [19, 15, 14], zungengrat: [19.5, 8, 13], wendelstein: [60, 10, 12], zwillingsschacht: [7.5, 15, 10], schneckenmoor: [18, 13, 12],
  quallenbucht: [16, 11, 13], horchbucht: [40, 5, 10], nesthof: [13.5, 5, 10], schonung: [17, 13, 15], stillwasser: [30, 12, 13], mooshang: [20, 4, 11], krater2: [16, 12, 13], krater3: [15, 12, 13],
  krater4: [13, 9, 13], sg_platz: [22, 17, 15], pk_heide: [24, 9, 13], pk_schnee: [13, 8.5, 14], pk_kristall: [28, 9, 13], pk_lagune: [22.5, 15, 14], pk_wueste: [38.5, 18.5, 12], pk_vulkan: [35, 12, 10],
  ub_riff: [8.5, 9.5, 12], ub_wiese: [23, 12, 14], ub_tang: [18, 17, 14], ub_lausch: [8.5, 7, 13], ub_schiff: [20, 16, 14], ub_stadt: [26, 17, 16], ub_graben: [9.5, 18.5, 13], ub_grund: [17, 13, 14]
}"""
# Böden: Karte und Feldzeichen, aus deren ruhigsten Stellen ein nahtloses Stück gelegt wird. 'spiegel' nimmt ein einziges Stück und spiegelt es, für grobe Muster wie Wolken. 'blau' färbt es wie Wasser
BODEN = """{
  gruen: ['farnpfad', '.'], moor: ['irrweg', '.'], stufen: ['terrassen', '.'], tief: ['tropfstein', '.'], kueste: ['fundhafen', '.'], heide: ['lerchenweg', '.'], frost: ['schneepass', '.'], sand: ['duenenweg', '.'], asche: ['schwefelweg', '.'], wiese: ['sg_platz', '.'],
  wasser: ['inselkette', '~'], moorwasser: ['schilfsee', '~'], wolke: ['windgrat', '~', 'spiegel'], lava: ['lavafurt', '~'], tiefwasser: ['unterfluss', '~'], oase: ['siebenbrunn', '~'], moos: ['mooshang', '.'], riff: ['ub_wiese', ':', 'blau']
}"""
JS = r"""async ([ORTE, BODEN, GUETE, was, nur]) => {
  // Fester Ausgangszustand, damit die Nummern der Bäume und Häuser immer dieselben sind
  T.neu(30); LEUTE.still = true; baueBaeume(); await KS.ladeBilder(); const A = { dateien: {}, orte: {}, zeug: {}, boden: {}, sagt: [] }, Q = eval('(' + ORTE + ')'), G = eval('(' + BODEN + ')'), LAND = KS.LAND, ALLES = Object.values(LAND).flatMap(e => [e, ...Object.values(e.beete || {})]);      // ALLES: Länder und ihre Beete
  const C = (w, h) => { const c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round(h); return c; }, fein = (c) => { const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; return x; };
  const raeume = async (k) => { try { bodenFrei(k); } catch (e) { } k.teile = null; await T.weiter(); };
  if (was.includes('orte')) for (const w of WELT) {
    const e = LAND[w.name]; if (!e) { A.sagt.push('Land ohne Eintrag in LAND: ' + w.name); continue; } if (nur.length && !nur.includes(e.datei)) continue;
    const L = biotopOrte(w), bogen = C(4 * 240, Math.ceil(L.length / 4) * 180), x = fein(bogen); A.orte[e.datei] = L.join(' ');
    for (let i = 0; i < L.length; i++) {
      const k = KARTEN[L[i]]; let q = Q[L[i]]; if (!q) { q = [k.w / 2, k.h / 2, Math.min(14, k.w)]; A.sagt.push('Kein Ausschnitt für ' + L[i] + ', es ist die Mitte der Karte.'); }
      const vw = Math.min(q[2], k.w) * 32, vh = Math.round(vw * .75), kx = Math.max(0, Math.min(k.w * 32 - vw, Math.round(q[0] * 32 - vw / 2))), ky = k.h * 32 < vh ? 0 : Math.max(0, Math.min(k.h * 32 - vh, Math.round(q[1] * 32 - vh / 2)));
      const m = C(vw, vh), y = m.getContext('2d'); y.imageSmoothingEnabled = false; y.fillStyle = '#081024'; y.fillRect(0, 0, vw, vh); zeichneKarte(y, k, kx, ky, vw, vh, 20, [], 0); x.drawImage(m, i % 4 * 240, Math.floor(i / 4) * 180, 240, 180); await raeume(k);
    } A.dateien[e.datei] = bogen.toDataURL('image/webp', GUETE.orte);
  }
  // Mehrere Bilder in einen Bogen legen, hohe zuerst
  const packe = (L, art) => { L.sort((a, b) => b[2] - a[2]); let x0 = 0, y0 = 0, h = 0; for (const e of L) { if (x0 + e[1] > 1024) { x0 = 0; y0 += h + 2; h = 0; } A[art][e[3]] = [x0, y0, e[1], e[2]]; x0 += e[1] + 2; h = Math.max(h, e[2]); } const c = C(1024, y0 + h), x = fein(c); for (const e of L) x.drawImage(e[0], ...A[art][e[3]]); A.dateien[art] = c.toDataURL('image/webp', GUETE[art]); };
  if (was.includes('zeug')) {                          // Bäume, Häuser, Schiff: „farnpfad0“ ist das erste der verschiedenen Dinge auf der Karte farnpfad
    const QUELLE = { korallen: () => UBMAL.landBaeume() };      // Bäume, die auf keiner Karte in fester Reihenfolge stehen
    const gross = new Set(Object.values(LAND).flatMap(e => e.w.map(q => q[0]))), alle = new Set([...gross, ...ALLES.flatMap(e => (e.b || []).concat(e.drin || [])), 'aschenstrand35']), je = {}, L = []; for (const k of alle) { let n = k.length - 1; while (/\d/.test(k[n - 1]) && !KARTEN[k.slice(0, n)]) n--; const id = k.slice(0, n); if (!KARTEN[id] && !QUELLE[id]) { A.sagt.push('Keine Karte zu ' + k); continue; } (je[id] = je[id] || []).push(+k.slice(n)); }
    for (const id in je) { const D = QUELLE[id] ? QUELLE[id]() : [...new Set(kartenTeile(KARTEN[id]).dinge.map(d => d.b).filter(b => b instanceof HTMLCanvasElement))]; for (const n of je[id]) { const b = D[n], k = id + n; if (!b) { A.sagt.push('Gibt es nicht: ' + k); continue; } const f = Math.min(1, (gross.has(k) ? 190 : 120) / b.height), c = C(b.width * f, b.height * f), x = fein(c); x.drawImage(b, 0, 0, c.width, c.height); L.push([c, c.width, c.height, k]);
        // Sieht das Bild noch aus wie im alten Bogen? Sonst hat sich auf der Karte die Reihenfolge geändert
        const alt = KS.teilBild(k); if (alt) { const p = C(24, 24), q = C(24, 24), P = fein(p), R = fein(q); P.drawImage(c, 0, 0, 24, 24); R.drawImage(alt, 0, 0, 24, 24); const a = P.getImageData(0, 0, 24, 24).data, d = R.getImageData(0, 0, 24, 24).data; let s = 0; for (let i = 0; i < a.length; i++) s += Math.abs(a[i] - d[i]) / a.length; if (s > 14) A.sagt.push('Sieht anders aus als bisher, bitte ansehen: ' + k); } } if (KARTEN[id]) await raeume(KARTEN[id]); }
    packe(L, 'zeug');
  }
  if (was.includes('boden')) {
    const L = [], N = 192; for (const n in G) {
      const [id, z, art] = G[n], k = KARTEN[id], b = kartenTeile(k).boden[0], a = b.getContext('2d').getImageData(0, 0, b.width, b.height).data, F = [], frei = (x, y) => { for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) if (!k.z[y + j] || k.z[y + j][x + i] !== z) return false; return true; };
      for (let y = 0; y < k.h; y++) for (let x = 0; x < k.w; x++) if (k.z[y][x] === z) { const m = [0, 0, 0]; let s = 0; for (let v = 0; v < 32; v++) for (let u = 0; u < 32; u++) { const p = ((y * 32 + v) * b.width + x * 32 + u) * 4; for (let e = 0; e < 3; e++) { m[e] += a[p + e] / 1024; s += a[p + e] * a[p + e] / 3072; } } F.push({ x, y, m, s: Math.sqrt(Math.max(0, s - (m[0] ** 2 + m[1] ** 2 + m[2] ** 2) / 3)), innen: frei(x, y) }); }
      const mitte = (L) => { const S = L.slice().sort((p, q) => p - q); return S[S.length >> 1]; }, M = [0, 1, 2].map(e => mitte(F.map(f => f.m[e]))), sm = mitte(F.map(f => f.s)); F.forEach(f => { f.w = Math.hypot(f.m[0] - M[0], f.m[1] - M[1], f.m[2] - M[2]) + Math.max(0, f.s - sm) * 3 + (f.innen ? 0 : 6); }); F.sort((p, q) => p.w - q.w);
      const c = C(N, N), x = c.getContext('2d'), da = new Map(F.map(f => [f.x + ',' + f.y, f]));
      if (art === 'spiegel') { let t = null; for (const f of F) { let s = 0; for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { const g = da.get((f.x + i) + ',' + (f.y + j)); s += g ? g.w + (g.innen ? 0 : 60) : 1e6; } if (!t || s < t[1]) t = [f, s]; } for (const [p, q] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { x.setTransform(p, 0, 0, q, p < 0 ? N : 0, q < 0 ? N : 0); x.drawImage(b, t[0].x * 32, t[0].y * 32, 96, 96, 0, 0, 96, 96); } }
      else {                                           // runde Flecken von ruhigen Stellen, über die Ränder hinweg gelegt: nahtlos und ohne sichtbares Raster
        const gut = F.slice(0, Math.max(6, Math.ceil(F.length * .22))), im = x.createImageData(N, N), d = im.data; for (let t = 0; t < 420; t++) {
          const f = gut[Math.floor(hashI(t, 1, 7) * gut.length)], R = 15, cx = f.x * 32 + 16, cy = f.y * 32 + 16, ox = Math.floor(hashI(t, 2, 7) * N), oy = Math.floor(hashI(t, 3, 7) * N), erst = t < 200;
          for (let v = -R; v <= R; v++) for (let u = -R; u <= R; u++) { const e = Math.hypot(u, v) / R; if (e > 1) continue; const p = ((cy + v) * b.width + cx + u) * 4, q = (((oy + v + N) % N) * N + (ox + u + N) % N) * 4, s = !d[q + 3] ? 1 : Math.min(1, (1 - e) * 2.4); for (let g = 0; g < 3; g++) d[q + g] = d[q + g] * (1 - s) + a[p + g] * s; d[q + 3] = 255; } }
        for (let i = 0; i < d.length; i += 4) if (!d[i + 3]) { d[i] = M[0]; d[i + 1] = M[1]; d[i + 2] = M[2]; d[i + 3] = 255; } x.putImageData(im, 0, 0); }
      if (art === 'blau') { x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'multiply'; x.fillStyle = 'rgb(112,188,250)'; x.fillRect(0, 0, N, N); }      // der Boden liegt unter Wasser
      L.push([c, n]); await raeume(k);
    }
    // Rundherum 8 Punkte vom gegenüberliegenden Rand: So drückt WebP keine Fuge in den Rand des Musters
    const Z = N + 16, c = C(4 * Z, Math.ceil(L.length / 4) * Z), x = c.getContext('2d'); L.forEach(([b, n], i) => { const ox = i % 4 * Z, oy = Math.floor(i / 4) * Z; x.save(); x.beginPath(); x.rect(ox, oy, Z, Z); x.clip(); for (const p of [-N, 0, N]) for (const q of [-N, 0, N]) x.drawImage(b, ox + 8 + p, oy + 8 + q); x.restore(); A.boden[n] = [ox + 8, oy + 8, N, N]; });
    A.dateien.boden = c.toDataURL('image/webp', GUETE.boden);
  } return A; }"""
PRUEFEN = r"""async () => { const da = await KS.ladeBilder(), B = KS.BOGEN, F = []; for (const id in KARTEN_ORTE) if (!KS.hatBild(id)) F.push('Ort ohne Bild: ' + id); for (const n in B.orte) for (const id of B.orte[n].split(' ')) if (!KARTEN_ORTE[id]) F.push('Bild ohne Ort: ' + id);
  for (const w of WELT) { const e = KS.LAND[w.name]; if (!e) { F.push('Land ohne Eintrag in LAND: ' + w.name); continue; } if (!B.orte[e.datei]) F.push('Land ohne Bogen: ' + w.name); for (const k of e.b.concat(e.w.map(q => q[0]))) if (!KS.teilBild(k)) F.push('Fehlt in zeug: ' + k); for (const k of [e.g, e.nass]) if (k && !KS.teilBild(k)) F.push('Fehlt in boden: ' + k);
    for (const id in e.beete || {}) { const q = e.beete[id]; if (KARTEN_ORTE[id] === undefined || biotopVon(id) !== w) F.push('Beet ohne Ort: ' + id); for (const k of (q.b || []).concat(q.drin || [])) if (!B.zeug[k]) F.push('Fehlt in zeug: ' + k); for (const k of [q.g, q.nass]) if (k && !B.boden[k]) F.push('Fehlt in boden: ' + k); } }
  const G = KS.bogenGroesse(); for (const n in B.orte) { const L = B.orte[n].split(' ').length; if (!G[n]) F.push('Datei fehlt: ' + n + '.webp'); else if (G[n][0] !== 960 || G[n][1] !== Math.ceil(L / 4) * 180) F.push('Bogen passt nicht zur Tabelle: ' + n); } return F; }"""
ZEIGEN = r"""async (n) => { const i = new Image(); i.src = 'grafik/karte/' + n + '.webp'; await i.decode(); const c = document.createElement('canvas'), B = KS.BOGEN; c.width = i.width; c.height = i.height; const x = c.getContext('2d'); x.fillStyle = '#8a8a98'; x.fillRect(0, 0, c.width, c.height); x.drawImage(i, 0, 0); x.font = '12px sans-serif'; x.lineWidth = 3;
  const t = (s, a, b) => { x.strokeStyle = '#000'; x.strokeText(s, a, b); x.fillStyle = '#fff'; x.fillText(s, a, b); }; if (B.orte[n]) B.orte[n].split(' ').forEach((id, k) => { t(id, k % 4 * 240 + 4, Math.floor(k / 4) * 180 + 14); x.strokeStyle = 'rgba(255,255,255,.7)'; x.lineWidth = 1; x.beginPath(); x.arc(k % 4 * 240 + 120, Math.floor(k / 4) * 180 + 90, 90, 0, 7); x.stroke(); x.lineWidth = 3; }); else for (const k in B[n]) t(k, B[n][k][0] + 2, B[n][k][1] + 12); return c.toDataURL('image/png'); }"""

def tabelle(neu):
    """setzt die Einträge aus neu in den Block zwischen BOGEN ANFANG und BOGEN ENDE"""
    q = open(WELT_JS, encoding='utf-8').read(); a, rest = q.split('// BOGEN ANFANG', 1); kopf, rest = rest.split('\n', 1); alt, e = rest.split('// BOGEN ENDE', 1)
    orte = dict(re.findall(r"^    (\w+): '([^']*)',$", alt, re.M)); orte.update(neu['orte']); T = {'zeug': None, 'boden': None}
    for art in T:
        m = re.search(r"^  " + art + r": \{.*?\n(.*?)^  \},$", alt, re.M | re.S); T[art] = m.group(1)
        if neu[art]:
            Z = []; z = ''
            for k, v in neu[art].items():
                t = '%s: [%s], ' % (k, ', '.join(map(str, v)))
                if len(z) + len(t) > 230: Z.append('    ' + z.rstrip()); z = ''
                z += t
            T[art] = '\n'.join(Z + ['    ' + z.rstrip()]) + '\n'
    b = 'const BOGEN = {\n  orte: {      // je Land ein Bogen, vier Bilder nebeneinander, jedes 240 x 180\n' + ''.join("    %s: '%s',\n" % p for p in orte.items()) + '  },\n  zeug: {      // Bäume, Häuser, Schiff in zeug.webp: x, y, Breite, Höhe\n' + T['zeug'] + '  },\n  boden: {     // nahtlose Böden in boden.webp\n' + T['boden'] + '  },\n};\n'
    open(WELT_JS, 'w', encoding='utf-8').write(a + '// BOGEN ANFANG' + kopf + '\n' + b + '// BOGEN ENDE' + e)

async def main():
    W = sys.argv[1:]; art = W[0] if W and W[0] in ('pruefen', 'zeigen') else ''; was = [w for w in W if w in GUETE]; nur = [w for w in W if w not in GUETE]
    helfer = open(ROOT + '/tools/schnelltest.py', encoding='utf-8').read().split('HELFER = r"""')[1].split('"""')[0]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=ARGS)
        async def seite():
            s = await b.new_page(); s.on('pageerror', lambda e: print('SEITENFEHLER', str(e)[:300])); await s.add_init_script("window.__ohneSchleife = true;"); await s.goto('file://' + ROOT + '/index.html'); await s.wait_for_timeout(500); await s.evaluate("typeof LANDBILD === 'undefined' ? 0 : LANDBILD.bereit().then(() => 0)"); await s.evaluate(helfer); return s
        s = await seite(); schlecht = []
        if art == 'zeigen':
            for n in sorted(f[:-5] for f in os.listdir(ZIEL) if f.endswith('.webp')): open(W[1] + '/' + n + '.png', 'wb').write(base64.b64decode((await s.evaluate(ZEIGEN, n)).split(',')[1]))
        elif not art:
            r = await s.evaluate(JS, [ORTE, BODEN, GUETE, was or list(GUETE), nur]); os.makedirs(ZIEL, exist_ok=True)
            for n, v in r['dateien'].items(): d = base64.b64decode(v.split(',')[1]); open(ZIEL + n + '.webp', 'wb').write(d); print('%-16s %7d Bytes' % (n, len(d)))
            tabelle(r); print('\n'.join(r['sagt'])); s = await seite()
        if art != 'zeigen': schlecht = await s.evaluate(PRUEFEN)
        await b.close()
    n = sum(os.path.getsize(ZIEL + f) for f in os.listdir(ZIEL)); print('Zusammen', n, 'Bytes, erlaubt sind', GRENZE)
    if n > GRENZE: schlecht.append('Die Bögen sind zusammen zu groß.')
    print('\n'.join(schlecht) if schlecht else 'Jeder Ort hat ein Bild, Tabelle und Dateien passen zusammen.'); sys.exit(1 if schlecht else 0)
if __name__ == '__main__': asyncio.run(main())
