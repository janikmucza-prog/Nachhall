# Malt das Lager in allen Groessen und prueft Schilder, Schrift, Tippflaechen, Feuer, Tempo und Speicher (tools/lagertest.js).
# Aufruf: python3 tools/lagertest.py [ordner]   Mit Ordner legt es dort ein Bild je Groesse ab.
import asyncio, json, os, sys
from playwright.async_api import async_playwright
WURZEL = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HELFER = open(WURZEL + '/tools/schnelltest.py').read().split('HELFER = r"""')[1].split('"""')[0]
async def main():
    ordner = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else ''
    if ordner: os.makedirs(ordner, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--allow-file-access-from-files'])
        s = await (await b.new_context(viewport={'width': 960, 'height': 1200}, device_scale_factor=2)).new_page(); fehler = []
        s.on('pageerror', lambda e: fehler.append(str(e)[:300]) if 'clientWidth' not in str(e) else None)   # beim Bild je Groesse ist das Spiel absichtlich weg
        async def foto(pfad, w, h): await s.screenshot(path=pfad, clip={'x': 0, 'y': 0, 'width': w, 'height': h})
        await s.expose_function('foto', foto); await s.add_init_script('window.__ohneSchleife = true;')
        await s.goto('file://' + WURZEL + '/index.html'); await s.wait_for_timeout(500); await s.evaluate(HELFER)
        r = await asyncio.wait_for(s.evaluate(open(WURZEL + '/tools/lagertest.js').read(), ordner), 900); await b.close()
    r['meldungen'] += ['Seitenfehler ' + f for f in fehler]
    for k, v in r.items():
        if k != 'meldungen': print(k + ':', json.dumps(v, ensure_ascii=False))
    print('\n'.join(r['meldungen']) or 'Lager: alles in Ordnung'); sys.exit(1 if r['meldungen'] else 0)
asyncio.run(main())
