# Updatetest: Leiste, Speichern, Neuladen und Weiterspielen, einmal als Webseite (version.json) und einmal als Claude Artefakt (nachgestellte Datenbank)
import asyncio, os, shutil, subprocess, sys, tempfile, json, re
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
async def main():
    d = tempfile.mkdtemp(); [shutil.copytree(ROOT + '/' + n, d + '/' + n) for n in ('js', 'fonts')]; [shutil.copy(ROOT + '/' + n, d) for n in ('index.html', 'version.json')]
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8765', '--directory', d, '--bind', '127.0.0.1'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); await asyncio.sleep(1); gut = True
    def melde(ok, n, w=''):
        nonlocal gut; gut = gut and bool(ok); print('OK  ' if ok else 'FEHL', n, w)
    v = json.load(open(d + '/version.json'))['v']; start = "SP=neuerStand('Test');SP.flags.intro=1;SP.flags.starter='Zündel';SP.team=[neueKreatur(wesenNr('Zündel'),9)];SP.geld=4321;UI.length=0;modus='welt';ladeKarte('farnpfad',8,4,0);0"
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--proxy-server=direct://'])
            cx = await b.new_context(viewport={'width': 1024, 'height': 768}, has_touch=True, is_mobile=True); pg = await cx.new_page(); fehler = []; pg.on('pageerror', lambda e: fehler.append(str(e)))
            await pg.goto('http://127.0.0.1:8765/index.html'); await pg.wait_for_timeout(1500); await pg.evaluate(start)
            melde(await pg.locator('#update').is_hidden(), 'ohne Update keine Leiste')
            s = open(d + '/js/09_update.js').read(); open(d + '/js/09_update.js', 'w').write(re.sub(r'SPIEL_V = \d+', 'SPIEL_V = %d' % (v + 1), s)); open(d + '/version.json', 'w').write('{"v":%d}' % (v + 1))
            await pg.evaluate("document.dispatchEvent(new Event('visibilitychange'))"); await pg.wait_for_timeout(700)
            melde(await pg.locator('#update').is_visible(), 'Leiste erscheint', await pg.locator('#updatetext').inner_text()); await pg.screenshot(path=ROOT + '/shots/update.png')
            r = await pg.evaluate("(()=>{const a=document.getElementById('update').getBoundingClientRect(),c=document.getElementById('bild').getBoundingClientRect();return [a.bottom,c.top]})()"); melde(r[0] <= r[1] + 1, 'Leiste liegt ueber dem Bild', r)
            await pg.locator('#updateknopf').tap(); await pg.wait_for_timeout(3500)
            r = await pg.evaluate("({v:SPIEL_V,geld:SP&&SP.geld,karte:W&&W.karte.id,modus,leiste:!document.getElementById('update').hidden})"); melde(r == {'v': v + 1, 'geld': 4321, 'karte': 'farnpfad', 'modus': 'welt', 'leiste': False}, 'neu geladen und weitergespielt', r)
            # von selbst, aber nicht im Kampf
            open(d + '/js/09_update.js', 'w').write(re.sub(r'SPIEL_V = \d+', 'SPIEL_V = %d' % (v + 2), s)); open(d + '/version.json', 'w').write('{"v":%d}' % (v + 2)); await pg.evaluate("document.dispatchEvent(new Event('visibilitychange'))"); await pg.wait_for_timeout(500)
            await pg.evaluate("wildKampf({nr:wesenNr('Raupert'),lv:2});UPDATE.rest=0;0"); await pg.wait_for_timeout(2500); r = await pg.evaluate("[SPIEL_V, !!K, document.getElementById('updatetext').textContent]"); melde(r[0] == v + 1 and r[1] and 'Kampf' in r[2], 'wartet im Kampf', r)
            await pg.evaluate("K=null;UI.length=0;sperre=0;0"); await pg.wait_for_timeout(4500); r = await pg.evaluate("[SPIEL_V, W&&W.karte.id]"); melde(r == [v + 2, 'farnpfad'], 'laedt danach von selbst', r); melde(not fehler, 'keine Seitenfehler', fehler[:2]); await cx.close()
            # Artefakt: Eintrag kommt vor der neuen Fassung, es darf keine Schleife geben
            cx = await b.new_context(); pg = await cx.new_page(); lade = []; pg.on('load', lambda _: lade.append(1))
            await pg.add_init_script("window.claude={use:async n=>n==='db'?{doc:p=>({get:async()=>({exists:false,metadata:{}}),set:async()=>{},onSnapshot:f=>{setTimeout(()=>f(p==='spiel/update'?{exists:true,data:()=>({v:99})}:{exists:false}),400);return()=>{}}})}:n==='user'?{id:async()=>'u1'}:null}")
            await pg.goto('http://127.0.0.1:8765/index.html'); await pg.wait_for_timeout(1500); await pg.evaluate(start); await pg.evaluate("UPDATE.rest=0;0"); await pg.wait_for_timeout(9000)
            r = await pg.evaluate("[document.getElementById('updatetext').textContent, W&&W.karte.id]"); melde(len(lade) == 2 and 'eingespielt' in r[0] and r[1] == 'farnpfad', 'Artefakt: genau einmal neu geladen', [len(lade), r]); await b.close()
    finally: srv.terminate()
    print('GESAMT ' + ('OK' if gut else 'FEHLER'))
asyncio.run(main())
