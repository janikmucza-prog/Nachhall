# Menuebild: macht Bilder von allen Menueseiten. Aufruf: python3 tools/menuebild.py ausgabeordner [breite hoehe [name ...]]
import asyncio, os, sys
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUS = sys.argv[1] if len(sys.argv) > 1 else ROOT + '/shots'
B, H = (int(sys.argv[2]), int(sys.argv[3])) if len(sys.argv) > 3 else (1024, 768)
ARGS = ['--no-sandbox', '--disable-background-networking', '--disable-component-update', '--disable-sync', '--no-first-run', '--allow-file-access-from-files']
VOR = r"""(async () => {
  if (KS.offen) KS.zu(); for (let i = 0; i < 3; i++) await new Promise(r => setTimeout(r, 0)); UI.length = 0; sperre = 0; K = null; SP = neuerStand('Jaro'); SP.flags.intro = 1; SP.zeit = 7300; SP.geld = 2480; SP.zeichen = ['Wimmelzeichen']; SP.post = [1, 2, 3, 5, 8];
  SP.team = [['Lohfang', 18], ['Tschilp', 12], ['Kerno', 9], ['Schuhu', 14], ['Hangel', 11]].map(([n, l]) => neueKreatur(wesenNr(n), l)); SP.team[1].kp = Math.ceil(maxKP(SP.team[1]) * 0.4); SP.team[2].kp = 0; SP.team[3].zustand = { art: Object.keys(ZUSTAND_NAME)[0], t: 3 };
  for (const [i, n] of [['siegel', 12], ['silbersiegel', 3], ['goldsiegel', 1], ['heiltee', 5], ['kraeutersud', 2], ['klartee', 1], ['weckwurz', 1], ['glutkern', 1], ['flutperle', 1], ['lichtsplitter', 1], ['frostkristall', 1]]) SP.beutel[i] = n;
  for (const nr of [1, 4, 5, 7, 10, 11, 13, 14, 15, 19, 23, 25, 30, 33, 64, 123, 128]) SP.gesehen[nr] = 1; for (const nr of [4, 5, 10, 13, 25, 33, 128]) SP.gebunden[nr] = 1;
  modus = 'welt'; ladeKarte('wurzelheim', 8, 12, 0); for (let i = 0; i < 3; i++) bild(); return 0; })()"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=ARGS)
        cx = await b.new_context(viewport={'width': B, 'height': H}, has_touch=True, is_mobile=True, device_scale_factor=2)
        pg = await cx.new_page(); pg.on('pageerror', lambda e: print('SEITENFEHLER', str(e)[:300])); pg.on('console', lambda m: m.type == 'error' and 'ERR_' not in m.text and print('KONSOLE', m.text[:300]))
        await pg.add_init_script("window.__ohneSchleife = true;"); await pg.goto('file://' + ROOT + '/index.html'); await pg.wait_for_timeout(700); await pg.evaluate("typeof LANDBILD === 'undefined' ? 0 : LANDBILD.bereit().then(() => 0)")
        async def zeig(name, code, n=30):
            await pg.evaluate(VOR); await pg.evaluate("(async () => { " + code + "; for (let i = 0; i < %d; i++) { bild(); await new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); }); } return 0; })()" % n)
            await pg.wait_for_timeout(60); await pg.evaluate("KS.offen && KS.male()"); await pg.screenshot(path=AUS + '/menue_' + name + '.png')
        nur = sys.argv[4:]
        for name, code in SEITEN:
            if not nur or name in nur: await zeig(name, code)
        await b.close()
lg = lambda seite, o='undefined': "SP.flags.starter = 'Lohfang'; SP.beutel.kochbuch = SP.beutel.angel_buch = SP.beutel.graben_buch = SP.beutel.angel_rute1 = 1; SP.gehege = [3, 8, 15, 21, 33, 40, 52].map((n, i) => neueKreatur(n, 9 + i)); ereignis(() => LG.auf('%s', %s))" % (seite, o)
SEITEN = [('lager', lg('lager')), ('beutel', lg('beutel')), ('steine', lg('beutel', "{ fach: 'entwicklung' }")), ('heilen', lg('heilen')), ('kreatur', lg('kreatur', '{ k: SP.team[0] }')), ('werte', lg('kreatur', "{ k: SP.team[0], reiter: 'werte' }")), ('wesen', lg('kreatur', "{ k: SP.team[3], reiter: 'wesen' }")), ('attwahl', lg('attwahl', '{ k: SP.team[0], platz: 1 }')),
          ('gehege', lg('gehege')), ('zeichen', lg('zeichen')), ('wegkunst', lg('zeichen', "{ teil: 'kunst' }")), ('ausweis', lg('ausweis')), ('optionen', lg('optionen')), ('buecher', lg('buecher')), ('truhe', lg('truhe')), ('chronik', lg('chronik', '{ nr: 4 }')), ('chronik_neu', lg('chronik', '{ nr: 6 }')), ('ziele', lg('tagebuch', "{ teil: 'ziele' }")), ('brief', lg('tagebuch', "{ teil: 'briefe', an: 'b3' }")), ('revanche', lg('tagebuch', "{ teil: 'revanche' }")),
          ('kochbuch', lg('kochbuch')), ('fangbuch', lg('fangbuch')), ('grabbuch', lg('grabbuch')), ('laden', "ladeKarte('kraemer_l', 4, 4, 1); ereignis(() => LG.auf('laden', { wer: 'Krämer', waren: kraemerWaren(), kauftAn: true, saat: BEET.ladenSaat() }))"), ('teamwahl', "ereignis(() => teamListe({ titel: 'Wer?' }))"),
          ('brief_fund', "zeigeBrief(3)"), ('aufstieg', "ladeKarte('farnpfad', 8, 4, 0); wildKampf({ nr: wesenNr('Raupert'), lv: 5 }); for (let i = 0; i < 160; i++) bild(); { const k = SP.team[1], v = [0,1,2,3,4,5].map(i => wertVon(k, i)); k.lv++; zeigeAufstieg(k, v); } for (let i = 0; i < 20; i++) bild()"), ('verwachsen', "ladeKarte('verwachsen', 11, 4, 1); W.titelT = 0")]
if __name__ == '__main__': asyncio.run(main())
