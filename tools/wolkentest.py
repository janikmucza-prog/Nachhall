# Prueft den Spielstand im Konto mit einer nachgebauten Claude Umgebung. Aufruf: python3 tools/wolkentest.py
import asyncio, os, json
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ARGS = ['--no-sandbox', '--disable-background-networking', '--disable-component-update', '--disable-sync', '--no-first-run', '--allow-file-access-from-files']
ATTRAPPE = """
window.__wolke = { daten: %s, geschrieben: 0, warte: %d };
window.claude = { use: async (n) => { await new Promise(r => setTimeout(r, window.__wolke.warte));
  if (n === 'user') return { id: async () => 'u1' };
  if (n === 'db') return { doc: (pfad) => ({ pfad, get: async () => { const d = window.__wolke.daten; return { exists: !!d, data: () => d, metadata: { fromCache: false } }; }, set: async (d) => { window.__wolke.daten = JSON.parse(JSON.stringify(d)); window.__wolke.geschrieben++; window.__wolke.pfad = pfad; } }) };
  return null; } };
"""
async def seite(b, daten, warte, lokal=None):
    cx = await b.new_context(viewport={'width': 1024, 'height': 768}); pg = await cx.new_page()
    fehler = []; pg.on('pageerror', lambda e: fehler.append(str(e)[:300]))
    await pg.add_init_script(ATTRAPPE % (json.dumps(daten), warte))
    if lokal is not None: await pg.add_init_script("try { if (!localStorage.getItem('nachhall_spielstand_v1')) localStorage.setItem('nachhall_spielstand_v1', %s); } catch (e) {}" % json.dumps(json.dumps(lokal)))
    await pg.goto('file://' + ROOT + '/index.html'); return cx, pg, fehler
async def t(pg, key, ms=250):
    await pg.keyboard.down(key); await pg.wait_for_timeout(60); await pg.keyboard.up(key); await pg.wait_for_timeout(ms)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=ARGS); ok = True
        # Vorlage fuer einen Stand
        cx, pg, f = await seite(b, None, 10); await pg.wait_for_timeout(900)
        stand = json.loads(await pg.evaluate("(() => { const s = neuerStand('Wolki'); s.flags.intro = 1; s.team = [neueKreatur(wesenNr('Zündel'), 9)]; s.karte = 'farnpfad'; s.x = 8; s.y = 3; s.gespeichert = 2000; return JSON.stringify(s); })()"))
        # 1: leeres Konto, neues Spiel, es wird von selbst ins Konto geschrieben
        await t(pg, 'Enter', 400)
        for i in range(14): await t(pg, 'Enter', 220)
        await pg.wait_for_timeout(500)
        e = await pg.evaluate("JSON.stringify({bereit: WOLKE.bereit, modus, geschrieben: window.__wolke.geschrieben, pfad: window.__wolke.pfad, name: window.__wolke.daten && JSON.parse(window.__wolke.daten.stand).name})")
        e = json.loads(e); gut = e['bereit'] and e['modus'] == 'welt' and e['geschrieben'] >= 1 and e['pfad'] == 'data/users/u1/spielstand'; ok = ok and gut and not f
        print(('OK   ' if gut and not f else 'FEHL ') + '1 leeres Konto, neues Spiel:', e, f); await cx.close()
        # 2: Stand im Konto, keiner im Browser: Weiterspielen laedt ihn
        cx, pg, f = await seite(b, {'v': 1, 't': 2000, 'stand': json.dumps(stand)}, 300); await pg.wait_for_timeout(1500)
        await t(pg, 'Enter', 500)
        e = json.loads(await pg.evaluate("JSON.stringify({modus, name: SP && SP.name, karte: W && W.karte.id, frage: WOLKE.frage})"))
        gut = e['modus'] == 'welt' and e['name'] == 'Wolki' and e['karte'] == 'farnpfad'; ok = ok and gut and not f
        print(('OK   ' if gut and not f else 'FEHL ') + '2 Stand aus dem Konto:', e, f); await cx.close()
        # 3: Konto antwortet spaet und ist neuer als der Stand im Browser: einmal fragen, dann laden
        alt = dict(stand); alt['name'] = 'Alt'; alt['gespeichert'] = 1000; alt['karte'] = 'wurzelheim'; alt['x'] = 8; alt['y'] = 10
        cx, pg, f = await seite(b, {'v': 1, 't': 9000, 'stand': json.dumps(stand)}, 5500, alt); await pg.wait_for_timeout(4800)
        await t(pg, 'Enter', 600)
        vor = json.loads(await pg.evaluate("JSON.stringify({name: SP && SP.name, geschrieben: window.__wolke.geschrieben})"))
        await pg.wait_for_timeout(2600)
        mitte = json.loads(await pg.evaluate("JSON.stringify({ui: UI.map(f => f.merk || ''), frage: WOLKE.frage})"))
        await t(pg, 'Enter', 300); await t(pg, 'Enter', 600)
        e = json.loads(await pg.evaluate("JSON.stringify({name: SP && SP.name, karte: W && W.karte.id, frage: WOLKE.frage, ui: UI.length})"))
        gut = vor['name'] == 'Alt' and vor['geschrieben'] == 0 and e['name'] == 'Wolki' and e['karte'] == 'farnpfad' and not e['frage']; ok = ok and gut and not f
        print(('OK   ' if gut and not f else 'FEHL ') + '3 späte Antwort:', vor, mitte, e, f); await cx.close()
        # 4: ohne Claude Umgebung bleibt alles beim Browser
        cx = await b.new_context(viewport={'width': 1024, 'height': 768}); pg = await cx.new_page(); await pg.goto('file://' + ROOT + '/index.html'); await pg.wait_for_timeout(700)
        e = json.loads(await pg.evaluate("JSON.stringify({bereit: WOLKE.bereit, ui: UI.map(f => f.merk || 'wahl')})")); gut = not e['bereit'] and e['ui'] == ['wahl']; ok = ok and gut
        print(('OK   ' if gut else 'FEHL ') + '4 ohne Konto:', e); await cx.close()
        print('GESAMT ' + ('OK' if ok else 'FEHLER')); await b.close()
asyncio.run(main())
