# Misst im echten Bild, ob man alles sieht, was man ansprechen, aufheben oder betreten kann: Leute, Fundstücke, Briefe, Schilder, Aufgabendinge, Laternen, Türen.
# Jedes Ding wird dreimal gezeichnet: wie im Spiel, ganz ohne es, und ohne alles, was davor steht. Gezählt werden die Bildpunkte. Der Anteil sagt, wie viel vom Ding zu sehen ist.
# Gemessen wird bei Tag und bei Nacht, der schlechtere Wert zählt. Im ersten Durchgang liegen alle Aufgabendinge da und der Nebel im Moor steht noch dick
# (Irrweg schon frei, Moor noch nicht gerettet), im zweiten ist alles erlebt: dann kommen die Leute und Dinge dazu, die es erst später gibt.
# Hebt man etwas auf, setzt das Spiel die Karte neu zusammen. Danach muss alles stehen wie vorher. Wenn nicht, wird diese Karte so noch einmal gemessen (Zusatz: nach dem Umbau).
#
#   python3 tools/sichttest.py                 alle Karten, meldet alles unter der Hälfte
#   python3 tools/sichttest.py --teil 2/4      nur jede vierte Karte, zum Aufteilen auf mehrere Läufe
#   python3 tools/sichttest.py irrweg altried  nur diese Karten
#   --alles          jede Messung zeigen, nicht nur die schlechten
#   --bilder ORDNER  ein Ausschnitt zu jedem schlechten Ding (links wie im Spiel, rechts ohne das, was davor steht)
#   --json DATEI     alle Messungen als Datei
#
# Verdecken Bäume am Rand etwas, hilft FREIE_SICHT in js/08n_sicht.js. Steht ein Haus davor, muss das Ding umziehen.
# Wer etwas mit Absicht versteckt, trägt es in ABSICHT ein, mit dem Satz aus dem Spiel, der darauf hinweist. Dort stehen auch die Fälle, in denen das Verdeckende das Ding selbst ist.
import asyncio, sys, json, base64, os, pathlib
from playwright.async_api import async_playwright
ROOT = str(pathlib.Path(__file__).resolve().parent.parent)
GRENZE = 0.5
SELBST = 'das, was davor steht, ist das Ding selbst'
ABSICHT = {
    'liegeriese 33,12': 'Das Rauschen: in der Krone. (Die Krone ist das Ding)',
    'atem 13,7': SELBST, 'nesthof 5,16': SELBST, 'nesthof 10,16': SELBST, 'nesthof 8,17': SELBST, 'rueckgrat3 9,9': SELBST, 'haus_p 2,2': SELBST, 'haus_p 9,7': SELBST, 'hh_haus_i 1,10': SELBST, 'hh_haus_j 17,8': SELBST, 'hh_markthalle 11,7': SELBST, 'kaufhaus1 22,20': SELBST,
    'atem 7,9': 'die Stufen sieht man, nur der Rand liegt davor', 'rueckgrat3 13,3': 'der Höhlenmund ist gemalt und offen', 'stille 14,19': 'das gemalte Tor ist selbst der Ausgang',
    'hg_haus_e 2,2': 'der Riese wird eigens gemalt und füllt das halbe Zimmer', 'hohenfrost 16,38': 'Fiene rennt ihre Runde durch das Tor und steht nur beim Betreten kurz darin',
    'sg_tor 4,3': 'hinter dem Tresen steht Schlich auf genau diesem Feld, wer drückt, spricht mit ihm. Der Tresen davor ist ganz zu sehen',
    'knochental 7,5': 'liegt frei hinter dem Backenzahn, der Schädel darüber dunkelt es nur ab',  'knochental 12,4': 'Pauk steht in der Augenhöhle, der Schädel darüber ist durchsichtig und dunkelt nur ab',
    'grosswinden 12,16': 'gehört zu den Bienenkörben ein Feld darüber', 'grosswinden 15,16': 'gehört zu den Bienenkörben ein Feld darüber', 'grosswinden 29,33': 'gehört zum Krugstand, der bis zum Schirm frei steht', 'grosswinden 7,40': SELBST,
    'scheuchenfeld 17,16': 'Vogt, die Scheuche, bewacht die Tür und springt zur Seite, sobald alle Hähne zeigen',
    'tausendtor 23,6': 'das Haus sieht man, nur seine Tür liegt hinter dem Torbogen',
    # an der Rückseite einer Häuserzeile: gemeint sind die Dächer, vor denen man steht
    **{'grosswinden %d,41' % x: 'Eine niedrige Hecke. Dahinter Dächer.' for x in (8, 11, 27, 29)}, **{'tausendtor %d,41' % x: 'Das ist die Rückseite.' for x in range(5, 50)},
}
MESSER = r"""
window.SICHT = (() => {
  const B = 480, H = 320, S = { ohne: null, vorn: null, weg: null }, leer = new Map(); let seed = 1;
  const blank = (b) => { const s = b.width + 'x' + b.height; if (!leer.has(s)) { const c = document.createElement('canvas'); c.width = b.width; c.height = b.height; leer.set(s, c); } return leer.get(s); };
  // Wer etwas nur über eine Aufgabe oder die Geschichte bekommt, soll hier schon daliegen
  let alleDa = true; const altNeu = neuesExtra; neuesExtra = function (k, b, x, y, t, v, da) { return altNeu(k, b, x, y, t, v, alleDa || da); };
  LEUTE.alle = true; LEUTE.still = true; lied = () => {}; setzeWesen = () => {}; speichern = () => true;
  // Baumkronen am Rand entstehen erst beim Zeichnen. Wer davor steht, entscheidet die Zeile
  const altBaum = baumDing; let bauZeit = false; baumDing = function (x, y, t) { const o = altBaum(x, y, t); return !bauZeit && S.weg && S.weg.zeile <= y ? Object.assign({}, o, { b: blank(o.b), z: undefined }) : o; };
  const altKarte = zeichneKarte; zeichneKarte = function (X, k, kx, ky, vw, vh, nr, bew, dunkel, danach) {
    const figs = bew.slice(0, W.fig.length), rest = bew.slice(W.fig.length, -1), L = [];         // der letzte Eintrag ist die eigene Figur, sie steht hier nicht im Bild
    figs.forEach((e, i) => { if (S.ohne && S.ohne.fig === i) return; if (S.vorn && S.vorn.fig === i) e.y = 1e7; else if (S.weg && e.y > S.weg.y && !(S.weg.fig === i)) return; L.push(e); });
    rest.forEach((e, i) => { if (S.ohne && S.ohne.ding === i) return; if (S.vorn && S.vorn.ding === i) e.y = 1e7; else if (S.weg && e.y > S.weg.y) return; L.push(e); });
    bauZeit = true; const t = kartenTeile(k); bauZeit = false; const merk = [], um = (o, f) => { merk.push([o, Object.assign({}, o)]); f(o); };
    for (const o of t.dinge) { if (!o.b || !o.b.getContext) continue;     // große Stadthäuser malt das Spiel erst, wenn sie in Sicht kommen
      if (S.ohne && S.ohne.teile && S.ohne.teile.includes(o)) um(o, q => { q.x -= 99999; if (q.licht) q.licht = []; }); else if (S.vorn && S.vorn.teile && S.vorn.teile.includes(o)) um(o, q => { q.y = 1e7; }); else if (S.weg && o.y > S.weg.y && !(S.weg.teile || []).includes(o)) um(o, q => { q.b = blank(q.b); if (q.licht) q.licht = []; if (q.fenster) q.fenster = []; }); }
    try { altKarte(X, k, kx, ky, vw, vh, nr, L, dunkel, null); } finally { for (const [o, m] of merk) { for (const s in o) if (!(s in m)) delete o[s]; Object.assign(o, m); } }
  };
  const mal = (was) => { S.ohne = S.vorn = S.weg = null; Object.assign(S, was || {}); const R = Math.random; seed = 7; Math.random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; W.titelT = 0; W.zielT = 0; W.fade = 0; W.geweih = 0; W.raschelT = 0; W.blickY = undefined; bildNr = 1200; try { zeichneWelt(); } finally { Math.random = R; S.ohne = S.vorn = S.weg = null; } return ctx.getImageData(0, 0, B, H).data; };
  const zaehl = (a, b, r, grenze, maske) => { let n = 0; const [x0, y0, x1, y1] = r; const M = maske ? null : new Uint8Array(B * H); for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const q = y * B + x, i = q * 4; if (maske && !maske[q]) continue; if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > grenze) { n++; if (M) M[q] = 1; } } return [n, M]; };
  const kasten2 = (x, y, w, h, kx, ky) => [Math.max(0, Math.floor(x - kx)), Math.max(0, Math.floor(y - ky)), Math.min(B, Math.ceil(x + w - kx)), Math.min(H, Math.ceil(y + h - ky))];
  function platz(k, x, y) {                          // da, wo man steht, wenn man es anspricht: am liebsten davor
    for (const [a, b] of [[0, 1], [-1, 0], [1, 0], [0, -1], [0, 2], [-2, 0], [2, 0], [0, -2]]) if (frei(x + a, y + b)) return [x + a, y + b]; for (let r = 3; r < 8; r++) for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (frei(x + a, y + b)) return [x + a, y + b]; return [x, y];
  }
  const kamera = (k) => { const s = W.s, bw = k.w * K2, bh = k.h * K2; return [bw <= 480 ? -Math.floor((480 - bw) / 2) : Math.round(Math.max(0, Math.min(bw - 480, s.px * 2 + 16 - 240))), (bh <= 320 ? -Math.floor((320 - bh) / 2) : Math.round(Math.max(0, Math.min(bh - 320, s.py * 2 + 16 - 160)))) - (k.kamera || 0)]; };
  function stand(lauf) {                             // 0: mitten in allen Aufgaben, 1: alles erlebt, was es an Flaggen gibt
    UI.length = 0; K = null; sperre = 0; modus = 'welt'; SP = neuerStand('Test'); Object.assign(SP.flags, { intro: 1, beben: 1, starter: 'Zündel', irrweg_frei: 1 }); alleDa = !lauf; SP.zeit = 400; SP.team = [];
    if (lauf) for (const f of SICHT.flaggen) if (!/^(k_|s_|fund_)/.test(f)) SP.flags[f] = 1; for (const q of AUFGABEN) SP.flags['q_' + q.id] = lauf ? 2 : 1;
    if (!lauf) for (const id in KARTEN) for (const f of KARTEN[id].figuren || []) if (f.nurAb) SP.flags[f.nurAb] = SP.flags[f.nurAb] || 0;
  }
  function dingeAuf(k, lauf) {                         // alles, was man auf dieser Karte ansprechen, aufheben oder betreten kann
    const L = [], T = kartenTeile(k).dinge, nah = (x, y) => T.filter(o => !o.baum && !o.stanze && o.b && o.b.width <= 200 && Math.abs(o.x + o.b.width / 2 - (x * K2 + 16)) <= 12 && Math.abs(o.t + o.b.height - (y + 1) * K2) <= 14 && !(o.b.width < 34 && o.y < y * K2));
    W.fig.forEach((f, i) => L.push({ art: 'Figur', name: f.name || (f.kampf && f.kampf.name) || f.id, x: f.x, y: f.y, fig: i, id: 'f' + f.id }));
    let n = -1; for (const d of W.dinge || []) { const b = d.male ? d.male(d) : d.bild; if (!b) continue; n++; if (d.flach || d.ubBlase || b.width > 220) continue;      /* die Luftblase um die Leute spricht niemand an */ L.push({ art: 'Ding', name: Object.keys(d).filter(q => !['x', 'y', 'px', 'py', 'hoch', 'tief', 'male', 'bild'].includes(q)).join(' '), x: Math.round(d.px / TS), y: Math.round(d.py / TS), ding: n, id: 'w' + n }); }
    const stelle = (art, name, x, y) => { const id = x + ',' + y; if (L.some(o => o.id === id)) return; L.push({ art, name, x, y, teile: nah(x, y), id }); };
    for (const it of k.items || []) stelle('Fund', it.flag, it.x, it.y); for (const b of k.briefe || []) stelle('Brief', 'Brief ' + b.nr, b.x, b.y); for (const s in k.schilder || {}) stelle('Schild', String(k.schilder[s]).slice(0, 30), ...s.split(',').map(Number));
    for (const e of k.extras || []) { const t = (k.taten || {})[e.x + ',' + e.y]; if (t) stelle('Tat', e.bild + ' / ' + t, e.x, e.y); }
    for (const [p, b] of W.beete || []) { const [x, y] = p.split(',').map(Number), auf = [(k.taten || {})[p], (k.items || []).some(i => i.x === x && i.y === y) && 'Fund', (k.briefe || []).some(i => i.x === x && i.y === y) && 'Brief', (k.schilder || {})[p] && 'Schild', figurBei(x, y) && 'Figur'].filter(Boolean); if (auf.length) L.push({ art: 'Doppelt', name: 'Beet liegt auf: ' + auf.join(', '), x, y, id: 'b' + p }); }
    const G = {}; for (const p in k.taten || {}) { const [x, y] = p.split(',').map(Number); if (x < 0 || y < 0 || x >= k.w || y >= k.h || L.some(o => o.id === p)) continue; (G[k.taten[p]] = G[k.taten[p]] || []).push([x, y]); }
    for (const t in G) stelleGruppe(L, t, G[t], nah);
    const A = {}; for (const t of k.tore || []) { if (k.z[t[1]][t[0]] === 'D') stelle('Tür', 'nach ' + t[2], t[0], t[1]); else (A['nach ' + t[2]] = A['nach ' + t[2]] || []).push([t[0], t[1]]); }
    for (const t in A) stelleGruppe(L, t, A[t], () => [], 'Ausgang');
    for (const w of k.wege || []) stelle('Wegkunst', w.art || w.kunst || 'weg', w.x, w.y);
    return L;
  }
  function stelleGruppe(L, tat, P, nah, art) {              // mehrere Felder mit derselben Tat nebeneinander sind ein Ding
    const offen = P.slice(); while (offen.length) { const g = [offen.shift()]; for (let i = 0; i < g.length; i++) for (let j = offen.length - 1; j >= 0; j--) if (Math.abs(offen[j][0] - g[i][0]) + Math.abs(offen[j][1] - g[i][1]) === 1) g.push(...offen.splice(j, 1)); const m = g.map(p => p.join()).sort()[0]; g.sort((a, b) => b[1] - a[1] || a[0] - b[0]); const u = g.filter(p => p[1] === g[0][1]), [x, y] = u[u.length >> 1], T = g.length === 1 ? nah(x, y) : []; L.push({ art: art || 'Tat', name: tat, x, y, felder: g, teile: T, id: m }); }
  }
  function miss(o, k) {
    const [sx, sy] = platz(k, o.x, o.y), s = W.s; Object.assign(s, { x: sx, y: sy, px: sx * TS, py: sy * TS, dir: 0, geht: 0 }); if (W.partner) Object.assign(W.partner, { x: sx, y: sy, px: sx * TS, py: sy * TS });
    const [kx, ky] = kamera(k), aus = { von: [sx, sy], anteil: {} }, wo = {}; let selbst = false, r;
    if (o.fig !== undefined) { wo.fig = o.fig; const f = W.fig[o.fig]; r = kasten2(f.px * 2 - 10, f.py * 2 - 26, 52, 60, kx, ky); selbst = true; } else if (o.ding !== undefined) { wo.ding = o.ding; r = [0, 0, B, H]; selbst = true; } else if (o.teile && o.teile.length && !o.teile.every(q => q.imBild)) {      /* imBild: steht auch im Raumbild darunter und lässt sich nicht wegnehmen */ wo.teile = o.teile.filter(q => !q.imBild); selbst = true; r = kasten2(Math.min(...o.teile.map(q => q.x)) - 2, Math.min(...o.teile.map(q => q.t)) - 2, Math.max(...o.teile.map(q => q.x + q.b.width)) - Math.min(...o.teile.map(q => q.x)) + 4, Math.max(...o.teile.map(q => q.t + q.b.height)) - Math.min(...o.teile.map(q => q.t)) + 4, kx, ky); }
    mal(); const zeiten = k.innen ? [['tag', 400]] : [['tag', 400], ['nacht', 1920]];
    if (selbst) { SP.zeit = 400; const a = mal({ ohne: wo }), a2 = mal({ ohne: wo }), v = mal({ vorn: wo }), rausch = zaehl(a, a2, r, 6)[0], [voll, M] = zaehl(v, a, r, 24); aus.voll = voll; aus.rausch = rausch; if (voll < 12) selbst = false; else for (const [n, z] of zeiten) { SP.zeit = z; const mit = mal(), ohne = mal({ ohne: wo }); aus.anteil[n] = +(zaehl(mit, ohne, r, n === 'tag' ? 24 : 12, M)[0] / voll).toFixed(2); } }
    if (!selbst) {                                      // ins Bild gemalt: dann zählt, wie viel vom Feld hinter etwas anderem verschwindet
      const F = o.felder || [[o.x, o.y]]; let best = 0; aus.gemalt = 1; for (const [n, z] of zeiten.slice(0, 1)) { SP.zeit = z; const mit = mal(); for (const [x, y] of F) { const q = kasten2(x * K2, y * K2, 32, 32, kx, ky), g = (q[2] - q[0]) * (q[3] - q[1]); if (g < 400) continue; const nackt = mal({ weg: { y: (y + 1) * K2 + 3, zeile: y, teile: o.teile } }); best = Math.max(best, 1 - zaehl(mit, nackt, q, 24)[0] / g); if (best > 0.95) break; } aus.anteil[n] = +best.toFixed(2); } }
    aus.min = Math.min(...Object.values(aus.anteil)); aus.kasten = r || kasten2(o.x * K2, o.y * K2, 32, 32, kx, ky); aus.wo = wo; return aus;
  }
  function bild(o, k, aus) { const [a, b, c, d] = aus.kasten, mx = Math.max(90, Math.min(B - 90, (a + c) >> 1)), my = Math.max(80, Math.min(H - 80, (b + d) >> 1)), C = document.createElement('canvas'); C.width = 726; C.height = 320; const X = C.getContext('2d'); X.imageSmoothingEnabled = false; SP.zeit = 400; mal(); X.drawImage(cv, mx - 90, my - 80, 180, 160, 0, 0, 360, 320); mal(aus.gemalt ? { weg: { y: (o.y + 1) * K2 + 3, zeile: o.y } } : { vorn: aus.wo }); X.drawImage(cv, mx - 90, my - 80, 180, 160, 366, 0, 360, 320); X.strokeStyle = '#ff2a6a'; X.lineWidth = 2; for (const u of [0, 366]) X.strokeRect(u + (a - mx + 90) * 2, (b - my + 80) * 2, (c - a) * 2, (d - b) * 2); return C.toDataURL('image/png').split(',')[1]; }
  return { flaggen: [], geaendert: [], fertig() { SC = 2; cv.width = B; cv.height = H; ctx = cv.getContext('2d', { willReadFrequently: true }); ctx.imageSmoothingEnabled = false; },
    umbau(k) {                                         // wie nach dem Aufheben: neu zusammensetzen und vergleichen, was wo steht
      const liste = () => { const t = kartenTeile(k); return t.dinge.map(o => [o.x, o.t, o.y].map(Math.round).join()).concat((t.kaesten || []).map(q => 'Haus ' + [q.l, q.t, q.r, q.b].map(Math.round).join())).sort(); };
      k.teile = null; k.neu = false; const a = liste(); k.neu = true; const b = liste(), A = new Set(a), B = new Set(b); return a.filter(q => !B.has(q)).length + b.filter(q => !A.has(q)).length + Math.abs(a.length - b.length); },
    async karte(id, lauf, grenze, bilder, schon) {
      stand(lauf); const k = KARTEN[id], T = (k.tore || [])[0], [x, y] = T ? sichererStart(k) : [1, 1]; ladeKarte(id, x, y, 0); W.lid = 0; W.wesen = []; for (const f of W.fig) f.ruf = 0; mal(); const aus = [], alle = () => { for (const o of dingeAuf(k, lauf)) { const m = id + ' ' + o.id + neu; if (schon[m]) continue; schon[m] = 1; const a = o.art === 'Doppelt' ? { von: [o.x, o.y], anteil: {}, min: 0, gemalt: 1, kasten: [0, 0, 9, 9] } : miss(o, k), e = { karte: id, art: o.art, name: o.name + neu, x: o.x, y: o.y, von: a.von, anteil: a.anteil, min: a.min, gemalt: a.gemalt || 0, voll: a.voll || 0, lauf }; if (bilder && a.min < grenze) e.bild = bild(o, k, a); aus.push(e); } }; let neu = ''; alle(); if (SICHT.umbau(k)) { neu = ' (nach dem Umbau)'; SICHT.geaendert.push(id); alle(); }
      return aus; } };
  function sichererStart(k) { for (let y = 0; y < k.h; y++) for (let x = 0; x < k.w; x++) if (!FEST.includes(k.z[y][x]) && k.z[y][x] !== 'L' && !(k.tore || []).some(t => t[0] === x && t[1] === y)) return [x, y]; return [1, 1]; }
})(); SICHT.fertig(); 0;
"""
async def main():
    arg = sys.argv[1:]; alles = '--alles' in arg; opt = lambda n: arg[arg.index(n) + 1] if n in arg else None
    teil, ordner, datei = opt('--teil'), opt('--bilder'), opt('--json'); wahl = [a for i, a in enumerate(arg) if not a.startswith('--') and not (i and arg[i - 1] in ('--teil', '--bilder', '--json'))]
    import re, glob; flaggen = sorted({m for f in glob.glob(ROOT + '/js/*.js') for m in re.findall(r"(?:fl\('|SP\.flags\.)([a-zA-Z_][\w]*)", open(f, encoding='utf8').read())})
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--disable-background-networking', '--disable-component-update', '--disable-sync', '--no-first-run', '--allow-file-access-from-files'])
        pg = await b.new_page(viewport={'width': 480, 'height': 344}); fehler = []; pg.on('pageerror', lambda e: fehler.append(str(e)[:300])); pg.on('console', lambda m: fehler.append(m.text[:300]) if m.type == 'error' else None)
        await pg.add_init_script('window.__ohneSchleife = true;'); await pg.goto('file://' + ROOT + '/index.html'); await pg.wait_for_timeout(400); await pg.evaluate("typeof LANDBILD === 'undefined' ? 0 : LANDBILD.bereit().then(() => 0)"); await pg.evaluate(MESSER); await pg.evaluate('(f) => { SICHT.flaggen = f; }', flaggen)
        ids = await pg.evaluate('Object.keys(KARTEN)'); falsch = [w for w in wahl if w not in ids]
        if falsch: print('Diese Karten gibt es nicht: ' + ', '.join(falsch)); sys.exit(2)
        if wahl: ids = wahl
        if teil: n, m = map(int, teil.split('/')); ids = ids[n - 1::m]
        L = []
        for id in ids:
            schon = {}; await pg.evaluate('(id) => typeof RAUMBILD !== "undefined" && RAUMBILD.laender[id] ? RAUMBILD.bereit([id]).then(() => 0) : 0', id)      # gemalte Innenräume laden erst bei Bedarf
            for lauf in (0, 1):
                try: r = await asyncio.wait_for(pg.evaluate('async ([id, l, g, b, s]) => { const e = await SICHT.karte(id, l, g, b, s); return [e, s]; }', [id, lauf, GRENZE, bool(ordner), schon]), 600)
                except Exception as e: fehler.append(id + ' ' + str(lauf) + ': ' + str(e)[:300]); continue
                L += r[0]; schon = r[1]
        umgebaut = sorted(set(await pg.evaluate('SICHT.geaendert'))); schlecht = 0
        for e in L:
            grund = ABSICHT.get('%s %d,%d' % (e['karte'], e['x'], e['y'])); mies = e['min'] < GRENZE; schlecht += mies and not grund
            if e.get('bild'): os.makedirs(ordner, exist_ok=True); open('%s/%s_%d_%d_%s.png' % (ordner, e['karte'], e['x'], e['y'], e['art']), 'wb').write(base64.b64decode(e.pop('bild')))
            if mies or alles: print('%s %3d%%  %-16s %-8s %s,%s  %s  %s%s%s' % (('ABS ' if grund else 'FEHL') if mies else 'ok  ', round(e['min'] * 100), e['karte'], e['art'], e['x'], e['y'], str(e['name'])[:44], json.dumps(e['anteil']), ' (ins Bild gemalt)' if e['gemalt'] else '', ' Hinweis im Spiel: ' + grund if grund and mies else ''))
        if datei: json.dump(L, open(datei, 'w'), ensure_ascii=False)
        for f in fehler[:10]: print('FEHLER ' + f)
        if umgebaut: print('Nach dem Aufheben steht hier etwas anders als vorher: ' + ', '.join(umgebaut))
        print('%d Karten, %d Dinge gemessen, %d zu weniger als %d %% zu sehen' % (len(ids), len(L), schlecht, GRENZE * 100)); await b.close(); sys.exit(1 if schlecht or fehler or umgebaut else 0)
if __name__ == '__main__': asyncio.run(main())
