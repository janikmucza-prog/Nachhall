# Fingertest: prueft die Steuerung mit dem Finger (wischen, weit wischen, wenden, tippen, Menue) mit echten Beruehrungen
# auf nachgestellten Geraeten und macht von jedem Geraet ein Bild der Aufteilung.
# Danach Karte und Aufgaben auf Handys und iPads, hoch und quer, mit und ohne Kreuz: kein Knopf liegt auf der Karte, jede Tippfläche trifft sich selbst,
# Land, Ort, Weg, Aufgabe, Schieben mit Schwung, Drehen und Schließen mit echten Tipps, dazu Kreuz, A, B und Menü auf dem Bildschirm.
# Auf Tablets (Kante ab 500) füllt das Spielbild den ganzen Schirm und die Tasten schweben halb durchsichtig in den unteren Ecken: dort gelten dafür eigene, genauso strenge Erwartungen.
# Ebenso das Menü als Lager: jede Seite, nichts verdeckt, erster Tipp wählt und der Knopf benutzt, Zurück, X, Schieben, Drehen.
# Aufruf: python3 tools/fingertest.py [--bild] [--karte] [--lager]   (--karte, --lager: nur dieser Teil)
import asyncio, os, sys, json
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ARGS = ['--no-sandbox', '--disable-background-networking', '--disable-component-update', '--disable-sync', '--no-first-run', '--allow-file-access-from-files']
GERAETE = [('ipad_quer', 1024, 768), ('ipad11_quer', 1180, 820), ('ipad_hoch', 768, 1024), ('ipad11_hoch', 820, 1180), ('ipad_geteilt', 590, 820), ('handy_hoch', 390, 844), ('handy_quer', 844, 390)]
HELFER = r"""
window.T = {
  fehler: [],
  weiter() { return new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = () => r(); c.port2.postMessage(0); }); },
  async bilder(n) { for (let i = 0; i < n; i++) { try { bild(); } catch (e) { T.fehler.push(String(e && e.stack || e).slice(0, 400)); } await T.weiter(); } },
  neu() { LEUTE.still = true; UI.length = 0; K = null; SP = neuerStand('Test'); SP.flags.intro = 1; SP.flags.starter = 'Zündel'; SP.flags.boKampf = 1; SP.team = [neueKreatur(wesenNr('Zündel'), 15)]; gib('siegel', 5); gib('silbersiegel', 5); modus = 'welt'; ladeKarte('wurzelheim', 8, 12, 0); },
  // eine freie Bahn suchen: n Felder in einer Reihe, kein hohes Gras, kein Tor, niemand im Weg
  bahn(n) { const k = W.karte, tor = (x, y) => (k.tore || []).some(t => t[0] === x && t[1] === y);
    for (let y = 1; y < k.h - 1; y++) for (let x = 1; x + n < k.w - 1; x++) { let ok = true; for (let i = 0; i < n && ok; i++) ok = frei(x + i, y) && '.=:*'.includes(kachel(x + i, y)) && !tor(x + i, y); if (ok && [0, 1, 2].every(i => frei(x + i, y - 1)) && frei(x, y - 2) && '.=:*'.includes(kachel(x, y - 1))) return { x, y }; }
    return null; },
  lage() { const r = cv.getBoundingClientRect(), q = (id) => { const e = document.getElementById(id), b = e.getBoundingClientRect(); return getComputedStyle(e).display === 'none' || b.width === 0 ? null : [Math.round(b.left), Math.round(b.top), Math.round(b.right), Math.round(b.bottom)]; };
    return { bild: [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)], kreuz: getComputedStyle(document.querySelector('.kreuz')).display !== 'none', a: q('ta'), b: q('tb'), m: q('tm'), hinweis: q('hinweis'), fenster: [innerWidth, innerHeight] }; },
  // Tablet: Was stimmt an der bildschirmfüllenden Aufteilung nicht? Das Bild reicht über alle vier Ränder (höchstens 12 Punkte), jeder Bildpunkt trifft genau die Schirmpunkte, kein Knopf ragt hinaus, liegt auf einem anderen oder in der Mitte, alle sind durchscheinend
  voll() { const L = [], r = cv.getBoundingClientRect(), d = devicePixelRatio, w = innerWidth, h = innerHeight, k = [...document.querySelectorAll('#steuer .t')].filter(e => e.getBoundingClientRect().width), R = k.map(e => e.getBoundingClientRect());
    if (!document.body.classList.contains('voll') || !BILD.voll) L.push('nicht bildschirmfüllend'); for (const [n, v] of [['links', -r.left], ['oben', -r.top], ['rechts', r.right - w], ['unten', r.bottom - h]]) if (v < 0 || v > 12) L.push(n + ' steht das Bild ' + v + ' über');
    if (Math.abs(r.width * d - cv.width) > 0.01 || Math.abs(r.height * d - cv.height) > 0.01) L.push('unscharf oder verzerrt'); if (SC % 2 || cv.width !== BILD.b * SC / 2 || cv.height !== BILD.h * SC / 2) L.push('krumme Bildgröße');
    if (32 * SC / 2 / d < 42) L.push('Felder zu klein: ' + 32 * SC / 2 / d); const stil = getComputedStyle(cv); if (parseFloat(stil.borderTopLeftRadius) || stil.boxShadow !== 'none') L.push('Rahmen');
    k.forEach((e, i) => { const q = R[i], n = e.dataset.t, kreuz = e.closest('.kreuz'), o = Math.min(+getComputedStyle(e).opacity, kreuz ? 0.65 : 1); if (q.left < 0 || q.top < 0 || q.right > w || q.bottom > h) L.push(n + ' ragt hinaus'); if (o > 0.7) L.push(n + ' ist nicht durchscheinend'); if (Math.min(q.width, q.height) < 44) L.push(n + ' ist zu klein'); if (q.top < h * 0.6) L.push(n + ' steht zu hoch');
      if (document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2) !== e) L.push(n + ' verdeckt'); if (q.left < w * 0.55 && q.right > w * 0.45) L.push(n + ' steht in der Mitte'); R.forEach((p, j) => { if (j > i && p.left < q.right - 1 && p.right > q.left + 1 && p.top < q.bottom - 1 && p.bottom > q.top + 1) L.push(n + ' auf ' + k[j].dataset.t); }); });
    return L; },
  // Das Fensterblatt (240 mal 160) auf dem Schirm: Liegt es ganz im Bild und unter keinem Knopf?
  blatt(y0) { const r = cv.getBoundingClientRect(), g = r.width / BILD.gb, [x, y] = BILD.ecke(), q = [r.left + x * g, r.top + (y + (y0 || 0)) * g, r.left + (x + 240) * g, r.top + (y + 160) * g], L = []; if (q[0] < 0 || q[1] < 0 || q[2] > innerWidth || q[3] > innerHeight) L.push('ragt hinaus');
    for (const e of document.querySelectorAll('#steuer .t')) { const b = e.getBoundingClientRect(); if (b.width && b.left < q[2] && b.right > q[0] && b.top < q[3] && b.bottom > q[1]) L.push('unter ' + e.dataset.t); } if (240 * g < 480 && 240 * g < innerWidth * 0.8) L.push('zu schmal'); return L; },
};
const origErr = console.error; console.error = function () { T.fehler.push([].map.call(arguments, a => String(a && a.stack || a)).join(' ').slice(0, 500)); origErr.apply(console, arguments); };
0;
"""

KLEIN = [(568, 320), (640, 360), (667, 375), (736, 414), (740, 360), (800, 360), (844, 390), (932, 430), (360, 640), (390, 844), (430, 932), (1180, 820), (820, 1180), (1024, 768), (768, 1024)]
# Liegt etwas übereinander? Jede sichtbare Tippfläche muss die Karte treffen und sich selbst, jeder Knopf auf dem Bildschirm sich selbst und neben allen Feldern liegen
LAGE = """() => { const L = [], F = KS.flaeche.getBoundingClientRect(), s = KS.stand(), k = [...document.querySelectorAll('#steuer .t')].map(e => [e.dataset.t, e, e.getBoundingClientRect()]).filter(q => q[2].width && mitKreuz), U = KS.U, sicht = (t) => { const f = s.felder.find(q => q.name === t.feld), x = t.x + t.w / 2, y = t.y + t.h / 2; return !f.roll || (x > f.x + 4 && y > f.y + 4 && x < f.x + f.w - 4 && y < f.y + f.h - 4); };
  const n0 = KS.wo('knopf:zu'), z0 = s.treffer.find(t => t.id === 'knopf:zu'), ox = n0[0] - (z0.x + z0.w / 2) * U, oy = n0[1] - (z0.y + z0.h / 2) * U;
  for (const t of s.treffer) if (sicht(t) && !['zettel', 'schleier', 'meldung'].includes(t.id)) { const p = KS.wo(t.id); if (document.elementFromPoint(...p) !== KS.flaeche) L.push(t.id + ' verdeckt'); if (KS.trifft(t.id) !== t.id) { const f = s.felder.find(q => q.name === t.feld), r0 = f.roll; if (r0) { KS.zeige(f.name, t.x - f.x + r0[0], t.y - f.y + r0[1] - 50, t.w, Math.min(t.h, 60) + 50); KS.male(); } if (KS.trifft(t.id) !== t.id && !String(KS.trifft(t.id)).startsWith(t.id + ':')) L.push(t.id + ' trifft ' + KS.trifft(t.id)); if (r0) { KS.zeige(f.name, r0[0] + 8, r0[1] + 8, f.w - 16, f.h - 16); KS.male(); } } }      // unter einem festen Knopf: lässt es sich darunter hervorschieben?
  for (const [n, e, r] of k) { if (document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) !== e) L.push('Knopf ' + n + ' verdeckt'); if (r.left < 0 || r.top < 0 || r.right > innerWidth + .5 || r.bottom > innerHeight + .5) L.push('Knopf ' + n + ' ragt hinaus');
    for (const f of s.felder) if (!/^(reiter|lg_lager)$|:reiter$/.test(f.name) && r.left < ox + (f.x + f.w) * U && r.right > ox + f.x * U && r.top < oy + (f.y + f.h) * U && r.bottom > oy + f.y * U) L.push('Knopf ' + n + ' auf ' + f.name);
    for (const t of s.treffer) if (/^(reiter|lg_lager)$|:reiter$/.test(t.feld) && r.left < ox + (t.x + t.w) * U && r.right > ox + t.x * U && r.top < oy + (t.y + t.h) * U && r.bottom > oy + t.y * U) L.push('Knopf ' + n + ' auf ' + t.id); }
  if (k.length) L.push('Knöpfe: ' + k.length); if (F.left || F.top || F.right !== innerWidth || F.bottom !== innerHeight) L.push('Karte füllt den Schirm nicht'); return { n: s.treffer.length, k: k.length, L }; }"""
# Mit --nur=390x844,844x390 läuft nur ein Teil der Größen, mit --kreuz oder --ohne nur eine Hälfte
def groessen(L): nur = next((a[6:].split(',') for a in sys.argv if a.startswith('--nur=')), None); return [g for g in L if not nur or '%dx%d' % g in nur]
def haelften(): return [k for k in (True, False) if ('--kreuz' not in sys.argv or k) and ('--ohne' not in sys.argv or not k)]
async def karte(b, melde, bild):
    for w, h in groessen(KLEIN):
        for kreuz in haelften():
            name = 'Karte %dx%d %s' % (w, h, 'mit Kreuz' if kreuz else 'ohne Kreuz'); breit = min(w, h) >= 600
            cx = await b.new_context(viewport={'width': w, 'height': h}, has_touch=True, is_mobile=True, device_scale_factor=2)
            pg = await cx.new_page(); fehler = []; pg.on('pageerror', lambda e: fehler.append(str(e)[:300])); cdp = await cx.new_cdp_session(pg)
            await pg.add_init_script("window.__ohneSchleife = true;"); await pg.goto('file://' + ROOT + '/index.html'); await pg.wait_for_timeout(400); await pg.evaluate(HELFER)
            await pg.evaluate("(async () => { setzeKreuz(%s); T.neu(); SP.besucht = Object.fromEntries(Object.keys(KARTEN_ORTE).map(id => [id, 1])); AUFGABEN.slice(0, 30).forEach((q, i) => { SP.flags['q_' + q.id] = i < 20 ? 1 : 2; }); await T.bilder(3); window.vorher = JSON.stringify([T.lage().bild, W.s.x, W.s.y, W.karte.id]); ereignis(kartenMenue); await KS.bereit; await T.bilder(3); })()" % ('true' if kreuz else 'false'))
            st = lambda: pg.evaluate("KS.offen ? (({ seite, land, ort, auf, teil, info, fokus, tasten, format }) => ({ seite, land, ort, auf, teil, info, fokus, tasten, format }))(KS.stand()) : { zu: UI.length }")
            async def tipp(id, n=1):      # n = 2: zweimal schnell auf dieselbe Stelle des Schirms
                p = await pg.evaluate("(id) => { const s = KS.stand(), t = s.treffer.find(q => q.id === id), f = t && s.felder.find(q => q.name === t.feld); if (f && f.roll) { KS.zeige(f.name, t.x - f.x + f.roll[0], t.y - f.y + f.roll[1], t.w, Math.min(t.h, f.h - 20)); KS.male(); } return KS.wo(id); }", id)
                if not p: melde(False, name + ' Tippfläche fehlt', id); return
                for _ in range(n): await pg.touchscreen.tap(*p); await pg.evaluate("T.bilder(3)")
            async def druecke(t, n=1):
                for _ in range(n): await pg.keyboard.press({'right': 'ArrowRight', 'left': 'ArrowLeft', 'up': 'ArrowUp', 'down': 'ArrowDown', 'a': 'Enter', 'b': 'Escape', 'm': 'm'}[t]); await pg.evaluate("T.bilder(3)")
            async def wisch(x, y0, y1):
                await cdp.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': x, 'y': y0}]})
                for i in range(1, 7): await cdp.send('Input.dispatchTouchEvent', {'type': 'touchMove', 'touchPoints': [{'x': x, 'y': y0 + (y1 - y0) * i / 6}]}); await pg.wait_for_timeout(12); await pg.evaluate("T.bilder(1)")
                await cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []}); r = await rolle(); await pg.evaluate("T.bilder(40)"); return [r, await rolle()]
            rolle = lambda: pg.evaluate("Math.round(KS.stand().felder.find(f => f.name === 'liste').roll[1])")
            schlecht = {}
            async def lage(wo):
                q = await pg.evaluate(LAGE)
                if q['L']: schlecht[wo] = q['L'][:5]
                if bild: await pg.screenshot(path=ROOT + '/shots/karte_%dx%d%s_%s.png' % (w, h, '' if kreuz else '_ohne', wo))
            # 1. Welt, jedes Land, ein Ort, Aufgaben: nichts verdeckt
            await lage('welt')
            for land in await pg.evaluate("KS.laender().map(w => w.name)"):
                await pg.evaluate("(l) => { KS.oeffneLand(l); KS.male(); }", land); q = await pg.evaluate(LAGE)
                if q['L']: schlecht[land] = q['L'][:5]
            await pg.evaluate("KS.oeffneLand(null); KS.male()")
            # 2. Mit dem Finger: Land, Ort, Weg, Was gibt es hier und zurück zur Welt
            await tipp('land:Grünwirr'); a = await st(); await tipp('ort:lianenfurt'); c = await st(); await tipp('knopf:weg'); weg = await pg.evaluate("SP.wegziel"); await tipp('knopf:weg'); aus = await pg.evaluate("SP.wegziel"); await lage('land')
            await tipp('knopf:info'); d = await st(); await lage('info'); await tipp('knopf:zurueck'); e = await st(); await tipp('knopf:welt'); f = await st()
            melde(a['land'] == 'Grünwirr' and c['ort'] == 'lianenfurt' and weg == 'lianenfurt' and not aus and d['info'] and not e['info'] and f['land'] is None, name + ' Land, Ort, Weg und zurück', [a, c, weg, aus, d['info'], f])
            # 3. Aufgaben: Reiter, aufklappen, schieben, ohne dass der Schub etwas antippt
            if not breit: await tipp('reiter:aufgaben')
            await lage('aufgaben'); erste = await pg.evaluate("KS.stand().treffer.find(t => /^aufgabe:[^:]+$/.test(t.id)).id"); await tipp(erste, 2); a = await st(); await lage('auf'); await pg.wait_for_timeout(420); await tipp(erste); c = await st()
            x, y0, y1 = await pg.evaluate("(() => { const f = KS.stand().felder.find(f => f.name === 'liste'), a = KS.wo('knopf:zu'), z = KS.stand().treffer.find(t => t.id === 'knopf:zu'), ox = a[0] - (z.x + z.w / 2) * KS.U, oy = a[1] - (z.y + z.h / 2) * KS.U; return [ox + (f.x + f.w / 2) * KS.U, oy + (f.y + f.h - 12) * KS.U, oy + (f.y + 12) * KS.U]; })()")
            r = await wisch(x, y0, y1); d = await st(); melde(a['auf'] == erste[8:] and c['auf'] is None and r[0] > 20 and r[1] >= r[0] and d['auf'] is None, name + ' Aufgabe auf und zu, Schieben mit Schwung', [a, c, r, d['auf']]); await tipp('unter:erledigt'); a = await st(); melde(a['teil'] == 'erledigt' and await rolle() == 0, name + ' Erledigt', a)
            # 4. Kreuz, A, B und Menü machen der Karte Platz und sind danach wieder da. Mit den Pfeiltasten: der erste Druck zeigt nur, wo man steht. Ein Tipp nimmt den Rahmen wieder weg
            da = "[...document.querySelectorAll('#steuer .t')].filter(e => e.getBoundingClientRect().width).length"
            await pg.evaluate("(async () => { KS.zu(); await T.bilder(3); })()"); vor = await pg.evaluate(da); await pg.evaluate("(async () => { ereignis(kartenMenue); await T.bilder(3); })()"); drin = await pg.evaluate(da); melde(vor == (7 if kreuz else 3) and drin == 0, name + ' Tasten machen Platz', [vor, drin])
            if True:
                await druecke('right'); a = await st(); c = a
                for t in ('right', 'up', 'left', 'left', 'down', 'right', 'right', 'up'):      # bis ein anderes Land gewählt ist
                    await druecke(t); c = await st()
                    if c['fokus'] != a['fokus'] and c['fokus'].startswith('land:'): break
                await druecke('a'); d = await st(); await druecke('b'); e = await st(); await druecke('b'); f = await st()
                melde(a['tasten'] and a['fokus'].startswith('land:') and c['fokus'] != a['fokus'] and d['land'] and e['land'] is None and f == {'zu': 0}, name + ' Pfeile, Enter und Esc', [a, c, d, e, f]); await pg.evaluate("(async () => { ereignis(kartenMenue); await T.bilder(3); })()"); await druecke('m'); melde(await st() == {'zu': 0} and await pg.evaluate(da) == vor, name + ' Menütaste schließt, die Knöpfe sind wieder da', await st())
                await pg.evaluate("(async () => { ereignis(kartenMenue); await T.bilder(3); })()"); await druecke('down'); await tipp('land:Grünwirr'); a = await st(); melde(not a['tasten'] and a['land'] == 'Grünwirr', name + ' Tipp nimmt den Rahmen weg', a)
            # 4b. Aus dem Lager auf die Karte und wieder zurück: der Knopf „Lager“
            await pg.evaluate("(async () => { KS.zu(); await T.bilder(3); ereignis(hauptMenue); await T.bilder(4); })()"); await tipp('lager:karte'); await pg.evaluate("(async () => { await KS.bereit; await T.bilder(3); })()"); a = await st(); knopf = await pg.evaluate("!!KS.wo('knopf:lager')"); await lage('lager')
            if knopf: await tipp('knopf:lager')
            await pg.evaluate("T.bilder(3)"); c = await pg.evaluate("[KS.offen, !!KS.gast, KS.stand().seite]"); melde(a.get('seite') == 'karte' and knopf and c == [True, True, 'lager'], name + ' Lager, Karte, Lager', [a, knopf, c])
            await pg.evaluate("(async () => { KS.zu(); await T.bilder(3); ereignis(kartenMenue); await T.bilder(3); })()"); await tipp('land:Grünwirr')
            # 5. Drehen bei offener Karte ordnet neu und behält, was offen ist
            await pg.set_viewport_size({'width': h, 'height': w}); await pg.wait_for_timeout(60); await pg.evaluate("T.bilder(3)"); a = await st(); await lage('gedreht'); await pg.set_viewport_size({'width': w, 'height': h}); await pg.wait_for_timeout(60); await pg.evaluate("T.bilder(3)"); c = await st()
            melde(a['format'] != c['format'] and a['land'] == c['land'] == 'Grünwirr', name + ' drehen', [a, c]); melde(not schlecht, name + ' nichts verdeckt', schlecht)
            await tipp('knopf:zu'); await pg.wait_for_timeout(60); await pg.evaluate("T.bilder(3)"); nach = await pg.evaluate("[JSON.stringify([T.lage().bild, W.s.x, W.s.y, W.karte.id]) === vorher, UI.length, sperre, Object.keys(gehalten).filter(k => gehalten[k]).join(), document.body.className, [...document.querySelectorAll('#steuer .t, #steuer .kreuz')].filter(e => e.style.cssText).length]")
            melde(nach[0] and not nach[1] and not nach[2] and not nach[3] and 'karteoffen' not in nach[4] and not nach[5], name + ' danach wie vorher', nach)
            sf = await pg.evaluate("T.fehler.splice(0)")
            if sf or fehler: melde(False, name + ' Fehler', (sf + fehler)[:4])
            await cx.close()

SEITEN = [('lager', ''), ('beutel', "{ fach: 'heilung' }"), ('kreatur', '{ k: SP.team[0] }'), ('gehege', ''), ('zeichen', ''), ('ausweis', ''), ('optionen', ''), ('buecher', ''), ('truhe', ''), ('chronik', ''), ('tagebuch', "{ teil: 'ziele' }"), ('kochbuch', ''), ('fangbuch', ''), ('grabbuch', ''), ('wartbuch', ''), ('heilen', ''), ('duft', "{ id: 'koch_duft' }"), ('attwahl', '{ k: SP.team[0], platz: 0 }'), ('name', '{ k: SP.team[0] }')]
async def lager(b, melde, bild):
    for w, h in groessen(KLEIN + [(390, 664), (750, 342)]):
        for kreuz in haelften():
            name = 'Lager %dx%d %s' % (w, h, 'mit Kreuz' if kreuz else 'ohne Kreuz')
            cx = await b.new_context(viewport={'width': w, 'height': h}, has_touch=True, is_mobile=True, device_scale_factor=2)
            pg = await cx.new_page(); fehler = []; pg.on('pageerror', lambda e: fehler.append(str(e)[:300])); cdp = await cx.new_cdp_session(pg)
            await pg.add_init_script("window.__ohneSchleife = true;"); await pg.goto('file://' + ROOT + '/index.html'); await pg.wait_for_timeout(400); await pg.evaluate(HELFER)
            await pg.evaluate("(async () => { setzeKreuz(%s); T.neu(); for (const i of Object.keys(ITEMS)) SP.beutel[i] = 3; for (let n = 1; n < 40; n++) SP.gehege.push(neueKreatur(n * 5, 9)); for (const n of ['Tschilp', 'Kerno', 'Teichkeim']) SP.team.push(neueKreatur(wesenNr(n), 12)); SP.team[0].kp = 5; for (let n = 1; n < 390; n++) SP.gesehen[n] = SP.gebunden[n] = 1; await T.bilder(3); window.vorher = JSON.stringify([T.lage().bild, W.s.x, W.s.y, W.karte.id]); })()" % ('true' if kreuz else 'false'))
            st = lambda: pg.evaluate("KS.offen ? (({ seite, zeigt, stapel, meldung, fokus, tasten, format }) => ({ seite, zeigt, stapel: stapel.join('>'), meldung, fokus, tasten, format }))(KS.stand()) : { zu: UI.length }")
            async def tipp(id):
                p = await pg.evaluate("(id) => { const s = KS.stand(), t = s.treffer.find(q => q.id === id), f = t && s.felder.find(q => q.name === t.feld); if (f && f.roll) { KS.zeige(f.name, t.x - f.x + f.roll[0], t.y - f.y + f.roll[1], t.w, Math.min(t.h, f.h - 20)); KS.male(); } return KS.wo(id); }", id)
                if not p: melde(False, name + ' Tippfläche fehlt', id); return
                await pg.touchscreen.tap(*p); await pg.evaluate("T.bilder(3)")
            async def knopf(t):
                p = await pg.evaluate("(t) => { const r = document.querySelector('#steuer [data-t=' + t + ']').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }", t); await pg.touchscreen.tap(*p); await pg.evaluate("T.bilder(4)")
            # 1. Jede Seite: jede Tippfläche trifft sich selbst, kein Knopf vom Bildschirm liegt darauf
            schlecht = {}
            for s, o in SEITEN:
                await pg.evaluate("(async () => { if (KS.offen) KS.zu(); await T.bilder(3); ereignis(() => LG.auf('%s'%s)); await T.bilder(3); })()" % (s, ', ' + o if o else '')); q = await pg.evaluate(LAGE)
                if q['L'] or q['n'] < 2: schlecht[s] = q['L'][:5]
                if bild: await pg.screenshot(path=ROOT + '/shots/lager_%dx%d%s_%s.png' % (w, h, '' if kreuz else '_ohne', s))
            melde(not schlecht, name + ' nichts verdeckt', schlecht)
            # 2. Vom Spiel ins Lager, in den Beutel. Der erste Tipp wählt, der Knopf benutzt, die Meldung sagt es
            await pg.evaluate("(async () => { KS.zu(); await T.bilder(3); ereignis(hauptMenue); await T.bilder(4); })()"); a = await st(); await tipp('lager:beutel'); await tipp('reiter:heilung'); await tipp('ding:klartee'); await tipp('ding:heiltee')
            kp = await pg.evaluate("[SP.team[0].kp, SP.beutel.heiltee]"); await tipp('knopf:blatt'); c = await st(); nach = await pg.evaluate("[SP.team[0].kp, SP.beutel.heiltee]"); melde(a['seite'] == 'lager' and kp == [5, 3] and nach[0] > 5 and nach[1] == 2 and c['meldung'], name + ' wählen und geben', [a, kp, nach, c])
            # 3. Zurück mit dem Knopf links oben (wo das Lager stehen bleibt, führt das X hinaus), dann ein Zettel, der Tipp daneben schließt ihn
            if await pg.evaluate("!!KS.wo('knopf:zurueck')"): await tipp('knopf:zurueck'); a = await st(); melde(a['seite'] == 'lager', name + ' Zurück', a)
            # 4. Schieben mit Schwung wählt nichts aus, auch das Blatt darunter bleibt stehen
            await pg.evaluate("(async () => { KS.zu(); await T.bilder(3); ereignis(() => LG.auf('chronik')); await T.bilder(3); })()"); an = await pg.evaluate("LG.o('chronik').an")
            x, y0, y1 = await pg.evaluate("(() => { const f = KS.stand().felder.find(f => f.name === 'chronik:gitter'), a = KS.wo('knopf:zu'), z = KS.stand().treffer.find(t => t.id === 'knopf:zu'), ox = a[0] - (z.x + z.w / 2) * KS.U, oy = a[1] - (z.y + z.h / 2) * KS.U; return [ox + (f.x + f.w / 2) * KS.U, oy + (f.y + f.h - 12) * KS.U, oy + (f.y + 12) * KS.U]; })()")
            await cdp.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': x, 'y': y0}]})
            for i in range(1, 7): await cdp.send('Input.dispatchTouchEvent', {'type': 'touchMove', 'touchPoints': [{'x': x, 'y': y0 + (y1 - y0) * i / 6}]}); await pg.wait_for_timeout(12); await pg.evaluate("T.bilder(1)")
            await cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []}); rolle = "Math.round(KS.stand().felder.find(f => f.name === 'chronik:gitter').roll[1])"; r0 = await pg.evaluate(rolle); await pg.evaluate("T.bilder(40)"); r1 = await pg.evaluate(rolle)
            melde(r0 > 20 and r1 >= r0 and await pg.evaluate("LG.o('chronik').an") == an, name + ' Schieben mit Schwung', [r0, r1])
            # 5. Der Menüknopf auf dem Bildschirm öffnet das Lager. Solange es offen ist, macht das Kreuz Platz, danach ist es wieder da
            if kreuz:
                da = "[...document.querySelectorAll('#steuer .t')].filter(e => e.getBoundingClientRect().width).length"; await pg.evaluate("(async () => { KS.zu(); await T.bilder(4); })()"); vor = await pg.evaluate(da); await knopf('m'); await pg.evaluate("T.bilder(4)"); a = await st(); drin = await pg.evaluate(da)
                await tipp('lager:optionen'); c = await st(); await tipp('knopf:zu'); d = await st(); danach = await pg.evaluate(da); melde(vor == 7 and a.get('seite') == 'lager' and drin == 0 and c.get('seite') == 'optionen' and d == {'zu': 0} and danach == 7, name + ' Menüknopf', [vor, a, drin, c, d, danach]); await pg.evaluate("(async () => { ereignis(() => LG.auf('chronik')); await T.bilder(3); })()")
            # 6. Drehen bei offener Seite behält sie, X schließt alles, danach ist es wie vorher
            await pg.set_viewport_size({'width': h, 'height': w}); await pg.wait_for_timeout(60); await pg.evaluate("T.bilder(3)"); a = await st(); q = await pg.evaluate(LAGE); await pg.set_viewport_size({'width': w, 'height': h}); await pg.wait_for_timeout(60); await pg.evaluate("T.bilder(3)"); c = await st()
            melde(a['format'] != c['format'] and a['seite'] == c['seite'] == 'chronik' and not q['L'], name + ' drehen', [a, c, q['L'][:4]])
            await tipp('knopf:zu'); await pg.wait_for_timeout(60); await pg.evaluate("T.bilder(3)"); nach = await pg.evaluate("[JSON.stringify([T.lage().bild, W.s.x, W.s.y, W.karte.id]) === vorher, UI.length, sperre, Object.keys(gehalten).filter(k => gehalten[k]).join(), document.body.className, [...document.querySelectorAll('#steuer .t, #steuer .kreuz')].filter(e => e.style.cssText).length]")
            melde(nach[0] and not nach[1] and not nach[2] and not nach[3] and 'karteoffen' not in nach[4] and not nach[5], name + ' danach wie vorher', nach)
            sf = await pg.evaluate("T.fehler.splice(0)")
            if sf or fehler: melde(False, name + ' Fehler', (sf + fehler)[:4])
            await cx.close()

async def main():
    bild = '--bild' in sys.argv
    alles = True
    def melde(ok, name, was):
        nonlocal alles
        alles = alles and ok
        print(('OK   ' if ok else 'FEHL ') + name + ': ' + json.dumps(was, ensure_ascii=False)[:600])
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=ARGS)
        teile = [t for t in ('--karte', '--lager') if t in sys.argv]; nur = next((a[9:].split(',') for a in sys.argv if a.startswith('--geraet=')), None)      # --geraet=ipad_quer,handy_hoch: nur diese Geräte, ohne Karte und Lager
        if (not teile and not nur) or '--karte' in teile: await karte(b, melde, bild)
        if (not teile and not nur) or '--lager' in teile: await lager(b, melde, bild)
        for name, w, h in ([] if teile else [g for g in GERAETE if not nur or g[0] in nur]):
            cx = await b.new_context(viewport={'width': w, 'height': h}, has_touch=True, is_mobile=True, device_scale_factor=2)
            pg = await cx.new_page(); fehler = []
            pg.on('pageerror', lambda e: fehler.append(str(e)[:300]))
            await pg.add_init_script("window.__ohneSchleife = true;")
            await pg.goto('file://' + ROOT + '/index.html'); await pg.wait_for_timeout(500)
            await pg.evaluate(HELFER)
            cdp = await cx.new_cdp_session(pg)
            async def finger(art, pts):
                await cdp.send('Input.dispatchTouchEvent', {'type': art, 'touchPoints': [{'x': x, 'y': y, 'id': i} for i, (x, y) in enumerate(pts)]})
                await pg.evaluate("T.weiter()")
            async def bilder(n): await pg.evaluate("T.bilder(%d)" % n)

            # ---------- Aufteilung ----------
            # Normalfall: Kreuz ist da, Wischen bewegt nichts, die Kreuztaste schon
            await pg.evaluate("T.neu(); T.bilder(3)"); V = await pg.evaluate("T.lage()")
            await pg.evaluate("(() => { const b = T.bahn(12); ladeKarte(W.karte.id, b.x, b.y, 0); })()"); await bilder(2)
            sx = await pg.evaluate("W.s.x"); gx, gy = (V['bild'][0] + V['bild'][2]) / 2, (V['bild'][1] + V['bild'][3]) / 2
            await finger('touchStart', [(gx, gy)]); await finger('touchMove', [(gx + 60, gy)]); await bilder(40); w1 = await pg.evaluate("W.s.x"); await finger('touchEnd', []); await bilder(30); w1 = max(w1, await pg.evaluate("W.s.x"))
            r = await pg.evaluate("(() => { const b = document.querySelector('.kreuz .r').getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; })()")
            await finger('touchStart', [r]); await bilder(40); await finger('touchEnd', []); await bilder(30); w2 = await pg.evaluate("W.s.x")
            voll = min(w, h) >= 500; VB = V['bild']; drauf = await pg.evaluate("T.voll().concat(T.blatt())") if voll else [k for k in 'abm' if V[k] and not (V[k][2] <= VB[0] or V[k][0] >= VB[2] or V[k][3] <= VB[1] or V[k][1] >= VB[3])] + await pg.evaluate("(() => { const b = document.getElementById('bild').getBoundingClientRect(); return [...document.querySelectorAll('.kreuz .t')].filter(e => { const r = e.getBoundingClientRect(); return r.left < b.right && r.right > b.left && r.top < b.bottom && r.bottom > b.top; }).map(e => e.dataset.t); })()")
            melde(not drauf, name + (' füllt den Schirm, Tasten mit Kreuz in den Ecken, Fenster darüber' if voll else ' keine Taste liegt auf dem Bild'), drauf); melde(V['kreuz'] and w1 == sx and w2 >= sx + 2, name + ' Kreuz ist Normalfall', {'gewischt': w1 - sx, 'kreuz': w2 - sx})
            await pg.evaluate("setzeKreuz(false); T.neu(); T.bilder(3)")
            L = await pg.evaluate("T.lage()")
            bx0, by0, bx1, by1 = L['bild']; tasten = [L[k] for k in 'abm' if L[k]]
            imFenster = all(t[0] >= 0 and t[1] >= 0 and t[2] <= w and t[3] <= h for t in tasten) and bx0 >= 0 and by0 >= 0 and bx1 <= w and by1 <= h
            ueberBild = [k for k in 'abm' if L[k] and not (L[k][2] <= bx0 or L[k][0] >= bx1 or L[k][3] <= by0 or L[k][1] >= by1)]
            if voll: ueberBild = await pg.evaluate("T.voll().concat(T.blatt())"); imFenster = all(t[0] >= 0 and t[1] >= 0 and t[2] <= w and t[3] <= h for t in tasten) and bx0 <= 0 and by0 <= 0 and bx1 >= w and by1 >= h
            melde(not L['kreuz'] and len(tasten) == 3 and imFenster and not ueberBild, name + ' Aufteilung', {'bild': [bx1 - bx0, by1 - by0], 'anteil': round((bx1 - bx0) * (by1 - by0) / (w * h), 2), 'kreuz': L['kreuz'], 'tastenUeberBild': ueberBild, 'hinweis': bool(L['hinweis'])})
            if bild: await pg.screenshot(path=ROOT + '/shots/finger_' + name + '.png')

            # ---------- ziehen, rennen, wenden, loslassen ----------
            bahn = await pg.evaluate("(() => { const b = T.bahn(12); if (b) ladeKarte(W.karte.id, b.x, b.y, 0); return b; })()")
            await bilder(2)
            mx, my = (bx0 + bx1) / 2, (by0 + by1) / 2
            await finger('touchStart', [(mx, my)]); await finger('touchMove', [(mx + 6, my)]); await bilder(20)
            ruhig = await pg.evaluate("W.s.x") == bahn['x']                      # in der toten Zone passiert nichts
            await finger('touchMove', [(mx + 30, my)]); await bilder(64)
            gehen = await pg.evaluate("({ x: W.s.x, dir: W.s.dir, weit: ZIEH.weit })")
            await finger('touchMove', [(mx + 80, my)]); await bilder(64)
            rennen = await pg.evaluate("({ x: W.s.x, weit: ZIEH.weit })")
            await finger('touchEnd', []); await bilder(40)
            halt = await pg.evaluate("({ x: W.s.x, geht: W.s.geht, gehalten: Object.keys(gehalten).filter(k => gehalten[k]) })")
            await bilder(30); steht = await pg.evaluate("W.s.x") == halt['x']
            melde(ruhig and gehen['x'] - bahn['x'] == 4 and gehen['dir'] == 3 and not gehen['weit'] and rennen['x'] - gehen['x'] in (7, 8) and rennen['weit'] and steht and not halt['gehalten'],
                  name + ' ziehen', {'bahn': bahn, 'gehen': gehen, 'rennen': rennen, 'halt': halt})
            # kurzer Wisch: der Finger ist schon wieder weg, die Figur geht so weit, wie gewischt wurde, und bleibt dann stehen
            await pg.evaluate("ladeKarte(W.karte.id, %d, %d, 0)" % (bahn['x'], bahn['y'])); await bilder(2)
            feld = await pg.evaluate("cv.getBoundingClientRect().width * 32 / BILD.b")      # so breit ist ein Feld auf dem Schirm
            if not voll and abs(feld - (bx1 - bx0) / 15) > 0.1: melde(False, name + ' Feldbreite', feld)
            await finger('touchStart', [(mx, my)]); await finger('touchMove', [(mx + feld * 1.5, my)]); await finger('touchMove', [(mx + feld * 3, my)]); await finger('touchEnd', [])
            await bilder(120); wisch = await pg.evaluate("({ x: W.s.x, dir: W.s.dir, geht: W.s.geht, rest: ZIEH.rest })")
            melde(wisch['x'] - bahn['x'] == 3 and wisch['dir'] == 3 and wisch['rest'] == 0, name + ' kurzer Wisch', {'felder': wisch['x'] - bahn['x']})
            # Wende: erst nach rechts, dann den Finger nach oben fuehren
            await pg.evaluate("ladeKarte(W.karte.id, %d, %d, 0)" % (bahn['x'], bahn['y'])); await bilder(2)
            await finger('touchStart', [(mx, my)]); await finger('touchMove', [(mx + 30, my)]); await bilder(16)
            for i in range(1, 9): await finger('touchMove', [(mx + 30, my - i * 10)])
            await bilder(40); wende = await pg.evaluate("({ x: W.s.x, y: W.s.y, dir: W.s.dir })")
            await finger('touchEnd', []); await bilder(20)
            melde(wende['dir'] == 1 and wende['y'] < bahn['y'], name + ' wenden', wende)
            # von ausserhalb des Bildes ziehen: eine Stelle unter dem Bild suchen, an der keine Taste liegt
            frei = await pg.evaluate("(() => { for (const [x, y] of [[60, %d], [%d, %d], [%d, %d]]) { const e = document.elementFromPoint(x, y); if (e && !e.closest('[data-t]') && !e.closest('canvas')) return [x, y]; } return null; })()" % (by1 + 90, int(w * 0.45), by1 + 50, int(w * 0.45), by1 + 110)) if by1 + 60 < h else None
            if frei:
                fx, fy = frei
                await pg.evaluate("ladeKarte(W.karte.id, %d, %d, 0)" % (bahn['x'], bahn['y'])); await bilder(2)
                await finger('touchStart', [(fx, fy)]); await finger('touchMove', [(fx + 30, fy)]); await bilder(32)
                aussen = await pg.evaluate("W.s.x"); await finger('touchEnd', []); await bilder(20)
                melde(aussen - bahn['x'] == 2, name + ' ziehen unter dem Bild', {'felder': aussen - bahn['x']})

            # Tablet: Das Bild reicht bis zum Rand, also gilt der Finger auch dort, ebenso zwischen den Tasten ganz unten. Ein Knopf bleibt ein Knopf
            if voll:
                for wo, fx, fy in (('am linken Rand', 6, int(h * 0.4)), ('zwischen den Tasten', int(w * 0.45), h - 30), ('oben', int(w * 0.5), 8)):
                    await pg.evaluate("ladeKarte(W.karte.id, %d, %d, 0)" % (bahn['x'], bahn['y'])); await bilder(2)
                    await finger('touchStart', [(fx, fy)]); await finger('touchMove', [(fx + 30, fy)]); await bilder(32)
                    aussen = await pg.evaluate("W.s.x"); await finger('touchEnd', []); await bilder(20); melde(aussen - bahn['x'] == 2, name + ' ziehen ' + wo, {'felder': aussen - bahn['x']})
                vor = await pg.evaluate("W.s.x"); fx, fy = (L['b'][0] + L['b'][2]) / 2, (L['b'][1] + L['b'][3]) / 2; await finger('touchStart', [(fx, fy)]); await finger('touchMove', [(fx + 30, fy)]); await bilder(32); aussen = await pg.evaluate("[W.s.x, ZIEH.dir]"); await finger('touchEnd', []); await bilder(20); melde(aussen == [vor, None], name + ' ziehen auf einem Knopf läuft nicht', aussen)
                # mitten im Gehen drehen: Das Bild ordnet sich neu, Ort und Schritt bleiben
                await pg.evaluate("ladeKarte(W.karte.id, %d, %d, 0)" % (bahn['x'], bahn['y'])); await bilder(2); await finger('touchStart', [(mx, my)]); await finger('touchMove', [(mx + 30, my)]); await bilder(20); await pg.set_viewport_size({'width': h, 'height': w}); await pg.wait_for_timeout(60); await bilder(12); await finger('touchEnd', []); await bilder(30)
                g = await pg.evaluate("[T.voll().concat(T.blatt()), W.s.x, W.s.y, W.s.geht, Object.keys(gehalten).filter(k => gehalten[k]), BILD.b > BILD.h]"); await pg.set_viewport_size({'width': w, 'height': h}); await pg.wait_for_timeout(60); await bilder(3); g2 = await pg.evaluate("[T.voll().concat(T.blatt()), T.lage().bild, W.s.x]")
                melde(not g[0] and bahn['x'] + 1 <= g[1] <= bahn['x'] + 3 and g[2] == bahn['y'] and not g[3] and not g[4] and g[5] == (h > w) and not g2[0] and g2[1] == L['bild'] and g2[2] == g[1], name + ' drehen im Gehen', [g, g2])

            # ---------- tippen: sprechen und weiter ----------
            wer = await pg.evaluate("(() => { for (const f of W.fig) { if (f.kampf || f.fn) continue; for (const [dx, dy, dir] of [[0, 1, 1], [0, -1, 0], [-1, 0, 3], [1, 0, 2]]) if (frei(f.x + dx, f.y + dy) && '.=:*'.includes(kachel(f.x + dx, f.y + dy))) { ladeKarte(W.karte.id, f.x + dx, f.y + dy, dir); return f.id; } } return null; })()")
            await bilder(3)
            await finger('touchStart', [(mx, my - 40)]); await finger('touchEnd', []); await bilder(6)
            redet = await pg.evaluate("UI.length ? (UI[UI.length - 1].merk || '') : ''")
            n = 0
            while await pg.evaluate("UI.length || sperre") and n < 40:
                await finger('touchStart', [(mx + 20, my + 30)]); await finger('touchEnd', []); await bilder(8); n += 1
            if voll:      # Auswahl: Ein Tipp auf die zweite Zeile wählt genau sie, mit Kreuz und ohne
                for kreuz in ('true', 'false'):
                    p = await pg.evaluate("(async () => { setzeKreuz(%s); window.gewaehlt = null; wahl(['Eins', 'Zwei', 'Drei'], { titel: 'Was?' }).then(v => { window.gewaehlt = v; }); await T.bilder(3); const r = cv.getBoundingClientRect(), g = r.width / BILD.gb, [x, y] = BILD.ecke(); return [r.left + (x + 215) * g, r.top + (y + 114 - 46 + 6 + 12 + 5) * g]; })()" % kreuz)
                    m = 0
                    while await pg.evaluate("UI.length") and m < 3: await finger('touchStart', [p]); await finger('touchEnd', []); await bilder(4); m += 1
                    g = await pg.evaluate("window.gewaehlt"); melde(g == 1 and m <= 2, name + ' Auswahl antippen' + (' mit Kreuz' if kreuz == 'true' else ''), [p, g, m])
            melde(redet.startswith('text:') and n < 40, name + ' tippen spricht', {'wer': wer, 'text': redet[:40], 'tipps': n})
            # ein Tipp ausserhalb des Bildes zaehlt nicht
            if frei:
                await finger('touchStart', [(fx, fy)]); await finger('touchEnd', []); await bilder(6)
                melde(not await pg.evaluate("UI.length"), name + ' Tipp neben dem Bild', {})

            # ---------- Kreuz zuschalten ----------
            await pg.evaluate("setzeKreuz(true)"); await bilder(3); L2 = await pg.evaluate("T.lage()"); v2 = await pg.evaluate("T.voll().concat(T.blatt())") if voll else []
            await pg.evaluate("setzeKreuz(false)"); await bilder(3)
            melde(L2['kreuz'] and not v2 and (L2['bild'] == L['bild'] if voll else (L2['bild'][2] - L2['bild'][0]) <= (bx1 - bx0)), name + ' Kreuz zuschalten', {'bildMitKreuz': [L2['bild'][2] - L2['bild'][0], L2['bild'][3] - L2['bild'][1]], 'bildOhne': [bx1 - bx0, by1 - by0]})
            sf = await pg.evaluate("T.fehler.splice(0)")
            if sf or fehler: melde(False, name + ' Fehler', (sf + fehler)[:4])
            await cx.close()
        print('GESAMT ' + ('OK' if alles else 'FEHLER'))
        await b.close()
asyncio.run(main())
