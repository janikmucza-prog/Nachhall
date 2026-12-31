# Haertetest: gezielte Ablaeufe und Zufallstasten, sammelt Fehler. Aufruf: python3 tools/haertetest.py
import asyncio, os, random
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ARGS = ['--no-sandbox','--disable-background-networking','--disable-component-update','--disable-sync','--no-first-run','--allow-file-access-from-files']
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=ARGS)
        pg = await b.new_page(viewport={'width': 1024, 'height': 768})
        logs = []
        pg.on('console', lambda m: logs.append(m.type + ': ' + m.text[:400]) if m.type in ('error','warning') and 'ERR_FILE_NOT_FOUND' not in m.text else None)
        pg.on('pageerror', lambda e: logs.append('PAGEERROR ' + str(e)[:500]))
        await pg.goto('file://' + ROOT + '/index.html'); await pg.wait_for_timeout(600); await pg.evaluate("typeof LANDBILD === 'undefined' ? 0 : LANDBILD.bereit().then(() => 0)")
        async def t(key, ms=60, hold=40):
            await pg.keyboard.down(key); await pg.wait_for_timeout(hold); await pg.keyboard.up(key); await pg.wait_for_timeout(ms)
        async def bis_frei(maxn=400, taste='Enter'):
            for i in range(maxn):
                if await pg.evaluate("K===null && UI.length===0 && sperre===0"): return i
                await t(taste, 50)
            return -1
        # Schnellstart ohne Vorspann
        await pg.evaluate("""(() => { UI.length = 0; SP = neuerStand('Test'); SP.flags.intro = 1; SP.flags.starter = 'Zündel'; SP.flags.boKampf = 1; SP.team = [neueKreatur(wesenNr('Zündel'), 15)]; gib('siegel', 60); gib('heiltee', 5); modus = 'welt'; ladeKarte('farnpfad', 8, 2, 0); })()""")
        await pg.wait_for_timeout(300)
        # A: Entwicklung nach Levelaufstieg
        await pg.evaluate("(() => { const k = SP.team[0]; k.ep = epFuerLevel(WESEN[k.nr].wachs, 16) - 5; wildKampf({nr: wesenNr('Raupert'), lv: 6}); })()")
        await pg.wait_for_timeout(900)
        for i in range(60):
            if await pg.evaluate("K===null"): break
            await t('Enter', 120)
        await pg.wait_for_timeout(300); await pg.screenshot(path=ROOT + '/shots/test_entwicklung.png')
        n = await bis_frei(300)
        print('A Entwicklung:', await pg.evaluate("JSON.stringify(SP.team.map(k=>WESEN[k.nr].name+' Lv'+k.lv+' '+k.att.map(a=>ATTACKEN[a.id].name).join('/')))"), 'frei nach', n)
        # B: Binden
        gebunden = 0
        for runde in range(6):
            await pg.evaluate("wildKampf({nr: wesenNr(['Tschilp','Nagwitz','Kerno','Mümmel','Raupert','Schuhu'][%d]), lv: 3})" % runde)
            await pg.wait_for_timeout(900)
            for i in range(120):
                if await pg.evaluate("K===null"): break
                oben = await pg.evaluate("UI.length ? (UI[UI.length-1].taste.toString().includes('spalten') ? 'wahl' : 'x') : ''")
                # Im Aktionsmenue nach rechts auf Siegel, sonst weiter
                istMenue = await pg.evaluate("UI.length===1 && K && !K.fx")
                if istMenue: await t('ArrowRight', 40)
                await t('Enter', 90)
            if runde == 0: await pg.screenshot(path=ROOT + '/shots/test_binden.png')
            await bis_frei(200)
        print('B Team:', await pg.evaluate("JSON.stringify(SP.team.map(k=>WESEN[k.nr].name+' Lv'+k.lv))"), 'Siegel', await pg.evaluate("SP.beutel.siegel"), 'Chronik', await pg.evaluate("Object.keys(SP.gebunden).length"))
        # C: Trainerkampf und Halle
        await pg.evaluate("(() => { SP.team[0].lv = 30; SP.team[0].kp = maxKP(SP.team[0]); ladeKarte('halle1', 5, 8, 1); })()"); await pg.wait_for_timeout(300)
        await pg.evaluate("EREIGNIS.pflanze(2)"); await bis_frei(50); await pg.evaluate("EREIGNIS.pflanze(8)"); await bis_frei(80)
        print('C Halle offen:', await pg.evaluate("!!SP.flags.halle1_offen + ' ' + KARTEN.halle1.z[3].join('')"))
        await pg.screenshot(path=ROOT + '/shots/test_halle.png')
        await pg.evaluate("ereignis(() => EREIGNIS.imme())"); 
        for i in range(700):
            if await pg.evaluate("K===null && UI.length===0 && sperre===0"): break
            await t('Enter', 45)
        print('C Zeichen:', await pg.evaluate("JSON.stringify(SP.zeichen) + ' Geld ' + SP.geld"))
        # D: Niederlage
        await pg.evaluate("(() => { SP.team.forEach((k,i) => { k.kp = i ? 0 : 1; k.lv = 2; }); ladeKarte('farnpfad', 8, 2, 0); wildKampf({nr: wesenNr('Fauch'), lv: 30}); })()"); await pg.wait_for_timeout(900)
        for i in range(300):
            if await pg.evaluate("K===null && UI.length===0 && sperre===0"): break
            await t('Enter', 45)
        print('D nach Niederlage:', await pg.evaluate("W.karte.id + ' KP ' + SP.team[0].kp"))
        # E: Speichern und Laden
        print('E gespeichert:', await pg.evaluate("speichern() + ' ' + (laden() ? laden().name : 'nichts')"))
        # F: Zufallstasten
        random.seed(7); keys = ['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Enter','Enter','x','m']
        await pg.evaluate("(() => { SP.team.forEach(k => { k.lv = 12; k.kp = maxKP(k); }); ladeKarte('wurzelheim', 8, 10, 0); })()")
        orte = ['wurzelheim:8:10','farnpfad:8:3','lianenfurt:5:3','dickichtweg:5:3','blaetterdach:11:3','rasthaus_l:4:4','kraemer_l:4:4','zelt:4:4','halle1:5:8','farnpfad:11:10','dickichtweg:9:7']
        for runde in range(len(orte)):
            o = orte[runde].split(':'); await pg.evaluate("(() => { if (K===null && UI.length===0 && sperre===0) ladeKarte('%s', %s, %s, 0); })()" % (o[0], o[1], o[2]))
            for i in range(90):
                k = random.choice(keys)
                if k.startswith('Arrow'): await t(k, 10, random.choice([60, 140, 280]))
                else: await t(k, 25, 30)
        await pg.screenshot(path=ROOT + '/shots/test_zufall.png')
        print('F Zufall fertig:', await pg.evaluate("JSON.stringify({karte:W.karte.id, K:K!==null, ui:UI.length, sperre, team:SP.team.length, geld:SP.geld})"))
        print('FEHLER:', len(logs)); [print('  ', l) for l in logs[:15]]
        await b.close()
asyncio.run(main())
