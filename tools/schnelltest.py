# Schnelltest: treibt das Spiel Bild fuer Bild ohne Echtzeit an und prueft die wichtigen Ablaeufe.
# Aufruf: python3 tools/schnelltest.py [A B C ...]   (ohne Angabe laufen alle Abschnitte)
import asyncio, os, sys, json
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ARGS = ['--no-sandbox', '--disable-background-networking', '--disable-component-update', '--disable-sync', '--no-first-run', '--allow-file-access-from-files']
HELFER = r"""
window.T = {
  fehler: [],
  weiter() { return new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = () => r(); c.port2.postMessage(0); }); },
  async bilder(n) { for (let i = 0; i < n; i++) { try { bild(); } catch (e) { T.fehler.push(String(e && e.stack || e).slice(0, 400)); } await T.weiter(); } },
  async taste(k, n) { druck(k, true); await T.bilder(2); druck(k, false); await T.bilder(n == null ? 4 : n); },
  frei() { return K === null && UI.length === 0 && sperre === 0; },
  async bisFrei(max, k) { for (let i = 0; i < (max || 2500); i++) { if (T.frei()) return i; await T.taste(k || 'a', 3); } return -1; },
  neu(lv) { UI.length = 0; K = null; SP = neuerStand('Test'); SP.flags.intro = 1; SP.flags.starter = 'Zündel'; SP.flags.boKampf = 1; const k = neueKreatur(wesenNr('Zündel'), lv || 15); k.att.sort((a, b) => (ATTACKEN[b.id].staerke || 0) - (ATTACKEN[a.id].staerke || 0)); SP.team = [k]; gib('siegel', 60); gib('heiltee', 5); modus = 'welt'; ladeKarte('farnpfad', 8, 2, 0); },
  team() { return SP.team.map(k => WESEN[k.nr].name + ' Lv' + k.lv + ' KP' + k.kp + '/' + maxKP(k)); },
};
const origErr = console.error; console.error = function () { T.fehler.push(([].map.call(arguments, a => String(a && a.stack || a)).join(' ') + ' @ ' + new Error().stack.split('\n').slice(2, 5).join(' | ')).slice(0, 600)); origErr.apply(console, arguments); };
0;
"""
ABSCHNITTE = {
'A': ("Entwicklung", r"""async () => { T.neu(15); const k = SP.team[0], w = WESEN[k.nr]; const ziel = w.evo && w.evo.lv; k.lv = ziel - 1; k.ep = epFuerLevel(w.wachs, ziel) - 3; k.kp = maxKP(k);
  wildKampf({ nr: wesenNr('Raupert'), lv: 8 }); await T.bilder(60); const n = await T.bisFrei(3000);
  return { ok: SP.team[0].nr !== k.nrAlt && WESEN[SP.team[0].nr].name !== 'Zündel' && n >= 0, team: T.team(), schritte: n, zielLv: ziel }; }"""),
'B': ("Binden und Gehege", r"""async () => { T.neu(15); const namen = ['Tschilp', 'Nagwitz', 'Kerno', 'Mümmel', 'Raupert', 'Schuhu', 'Tschilp', 'Kerno']; let haenger = 0;
  for (const nm of namen) { wildKampf({ nr: wesenNr(nm), lv: 3 }); await T.bilder(60);
    for (let i = 0; i < 900 && !T.frei(); i++) { const oben = UI[UI.length - 1]; if (K && oben && oben.merk === 'kampf') { await T.taste('right', 2); await T.taste('a', 3); } else await T.taste('a', 3); }
    if (!T.frei()) haenger++; }
  return { ok: haenger === 0 && SP.team.length === 6 && SP.gehege.length >= 1, team: T.team(), gehege: SP.gehege.length, siegel: SP.beutel.siegel, chronik: Object.keys(SP.gebunden).length, haenger }; }"""),
'C': ("Halle und Zeichen", r"""async () => { T.neu(34); ladeKarte('halle1', 5, 8, 1); await T.bilder(10);
  ereignis(() => EREIGNIS.pflanze(2)); await T.bisFrei(300); ereignis(() => EREIGNIS.pflanze(8)); await T.bisFrei(300);
  const offen = !!SP.flags.halle1_offen, reihe = KARTEN.halle1.z[3].join('');
  ereignis(() => EREIGNIS.imme()); await T.bilder(20); const n = await T.bisFrei(4000);
  return { ok: offen && SP.zeichen.length === 1 && n >= 0, offen, reihe, zeichen: SP.zeichen, geld: SP.geld, team: T.team(), schritte: n }; }"""),
'D': ("Niederlage", r"""async () => { T.neu(3); SP.geld = 400; SP.team[0].kp = 1; wildKampf({ nr: wesenNr('Fauch'), lv: 30 }); await T.bilder(60); const n = await T.bisFrei(3000);
  return { ok: n >= 0 && SP.team[0].kp > 0 && SP.geld < 400, karte: W.karte.id, geld: SP.geld, team: T.team(), schritte: n }; }"""),
'E': ("Speichern und Laden", r"""async () => { T.neu(12); SP.geld = 777; ladeKarte('lianenfurt', 5, 3, 0); const ok1 = speichern(); const s = laden();
  return { ok: !!ok1 && s && s.geld === 777 && s.karte === 'lianenfurt' && s.team.length === 1, gespeichert: ok1, karte: s && s.karte }; }"""),
'F': ("Trainer, Flucht, Beutel, Tausch", r"""async () => { T.neu(20); const aus = {};
  // Flucht
  wildKampf({ nr: wesenNr('Tschilp'), lv: 2 }); await T.bilder(60);
  for (let i = 0; i < 400 && !T.frei(); i++) { const oben = UI[UI.length - 1]; if (K && oben && oben.merk === 'kampf') { await T.taste('down', 2); await T.taste('right', 2); await T.taste('a', 3); } else await T.taste('a', 3); }
  aus.flucht = T.frei();
  // Trainer auf dem Weg
  const mitKampf = []; for (const id in KARTEN) for (const f of KARTEN[id].figuren || []) if (f.kampf) mitKampf.push([id, f]);
  aus.trainer = mitKampf.length; let gewonnen = 0;
  for (const [id, f] of mitKampf) { ladeKarte(id, 1, 1, 0); const fig = W.fig.find(q => q.id === f.id) || f; SP.team.forEach(k => { k.kp = maxKP(k); }); trainerKampf(fig, false); await T.bilder(30); const n = await T.bisFrei(4000); if (n >= 0 && SP.flags['k_' + f.id]) gewonnen++; }
  aus.gewonnen = gewonnen;
  // Beutel: Heiltee im Menue
  ladeKarte('farnpfad', 8, 2, 0); SP.team[0].kp = 1; await T.taste('m', 6); aus.menueOffen = UI.length > 0;
  for (let i = 0; i < 12; i++) await T.taste('b', 3); aus.menueZu = T.frei();
  // zweite Kreatur und Tausch im Kampf
  SP.team.push(neueKreatur(wesenNr('Tschilp'), 18)); SP.team[0].kp = maxKP(SP.team[0]);
  wildKampf({ nr: wesenNr('Raupert'), lv: 4 }); await T.bilder(60); let getauscht = false;
  for (let i = 0; i < 600 && !T.frei(); i++) { const oben = UI[UI.length - 1]; if (K && oben && oben.merk === 'kampf' && !getauscht) { await T.taste('down', 2); await T.taste('a', 4); await T.taste('down', 2); await T.taste('a', 4); await T.taste('a', 4); getauscht = true; } else await T.taste('a', 3); }
  aus.tauschFrei = T.frei();
  aus.ok = aus.flucht && aus.gewonnen === aus.trainer && aus.menueOffen && aus.menueZu && aus.tauschFrei; aus.team = T.team(); return aus; }"""),
'G': ("Haendler und Rasthaus", r"""async () => { T.neu(10); SP.geld = 1000; const aus = {};
  ladeKarte('rasthaus_l', 4, 4, 1); SP.team[0].kp = 1; ereignis(() => EREIGNIS.rasthaus()); await T.bilder(10); await T.bisFrei(600); aus.geheilt = SP.team[0].kp === maxKP(SP.team[0]);
  ladeKarte('kraemer_l', 4, 4, 1); const vor = JSON.stringify(SP.beutel); ereignis(() => EREIGNIS.kraemer()); await T.bilder(10);
  for (let i = 0; i < 6; i++) await T.taste('a', 4); for (let i = 0; i < 30 && !T.frei(); i++) await T.taste('b', 4);
  aus.haendlerFrei = T.frei(); aus.beutel = SP.beutel; aus.geld = SP.geld; aus.gekauft = JSON.stringify(SP.beutel) !== vor;
  aus.ok = aus.geheilt && aus.haendlerFrei; return aus; }"""),
'Z': ("Zufallstasten auf allen Karten", r"""async () => { T.neu(14); SP.team.push(neueKreatur(wesenNr('Tschilp'), 12)); SP.geld = 900; let z = 12345; const zuf = (n) => { z = (z * 1103515245 + 12345) & 0x7fffffff; return z % n; };
  const tasten = ['up', 'down', 'left', 'right', 'up', 'down', 'left', 'right', 'a', 'a', 'a', 'b', 'm']; const orte = []; let haenger = 0, kaempfe = 0;
  for (const id in KARTEN) { const k = KARTEN[id]; for (let v = 0; v < 2; v++) { let gef = null; for (let n = 0; n < 200 && !gef; n++) { const x = zuf(k.w), y = zuf(k.h); if (!FEST.includes(k.z[y][x]) && k.z[y][x] !== 'L') gef = [id, x, y]; } if (gef) orte.push(gef); } }
  for (const [id, x, y] of orte) { if (!T.frei()) { const n = await T.bisFrei(1500, 'b'); if (n < 0) { const m = await T.bisFrei(3000, 'a'); if (m < 0) { haenger++; T.haengt = { karte: W.karte.id, x: W.s.x, y: W.s.y, K: !!K, sperre, ui: UI.map(f => f.merk || Object.keys(f).join(',')), wartende: wartende.length, fx: K && K.fx && K.fx.art }; UI.length = 0; K = null; sperre = 0; } } }
    SP.team.forEach(k => { k.kp = maxKP(k); }); ladeKarte(id, x, y, 0);
    for (let i = 0; i < 260; i++) { const t = tasten[zuf(tasten.length)]; if (K) kaempfe++; druck(t, true); await T.bilder(2 + zuf(18)); druck(t, false); await T.bilder(1); } }
  const n = await T.bisFrei(1500, 'b'); const m = n < 0 ? await T.bisFrei(4000, 'a') : n;
  return { ok: haenger === 0 && m >= 0 && T.fehler.length === 0, orte: orte.length, haengt: T.haengt, haenger, kampfBilder: kaempfe, ende: m, karte: W.karte.id, team: T.team(), geld: SP.geld }; }"""),
}
for nr, saat in (('Z2', '987'), ('Z3', '424242')):
    ABSCHNITTE[nr] = (ABSCHNITTE['Z'][0] + ' ' + nr, ABSCHNITTE['Z'][1].replace('12345;', saat + ';'))
async def main():
    wahl = [a for a in sys.argv[1:] if a in ABSCHNITTE] or list(ABSCHNITTE)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=ARGS)
        pg = await b.new_page(viewport={'width': 1024, 'height': 768})
        seitenfehler = []
        pg.on('pageerror', lambda e: seitenfehler.append(str(e)[:400]))
        await pg.add_init_script("window.__ohneSchleife = true;")
        await pg.goto('file://' + ROOT + '/index.html'); await pg.wait_for_timeout(500)
        await pg.evaluate(HELFER)
        alles_ok = True
        for a in wahl:
            name, code = ABSCHNITTE[a]
            try:
                erg = await asyncio.wait_for(pg.evaluate(code), 400)
            except Exception as e:
                erg = {'ok': False, 'abbruch': str(e)[:300]}
            fehler = await pg.evaluate("T.fehler.splice(0)")
            ok = bool(erg.get('ok')) and not fehler
            alles_ok = alles_ok and ok
            print(('OK   ' if ok else 'FEHL ') + a + ' ' + name + ': ' + json.dumps(erg, ensure_ascii=False)[:700])
            for f in fehler[:6]: print('     Fehler: ' + f[:600])
            if a in sys.argv[1:] and '--bild' in sys.argv: await pg.screenshot(path=ROOT + '/shots/test_' + a + '.png')
        for f in seitenfehler[:6]: print('Seitenfehler: ' + f)
        print('GESAMT ' + ('OK' if alles_ok and not seitenfehler else 'FEHLER'))
        await b.close()
asyncio.run(main())
