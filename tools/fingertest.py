# Fingertest: prueft die Steuerung mit dem Finger (wischen, weit wischen, wenden, tippen, Menue) mit echten Beruehrungen
# auf nachgestellten Geraeten und macht von jedem Geraet ein Bild der Aufteilung.
# Aufruf: python3 tools/fingertest.py [--bild]
import asyncio, os, sys, json
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ARGS = ['--no-sandbox', '--disable-background-networking', '--disable-component-update', '--disable-sync', '--no-first-run', '--allow-file-access-from-files']
GERAETE = [('ipad_quer', 1024, 768), ('ipad11_quer', 1180, 820), ('ipad_hoch', 768, 1024), ('handy_hoch', 390, 844), ('handy_quer', 844, 390)]
HELFER = r"""
window.T = {
  fehler: [],
  weiter() { return new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = () => r(); c.port2.postMessage(0); }); },
  async bilder(n) { for (let i = 0; i < n; i++) { try { bild(); } catch (e) { T.fehler.push(String(e && e.stack || e).slice(0, 400)); } await T.weiter(); } },
  neu() { UI.length = 0; K = null; SP = neuerStand('Test'); SP.flags.intro = 1; SP.flags.starter = 'Zündel'; SP.flags.boKampf = 1; SP.team = [neueKreatur(wesenNr('Zündel'), 15)]; gib('siegel', 5); gib('heiltee', 5); modus = 'welt'; ladeKarte('wurzelheim', 8, 12, 0); },
  // eine freie Bahn suchen: n Felder in einer Reihe, kein hohes Gras, kein Tor, niemand im Weg
  bahn(n) { const k = W.karte, tor = (x, y) => (k.tore || []).some(t => t[0] === x && t[1] === y);
    for (let y = 1; y < k.h - 1; y++) for (let x = 1; x + n < k.w - 1; x++) { let ok = true; for (let i = 0; i < n && ok; i++) ok = frei(x + i, y) && '.=:*'.includes(kachel(x + i, y)) && !tor(x + i, y); if (ok && frei(x, y - 1) && frei(x, y - 2) && '.=:*'.includes(kachel(x, y - 1))) return { x, y }; }
    return null; },
  lage() { const r = cv.getBoundingClientRect(), q = (id) => { const e = document.getElementById(id), b = e.getBoundingClientRect(); return getComputedStyle(e).display === 'none' || b.width === 0 ? null : [Math.round(b.left), Math.round(b.top), Math.round(b.right), Math.round(b.bottom)]; };
    return { bild: [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)], kreuz: getComputedStyle(document.querySelector('.kreuz')).display !== 'none', a: q('ta'), b: q('tb'), m: q('tm'), hinweis: q('hinweis'), fenster: [innerWidth, innerHeight] }; },
};
const origErr = console.error; console.error = function () { T.fehler.push([].map.call(arguments, a => String(a && a.stack || a)).join(' ').slice(0, 500)); origErr.apply(console, arguments); };
0;
"""

async def main():
    bild = '--bild' in sys.argv
    alles = True
    def melde(ok, name, was):
        nonlocal alles
        alles = alles and ok
        print(('OK   ' if ok else 'FEHL ') + name + ': ' + json.dumps(was, ensure_ascii=False)[:600])
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=ARGS)
        for name, w, h in GERAETE:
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
            melde(V['kreuz'] and w1 == sx and w2 >= sx + 2, name + ' Kreuz ist Normalfall', {'gewischt': w1 - sx, 'kreuz': w2 - sx})
            await pg.evaluate("setzeKreuz(false); T.neu(); T.bilder(3)")
            L = await pg.evaluate("T.lage()")
            bx0, by0, bx1, by1 = L['bild']; tasten = [L[k] for k in 'abm' if L[k]]
            imFenster = all(t[0] >= 0 and t[1] >= 0 and t[2] <= w and t[3] <= h for t in tasten) and bx0 >= 0 and by0 >= 0 and bx1 <= w and by1 <= h
            ueberBild = [k for k in 'abm' if L[k] and not (L[k][2] <= bx0 or L[k][0] >= bx1 or L[k][3] <= by0 or L[k][1] >= by1)]
            melde(not L['kreuz'] and len(tasten) == 3 and imFenster and (name == 'handy_quer' or not ueberBild), name + ' Aufteilung', {'bild': [bx1 - bx0, by1 - by0], 'anteil': round((bx1 - bx0) * (by1 - by0) / (w * h), 2), 'kreuz': L['kreuz'], 'tastenUeberBild': ueberBild, 'hinweis': bool(L['hinweis'])})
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
            feld = (bx1 - bx0) / 15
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

            # ---------- tippen: sprechen und weiter ----------
            wer = await pg.evaluate("(() => { for (const f of W.fig) { if (f.kampf || f.fn) continue; for (const [dx, dy, dir] of [[0, 1, 1], [0, -1, 0], [-1, 0, 3], [1, 0, 2]]) if (frei(f.x + dx, f.y + dy) && '.=:*'.includes(kachel(f.x + dx, f.y + dy))) { ladeKarte(W.karte.id, f.x + dx, f.y + dy, dir); return f.id; } } return null; })()")
            await bilder(3)
            await finger('touchStart', [(mx, my - 40)]); await finger('touchEnd', []); await bilder(6)
            redet = await pg.evaluate("UI.length ? (UI[UI.length - 1].merk || '') : ''")
            n = 0
            while await pg.evaluate("UI.length || sperre") and n < 40:
                await finger('touchStart', [(mx + 20, my + 30)]); await finger('touchEnd', []); await bilder(8); n += 1
            melde(redet.startswith('text:') and n < 40, name + ' tippen spricht', {'wer': wer, 'text': redet[:40], 'tipps': n})
            # ein Tipp ausserhalb des Bildes zaehlt nicht
            if frei:
                await finger('touchStart', [(fx, fy)]); await finger('touchEnd', []); await bilder(6)
                melde(not await pg.evaluate("UI.length"), name + ' Tipp neben dem Bild', {})

            # ---------- Menue: Tipp auf einen Eintrag ----------
            await pg.evaluate("druck('m', true)"); await bilder(2); await pg.evaluate("druck('m', false)"); await bilder(4)
            genau = await pg.evaluate("tippGenau(12)")
            pos = lambda lx, ly: (bx0 + lx / 240 * (bx1 - bx0), by0 + ly / 160 * (by1 - by0))
            zeichen = pos(190, 4 + 5 + 4 * 12 + 6)                               # fuenfter Eintrag: Zeichen
            await finger('touchStart', [zeichen]); await finger('touchEnd', []); await bilder(6)
            zeiger = await pg.evaluate("UI[UI.length - 1].zeiger ? UI[UI.length - 1].zeiger() : -1")
            if not genau: await finger('touchStart', [zeichen]); await finger('touchEnd', []); await bilder(6)
            oben = await pg.evaluate("UI.length ? (UI[UI.length - 1].merk || 'wahl') : ''")
            melde(oben.startswith('text:Du hast noch kein Zeichen') and (genau or zeiger == 4), name + ' Menue tippen', {'sofort': genau, 'oben': oben[:34]})
            for _ in range(6):                                                    # Text wegtippen, bis das Menue wieder oben liegt
                if not (await pg.evaluate("UI.length ? (UI[UI.length - 1].merk || 'wahl') : ''")).startswith('text:'): break
                await finger('touchStart', [pos(60, 130)]); await finger('touchEnd', []); await bilder(8)
            # Beutel: der erste Tipp zeigt die Beschreibung, der zweite waehlt
            beutel = pos(190, 4 + 5 + 2 * 12 + 6)
            await finger('touchStart', [beutel]); await finger('touchEnd', []); await bilder(6)
            if not genau: await finger('touchStart', [beutel]); await finger('touchEnd', []); await bilder(6)
            zweite = pos(60, 14 + 5 + 12 + 6)
            await finger('touchStart', [zweite]); await finger('touchEnd', []); await bilder(6)
            nachEins = await pg.evaluate("(window.__f = UI[UI.length - 1], { n: UI.length, zeiger: UI[UI.length - 1].zeiger ? UI[UI.length - 1].zeiger() : -1 })")
            await finger('touchStart', [zweite]); await finger('touchEnd', []); await bilder(6)
            nachZwei = await pg.evaluate("UI.length > 0 && UI[UI.length - 1] !== window.__f")
            melde(nachEins['zeiger'] == 1 and nachZwei, name + ' Beutel zwei Tipps', {'nachEins': nachEins, 'nachZwei': nachZwei})
            # ziehen im Menue: ein Schritt, gehalten laeuft es weiter
            await pg.evaluate("UI.length = 0; sperre = 0"); await bilder(3)
            await pg.evaluate("druck('m', true)"); await bilder(2); await pg.evaluate("druck('m', false)"); await bilder(4)
            await finger('touchStart', [(mx, my)]); await finger('touchMove', [(mx, my + 30)]); await bilder(6)
            z1 = await pg.evaluate("UI[UI.length - 1].zeiger()"); await bilder(30)
            z2 = await pg.evaluate("UI[UI.length - 1].zeiger()"); await finger('touchEnd', []); await bilder(4)
            melde(z1 == 1 and 3 <= z2 <= 5, name + ' Menue ziehen', {'nachKurz': z1, 'nachHalten': z2})
            await pg.evaluate("UI.length = 0; sperre = 0"); await bilder(3)

            # ---------- Kreuz zuschalten ----------
            await pg.evaluate("setzeKreuz(true)"); await bilder(3); L2 = await pg.evaluate("T.lage()")
            await pg.evaluate("setzeKreuz(false)"); await bilder(3)
            melde(L2['kreuz'] and (L2['bild'][2] - L2['bild'][0]) <= (bx1 - bx0), name + ' Kreuz zuschalten', {'bildMitKreuz': [L2['bild'][2] - L2['bild'][0], L2['bild'][3] - L2['bild'][1]], 'bildOhne': [bx1 - bx0, by1 - by0]})
            sf = await pg.evaluate("T.fehler.splice(0)")
            if sf or fehler: melde(False, name + ' Fehler', (sf + fehler)[:4])
            await cx.close()
        print('GESAMT ' + ('OK' if alles else 'FEHLER'))
        await b.close()
asyncio.run(main())
