#!/usr/bin/env python3
# NACHHALL  -  Zu zweit mit echter Verbindung: zwei Browser, dazwischen ein eigener Vermittler auf diesem Rechner
#   npm install peer             einmal, irgendwo außerhalb des Spiels
#   PEER=/pfad/node_modules/.bin/peerjs python3 tools/zuzweittest.py [ordner für Bilder]
#   python3 tools/zuzweittest.py --echt      über den öffentlichen Vermittler, den auch das Spiel benutzt
# Die Regeln ohne Netz prüft ZW in tools/schnelltest.py
import asyncio, os, subprocess, sys
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); ECHT = '--echt' in sys.argv; BILD = next((a for a in sys.argv[1:] if a[0] != '-'), None); PORT = 9017
AMT = "null" if ECHT else "{ host: '127.0.0.1', port: p, path: '/', config: { iceServers: [] } }"
HILFE = """window.Z2 = {
  neu(name, karte, x, y) { UI.length = 0; K = null; sperre = 0; modus = 'welt'; SP = neuerStand(name); Object.assign(SP.flags, { intro: 1, beben: 1, starter: 'Zündel', boKampf: 1 }); SP.ziel = ''; SP.team = ['Zündel', 'Plitsch'].map(n => neueKreatur(wesenNr(name === 'Mika' ? n : 'Knospel'), 20)); SP.beutel = { heiltee: 3 }; SP.besucht = { wurzelheim: 1, farnpfad: 1 }; ladeKarte(karte, x, y, 0); },
  async bis(f, ms) { const t = performance.now(); while (performance.now() - t < (ms || 8000)) { if (f()) return true; await new Promise(r => setTimeout(r, 30)); } return false; },
};"""
async def main():
    amt = None if ECHT else subprocess.Popen([os.environ.get('PEER', 'peerjs'), '--host', '127.0.0.1', '--port', str(PORT)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); fehl = []
    def soll(n, w):
        print(('ok    ' if w else 'FEHL  ') + n)
        if not w: fehl.append(n)
    try:
        async with async_playwright() as p:
            await asyncio.sleep(2); b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', proxy={'server': os.environ['HTTPS_PROXY'], 'bypass': '127.0.0.1'} if ECHT and os.environ.get('HTTPS_PROXY') else None, args=['--disable-features=WebRtcHideLocalIpsWithMdns', '--allow-file-access-from-files']); S = []
            for n, x in (('Mika', 16), ('Runa', 18)):
                c = await b.new_context(viewport={'width': 1000, 'height': 721}, has_touch=True, is_mobile=True); q = await c.new_page(); q.on('pageerror', lambda e: soll('Seitenfehler ' + str(e), False)); await q.goto('file://' + ROOT + '/index.html'); await q.wait_for_timeout(600)
                await q.evaluate(HILFE); await q.evaluate("([n, x, p]) => { LEITUNG.server = " + AMT + "; Z2.neu(n, 'wurzelheim', x, 18); }", [n, x, PORT]); S.append(q)
            m, r = S; bild = lambda q, n: q.screenshot(path=os.path.join(BILD, n + '.png')) if BILD else asyncio.sleep(0)
            async def auf(q, f, ms=8000): return await q.evaluate("([f, ms]) => Z2.bis(() => eval(f), ms)", [f, ms])
            await m.evaluate("() => { ereignis(() => LG.auf('zuzweit')); ZUZWEIT.einladen(); }"); soll('Code gilt', await auf(m, "ZUZWEIT.stand === 'wartet'")); await m.wait_for_timeout(300); await bild(m, 'zz_code'); code = await m.evaluate('ZUZWEIT.code')
            await r.evaluate("() => ZUZWEIT.besuchen('BBBBB')"); soll('falscher Code', await auf(r, "ZUZWEIT.stand === 'aus' && /niemand/.test(ZUZWEIT.satz)", 12000)); await r.wait_for_timeout(700)
            await r.evaluate("c => ZUZWEIT.besuchen(c.toLowerCase())", code); soll('es klopft', await auf(m, "ZUZWEIT.stand === 'fragt'") and await auf(r, "ZUZWEIT.stand === 'klopft'")); await m.wait_for_timeout(300); await bild(m, 'zz_fragt')
            await m.evaluate("() => { ZUZWEIT.antwort(true); KS.zu(); }"); soll('beide da', await auf(m, "ZUZWEIT.stand === 'da' && ZUZWEIT.freund.name === 'Runa' && ZUZWEIT.freund.karte === 'wurzelheim'") and await auf(r, "ZUZWEIT.stand === 'da' && ZUZWEIT.freund.name === 'Mika'"))
            await r.wait_for_timeout(300); await r.keyboard.down('ArrowRight'); await r.wait_for_timeout(900); await r.keyboard.up('ArrowRight'); await r.wait_for_timeout(700); o = await r.evaluate('[W.s.x, W.s.y]'); soll('läuft mit ' + str(o), o[0] > 18 and await auf(m, "ZUZWEIT.freund.px === %d * TS && ZUZWEIT.freund.py === %d * TS" % tuple(o), 3000))
            await r.evaluate("() => ZUZWEIT.rufe(1)"); soll('Zuruf', await auf(m, "ZUZWEIT.freund.spruch && ZUZWEIT.freund.spruch.text === 'Komm mit!'")); await m.wait_for_timeout(300); await bild(m, 'zz_ruf'); await bild(r, 'zz_ruf2')
            await r.evaluate("() => ZUZWEIT.schenke('heiltee')"); soll('Geschenk', await auf(m, "SP.beutel.heiltee === 4") and await r.evaluate("SP.beutel.heiltee") == 2)
            await r.evaluate("() => ladeKarte('farnpfad', 8, 8, 0)"); soll('andere Karte', await auf(m, "ZUZWEIT.freund.karte === 'farnpfad'")); await m.wait_for_timeout(2500); await bild(m, 'zz_schild'); await m.evaluate("() => { ereignis(() => LG.auf('zuzweit')); }"); await m.wait_for_timeout(500); await bild(m, 'zz_seite'); await m.evaluate("() => KS.zu()"); await m.wait_for_timeout(200)
            soll('hingehen', await m.evaluate("ZUZWEIT.geh()") and await auf(m, "W.karte.id === 'farnpfad' && !W.wechsel"))
            # Gast lädt die Seite neu, danach geht es ohne zweites Ja weiter. Dann dasselbe beim Gastgeber
            for q, a, n, nm in ((r, m, 'Gast', 'Runa'), (m, r, 'Gastgeber', 'Mika')):
                await q.reload(); await q.wait_for_timeout(600); await q.evaluate(HILFE); await q.evaluate("([n, p]) => { LEITUNG.server = " + AMT + "; Z2.neu(n, 'farnpfad', 8, 9); }", [nm, PORT]); soll(n + ' kommt zurück', await auf(q, "ZUZWEIT.stand === 'da'", 32000) and await auf(a, "ZUZWEIT.stand === 'da'", 32000))
            await m.evaluate("() => ZUZWEIT.ende()"); soll('Ende', await auf(r, "ZUZWEIT.stand === 'aus' && !ZUZWEIT.freund") and await m.evaluate("ZUZWEIT.stand") == 'aus'); await b.close()
    finally:
        if amt: amt.terminate()
    print('GESAMT ' + ('FEHLER' if fehl else 'OK'))
asyncio.run(main())
