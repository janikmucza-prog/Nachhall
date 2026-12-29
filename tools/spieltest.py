# Spielt das Spiel im echten Browser an und macht Bilder. Aufruf: python3 tools/spieltest.py
import asyncio, sys, os
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox','--disable-background-networking','--disable-component-update','--disable-sync','--no-first-run','--allow-file-access-from-files'])
        pg = await b.new_page(viewport={'width': 1024, 'height': 768})
        logs = []
        pg.on('console', lambda m: logs.append(m.type + ': ' + m.text))
        pg.on('pageerror', lambda e: logs.append('PAGEERROR ' + str(e)))
        await pg.goto('file://' + ROOT + '/index.html')
        await pg.wait_for_timeout(800)
        n = [0]
        async def shot(name):
            n[0] += 1; await pg.screenshot(path=f'{ROOT}/shots/spiel_{n[0]:02d}_{name}.png')
        async def t(key, ms=140, hold=60):
            await pg.keyboard.down(key); await pg.wait_for_timeout(hold); await pg.keyboard.up(key); await pg.wait_for_timeout(ms)
        async def geh(key, felder):
            await pg.keyboard.down(key); await pg.wait_for_timeout(int(felder * 16 * 1000 / 60) + 40); await pg.keyboard.up(key); await pg.wait_for_timeout(220)
        async def weiter(k=6):
            for _ in range(k): await t('Enter', 260)
        await shot('titel')
        await t('Enter'); await weiter(8)          # Neues Spiel, Vorspann
        await shot('name')
        await t('Enter'); await pg.wait_for_timeout(500); await weiter(4)
        await shot('zuhause')
        stand = await pg.evaluate("JSON.stringify({karte:W.karte.id,x:W.s.x,y:W.s.y,ui:UI.length,sperre})"); print('nach Start', stand)
        # zur Tuer hinaus
        await geh('ArrowDown', 3); await pg.wait_for_timeout(400)
        print('draussen', await pg.evaluate("JSON.stringify({karte:W.karte.id,x:W.s.x,y:W.s.y})"))
        await shot('wurzelheim')
        # direkter Sprung ins Zelt fuer den Test
        await pg.evaluate("ladeKarte('zelt',4,4,1)"); await pg.wait_for_timeout(300)
        await t('Enter'); await pg.wait_for_timeout(400); await shot('korb')
        await t('Enter', 400); await weiter(8); await pg.wait_for_timeout(600)
        print('team', await pg.evaluate("JSON.stringify({team:SP.team.map(k=>WESEN[k.nr].name+' Lv'+k.lv+' KP'+k.kp),beutel:SP.beutel,ui:UI.length,sperre})"))
        await shot('zelt')
        # Kampf gegen wilde Kreatur direkt starten
        await pg.evaluate("ladeKarte('farnpfad',8,2,0)"); await pg.wait_for_timeout(500); await shot('farnpfad')
        await pg.evaluate("wildKampf({nr:wesenNr('Tschilp'),lv:3})"); await pg.wait_for_timeout(1400); await shot('kampf_start')
        await t('Enter', 500); await shot('kampf_menue')
        await t('Enter', 400); await shot('kampf_attacken')
        await t('Enter', 600)
        for i in range(14): await t('Enter', 420)
        await shot('kampf_runde')
        for i in range(40):
            if await pg.evaluate("K===null"): break
            await t('Enter', 380)
        print('nach Kampf', await pg.evaluate("JSON.stringify({K:K===null,team:SP.team.map(k=>WESEN[k.nr].name+' Lv'+k.lv+' KP'+k.kp+' EP'+k.ep),ui:UI.length,sperre})"))
        # Menue
        await pg.wait_for_timeout(600); await t('m', 700); await shot('lager')
        async def auf(seite, name, o='undefined'):
            await pg.evaluate("(q) => { LG.geh(q[0], eval('(' + q[1] + ')')); }", [seite, o]); await pg.wait_for_timeout(400); print(name, await pg.evaluate("KS.stand().seite")); await shot(name); await t('x', 300); print('zurück', await pg.evaluate("KS.stand().seite"))
        await auf('beutel', 'beutel'); await auf('kreatur', 'kreatur', '{ k: SP.team[0] }'); await auf('buecher', 'buecher'); await auf('chronik', 'chronik')
        await t('m', 400); print('zu', await pg.evaluate("JSON.stringify({ui:UI.length,sperre,offen:KS.offen})"))
        for l in logs[:25]: print('LOG', l)
        await b.close()
asyncio.run(main())
