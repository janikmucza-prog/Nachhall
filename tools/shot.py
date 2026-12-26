import asyncio, sys
from playwright.async_api import async_playwright
# Aufruf: shot.py URL ausgabe.png [breite hoehe] [element]
async def main():
    url, out = sys.argv[1], sys.argv[2]
    w = int(sys.argv[3]) if len(sys.argv) > 3 else 1024
    h = int(sys.argv[4]) if len(sys.argv) > 4 else 768
    sel = sys.argv[5] if len(sys.argv) > 5 else None
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox','--disable-background-networking','--disable-component-update','--disable-sync','--no-first-run','--disable-default-apps'])
        pg = await b.new_page(viewport={'width': w, 'height': h})
        logs = []
        pg.on('console', lambda m: logs.append(m.text))
        pg.on('pageerror', lambda e: logs.append('PAGEERROR ' + str(e)))
        await pg.goto(url)
        await pg.wait_for_timeout(600)
        if sel:
            await pg.locator(sel).screenshot(path=out)
        else:
            await pg.screenshot(path=out, full_page=True)
        print('title:', await pg.title())
        for l in logs[:30]: print('LOG', l)
        await b.close()
asyncio.run(main())
