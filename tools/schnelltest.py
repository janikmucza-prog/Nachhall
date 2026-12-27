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
  neu(lv) { UI.length = 0; K = null; SP = neuerStand('Test'); SP.flags.intro = 1; SP.flags.beben = 1; SP.flags.starter = 'Zündel'; SP.flags.boKampf = 1; const k = neueKreatur(wesenNr('Zündel'), lv || 15); k.att.sort((a, b) => (ATTACKEN[b.id].staerke || 0) - (ATTACKEN[a.id].staerke || 0)); SP.team = [k]; gib('siegel', 60); gib('heiltee', 5); modus = 'welt'; ladeKarte('farnpfad', 8, 2, 0); },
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
'F': ("Trainer, Flucht, Beutel, Tausch", r"""async () => { T.neu(30); const aus = {};
  // Flucht
  wildKampf({ nr: wesenNr('Tschilp'), lv: 2 }); await T.bilder(60);
  for (let i = 0; i < 400 && !T.frei(); i++) { const oben = UI[UI.length - 1]; if (K && oben && oben.merk === 'kampf') { await T.taste('down', 2); await T.taste('right', 2); await T.taste('a', 3); } else await T.taste('a', 3); }
  aus.flucht = T.frei();
  // Trainer auf dem Weg
  const mitKampf = []; for (const id in KARTEN) for (const f of KARTEN[id].figuren || []) if (f.kampf) mitKampf.push([id, f]);
  aus.trainer = mitKampf.length; let gewonnen = 0; SP.team = [SP.team[0], neueKreatur(wesenNr('Farnwedel'), 28), neueKreatur(wesenNr('Voltgrille'), 28)];   // der Testspieler drueckt nur die erste Attacke, darum drei Typen
  for (const [id, f] of mitKampf) { ladeKarte(id, 1, 1, 0); const fig = W.fig.find(q => q.id === f.id) || f, hoch = Math.max(...f.kampf.team.map(m => m[1])) + 6; SP.team = (hoch > 26 ? ['Zwölfender', 'Donnerwolf', 'Haifürst', 'Felsgrimm'] : ['Lohfang', 'Farnwedel', 'Voltgrille']).map(n => { const k = neueKreatur(wesenNr(n), hoch + 4); k.att.sort((x, y) => (ATTACKEN[y.id].staerke || 0) - (ATTACKEN[x.id].staerke || 0)); return k; }); SP.team.forEach(k => { k.kp = maxKP(k); k.zustand = null; k.att.forEach(a => { a.e = 20; }); }); trainerKampf(fig, false); await T.bilder(30); const n = await T.bisFrei(4000); if (n >= 0 && SP.flags['k_' + f.id]) gewonnen++; }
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
'K': ("Bausteine der Attacken", r'''async () => { T.neu(20); const echt = Math.random; Math.random = () => 0.5; const aus = {}, f = [];
  const mk = (n, lv, atts) => { const k = neueKreatur(wesenNr(n), lv); k.att = atts.map(id => ({ id, e: ATTACKEN[id].einsaetze })); k.kp = maxKP(k); return k; };
  const bisMenue = async () => { for (let i = 0; i < 900; i++) { if (K === null) return 'ende'; const o = UI[UI.length - 1]; if (o && o.merk === 'kampf') return 'menue'; await T.taste('a', 2); } return 'haengt'; };
  const start = async (meine, gegner, wild) => { UI.length = 0; K = null; sperre = 0; SP.team = meine; ereignis(() => kampf(gegner, wild ? { wild: true } : { name: 'Prüferin', geld: 0 })); await T.bilder(50); return bisMenue(); };
  const zug = async (j) => { await T.taste('a', 3); for (let i = 0; i < (j >> 1); i++) await T.taste('down', 2); if (j & 1) await T.taste('right', 2); await T.taste('a', 3); return bisMenue(); };
  const pruef = (n, ok, info) => { aus[n] = ok ? 'ok' : 'FEHL ' + JSON.stringify(info); if (!ok) f.push(n); };
  try {
    let a = mk('Zündel', 20, ['glut_17']), g = mk('Tschilp', 20, ['schlicht_01']); await start([a], [g], true); await zug(0); const nach1 = a.kp; await zug(0); pruef('schild', nach1 === maxKP(a) && a.kp < maxKP(a), { nach1, nach2: a.kp, max: maxKP(a) });
    a = mk('Zündel', 20, ['flut_08']); g = mk('Brummgrizz', 60, ['schlicht_13']); await start([a], [g], true); const e0 = a.att[0].e; await zug(0); pruef('aufladen', g.kp < maxKP(g) && a.att[0].e === e0 - 1, { gkp: g.kp, max: maxKP(g), e: a.att[0].e, e0 });
    a = mk('Zündel', 20, ['glut_16', 'schlicht_13']); g = mk('Brummgrizz', 60, ['schlicht_13']); await start([a], [g], true); await zug(0); const f1 = K.feld && K.feld.typ + K.feld.runden; for (let i = 0; i < 4; i++) await zug(1); pruef('feld', f1 === 'glut4' && K && K.feld === null, { f1, feld: K && K.feld });
    a = mk('Brummgrizz', 50, ['fels_14', 'schlicht_02']); const g1 = mk('Tschilp', 5, ['schlicht_13']), g2 = mk('Nagwitz', 5, ['schlicht_13']); await start([a], [g1, g2], false); await zug(0); const ger = K.lagerEr.geroell; await zug(1); pruef('geroell', ger === 99 && K && K.er.k === g2 && g2.kp < maxKP(g2), { ger, er: K && WESEN[K.er.k.nr].name, kp: g2.kp, max: maxKP(g2) });
    a = mk('Zündel', 20, ['sturm_14', 'erz_14', 'kraft_14', 'schatten_15']); g = mk('Brummgrizz', 60, ['schlicht_13']); await start([a], [g], true); const t0 = kWert(K.ich, 5); await zug(0); const wind = K.lagerIch.wind, t1 = kWert(K.ich, 5); await zug(1); const ru = K.lagerIch.ruestung; await zug(2); const du = K.lagerIch.durchbruch; await zug(3);
    pruef('seitenzustaende', wind === 3 && t1 > t0 * 1.9 && ru === 1 && du === 2 && K.ich.st.aus === 1 && K.ich.st[1] === -3, { wind, t0, t1, ru, du, st: K.ich.st });
    a = mk('Zündel', 20, ['glut_18']); let b = mk('Tschilp', 20, ['schlicht_01']); b.kp = 1; g = mk('Brummgrizz', 60, ['schlicht_13']); await start([a, b], [g], true); await zug(0); pruef('heilen_team', b.kp > 1, { kp: b.kp });
    a = mk('Zündel', 20, ['schlicht_17']); g = mk('Brummgrizz', 60, ['schlicht_13']); await start([a], [g], true); const r7 = await zug(0); pruef('vertreiben', r7 === 'ende' && g.kp === maxKP(g), { r7, kp: g.kp });
    a = mk('Zündel', 20, ['schlicht_09', 'schlicht_18']); b = mk('Tschilp', 20, ['schlicht_01']); g = mk('Nagwitz', 4, ['schlicht_12']); await start([a, b], [g], true); await zug(0); const s1 = K.ich.st[1]; await zug(1); pruef('weitergeben', s1 === 2 && K && K.ich.k === b && K.ich.st[1] === 2, { s1, wer: K && WESEN[K.ich.k.nr].name, st: K && K.ich.st });
    a = mk('Zündel', 20, ['schlicht_21']); g = mk('Brummgrizz', 60, ['schlicht_13']); await start([a], [g], true); await zug(0); pruef('fest', maxKP(g) - g.kp === 40, { ab: maxKP(g) - g.kp });
    a = mk('Zündel', 20, ['schlicht_13', 'schlicht_24']); g = mk('Brummgrizz', 20, ['schlicht_01']); await start([a], [g], true); await zug(0); const vorN = g.kp; await zug(1); pruef('nachahmen', vorN === maxKP(g) && g.kp < maxKP(g), { kp: g.kp, max: maxKP(g) });
    a = mk('Zündel', 20, ['schlicht_30']); b = mk('Tschilp', 20, ['schlicht_01']); g = mk('Brummgrizz', 60, ['schlicht_13']); await start([a, b], [g], true); await zug(0); pruef('opfer', a.kp === 0 && K && K.ich.k === b, { kp: a.kp, wer: K && WESEN[K.ich.k.nr].name });
    a = mk('Zündel', 20, ['glut_14']); g = mk('Brummgrizz', 60, ['schlicht_13']); await start([a], [g], true); await zug(0); pruef('zustand', g.zustand && g.zustand.art === 'brand' && g.kp < maxKP(g), { z: g.zustand, kp: g.kp });
    a = mk('Zündel', 30, ['glut_10', 'glut_13', 'schlicht_04']); g = mk('Brummgrizz', 60, ['schlicht_05']); await start([a], [g], true); a.kp = 10; await zug(1); const saug = a.kp; pruef('saugen', saug > 10 - 40, { saug });
    UI.length = 0; K = null; sperre = 0;
  } catch (e) { f.push('ausnahme ' + String(e && e.stack || e).slice(0, 300)); }
  Math.random = echt; aus.ok = f.length === 0; aus.fehl = f; return aus; }'''),
'O': ("Tempel, Nebelmoor, Karte", r'''async () => { T.neu(40); LEUTE.still = true; const aus = {}, an = async (id, x, y, dir) => { ladeKarte(id, x, y, dir); W.wesen = []; if (W.s.x !== x || W.s.y !== y) T.fehler.push('versetzt ' + id + ' ' + x + ',' + y); await T.taste('a', 4); };
  const lauf = async (k, n) => { druck(k, true); await T.bilder(n); druck(k, false); await T.bilder(30); };
  // Reim: falsch, dann richtig
  await an('tempel1', 14, 7, 1); await T.bisFrei(400); aus.falsch = !SP.flags.krypta;
  ladeKarte('tempel1', 4, 7, 1); W.wesen = []; for (const [x, y, d] of [[4, 7, 1], [14, 7, 1], [9, 10, 1]]) { W.s.x = x; W.s.y = y; W.s.px = x * TS; W.s.py = y * TS; W.s.dir = d; await T.taste('a', 4); await T.bisFrei(900); }
  aus.offen = !!SP.flags.krypta && W.karte.z[3][9] === '_'; ladeKarte('tempel1', 9, 4, 1); W.wesen = []; await lauf('up', 90); aus.krypta = W.karte.id;
  await an('tempel3', 9, 3, 1); await T.bisFrei(1500); aus.tafel = !!SP.flags.tafel && !!SP.gesehen[wesenNr('Urwurz')];
  await an('tempel3', 15, 9, 3); await T.bilder(5); aus.totem = UI.length > 0; for (let i = 0; i < 40 && !(K && UI.length && UI[UI.length - 1].merk === 'kampf'); i++) await T.taste('a', 8); aus.totemKampf = !!K && WESEN[K.er.k.nr].name; const e = K && K.er.k; if (e) { e.kp = 1; } await T.bisFrei(3000);
  await an('tempel2', 7, 6, 1); await T.bisFrei(1500); aus.fernrohr = !!SP.flags.fernrohr;
  // Nebel: ohne Laternen im Kreis, danach frei
  const g = KARTEN.irrweg.tore.find(t => t[2] === 'stelzenried'); ladeKarte('irrweg', g[0], g[1] - 1, 0); W.wesen = []; await lauf('down', 24); await T.bisFrei(600); aus.kreis = W.karte.id === 'irrweg' && W.s.y < 4;
  ladeKarte('irrweg', 5, 7, 1); W.wesen = []; for (const [x, y] of [[5, 7], [5, 19], [19, 10]]) { W.s.x = x; W.s.y = y; W.s.px = x * TS; W.s.py = y * TS; W.s.dir = 1; await T.taste('a', 4); await T.bisFrei(900); } aus.laternen = !!SP.flags.irrweg_frei;
  ladeKarte('irrweg', g[0], g[1] - 1, 0); W.wesen = []; await lauf('down', 60); await T.bisFrei(600); aus.stelzen = W.karte.id;
  const bo = KARTEN.stelzenried.figuren.find(f => f.id === 'bo_moor'); await an('stelzenried', bo.x, bo.y + 1, 1); await T.bisFrei(6000); aus.bo = !!SP.flags.bo_moor; ladeKarte('stelzenried', 13, 3, 0); aus.boWeg = !W.fig.some(f => f.id === 'bo_moor');
  await an('haus_archiv', 3, 4, 1); await T.bisFrei(900); aus.archiv = !!SP.flags.archiv2; await an('schilfsee', 15, 9, 1); await T.bisFrei(1500); aus.insel = !!SP.gesehen[wesenNr('Moorgeweih')];
  // Suedtor in Blaetterdach erst mit Zeichen
  SP.flags.zeichen1 = 0; ladeKarte('blaetterdach', 11, 16, 0); aus.huetr = W.fig.some(f => f.id === 'waldhueter'); SP.flags.zeichen1 = 1; ladeKarte('blaetterdach', 11, 16, 0); await lauf('down', 110); aus.moor = W.karte.id;
  // Karte
  kartenMenue(); await T.bilder(4); for (const k of ['up', 'left', 'down', 'right', 'up', 'up']) await T.taste(k, 3); aus.karte = UI.length === 1 && UI[0].merk === 'karte'; await T.taste('b', 4); const draussen = (id) => { const o = [id], s = new Set(o); while (o.length) { const k = KARTEN[o.pop()]; if (!k.innen) return true; for (const t of k.tore || []) if (!s.has(t[2])) { s.add(t[2]); o.push(t[2]); } } return false; };
  for (const id in KARTEN) if (draussen(id) && !KARTEN_ORTE[ortAussen(id)]) T.fehler.push('kein Ort auf der Karte fuer ' + id);
  LEUTE.still = false; aus.ok = aus.falsch && aus.offen && aus.krypta === 'tempel3' && aus.tafel && aus.totem && aus.totemKampf === 'Totemur' && aus.fernrohr && aus.kreis && aus.laternen && aus.stelzen === 'stelzenried' && aus.bo && aus.boWeg && aus.archiv && aus.insel && aus.huetr && aus.moor === 'irrweg' && aus.karte; return aus; }'''),
'R': ("Ausgaenge zu Fuss", r'''async () => { T.neu(30); LEUTE.still = true; const f = []; SP.zeichen = ['x']; Object.assign(SP.flags, { zeichen1: 1, irrweg_frei: 1, schnitt_dickichtweg: 1, krypta: 1, zeichen2: 1, zeichen3: 1, meer: 1, ende: 1 }); let n = 0; for (const id in KARTEN) for (const t of KARTEN[id].tore || []) if (t[5]) SP.flags[t[5]] = 1;       // alle Sperren offen
  for (const id in KARTEN) { const k = KARTEN[id]; for (const t of k.tore || []) { const oben = t[1] === 0, unten = t[1] === k.h - 1; if (k.innen || (!oben && !unten) || FEST.includes(k.z[t[1] + (oben ? 1 : -1)][t[0]])) continue; n++; ladeKarte(id, t[0], t[1] + (oben ? 1 : -1), oben ? 1 : 0); W.wesen = []; if (W.s.y === t[1]) { f.push(id + ' ' + t); continue; } const r = oben ? 'up' : 'down'; druck(r, true); for (let i = 0; i < 40 && W.karte.id === id; i++) await T.bilder(1); druck(r, false); await T.bilder(30); if (W.karte.id !== t[2]) f.push(id + ' ' + t.slice(0, 3) + ' landet in ' + W.karte.id); else if (!k.geheim && !k.einweg && !(W.karte.tore || []).some(q => q[2] === id)) f.push('kein Rueckweg ' + t[2]); } }
  // der lange Weg von Blaetterdach zurueck nach Wurzelheim und ohne Zeichen nicht ins Moor
  SP.flags.zeichen1 = 0; ladeKarte('blaetterdach', 11, 18, 0); druck('down', true); await T.bilder(60); druck('down', false); await T.bisFrei(400); const zu = W.karte.id === 'blaetterdach' && W.s.y < W.karte.h - 1; SP.flags.zeichen1 = 1;
  ladeKarte('tempel1', 9, 4, 1); SP.flags.krypta = 0; betreten('tempel1', W.karte); W.wesen = []; await T.taste('a', 4); let gelesen = false; for (let i = 0; i < 200 && !T.frei(); i++) { const mk = (UI[UI.length - 1] || {}).merk || ''; if (mk.includes('Links gähnt') || mk.includes('geritzt')) gelesen = true; await T.taste('a', 3); } LEUTE.still = false; return { ok: !f.length && zu && gelesen, ausgaenge: n, zu, gelesen, fehl: f.slice(0, 6) }; }'''),
'S': ("Faeule und Aufstieg", r'''async () => { const aus = {}; T.neu(11); const k = neueKreatur(wesenNr('Tschilp'), 11); k.keinEvo = 12; SP.team = [k]; k.zustand = { art: 'faeule', n: 9, rest: 99 }; k.ep = epFuerLevel(WESEN[k.nr].wachs, 12) - 1; const kp = maxKP(k); let auf = false, meldung = false, max = 0;
  wildKampf({ nr: wesenNr('Raupert'), lv: 5 }); for (let i = 0; i < 900; i++) { const u = UI[UI.length - 1], m = u && u.merk || ''; if (m === 'aufstieg') auf = true; if (m.includes('leidet noch')) meldung = true; if (k.zustand) max = Math.max(max, k.zustand.n); if (i > 40 && T.frei()) break; await T.taste('a', 3); }
  aus.auf = auf; aus.meldung = meldung; aus.max = max; aus.lebt = k.kp > 0; aus.lv = k.lv; aus.mehrKP = maxKP(k) - kp; aus.ok = auf && meldung && max <= 4 && k.kp > 0 && k.lv >= 12 && maxKP(k) > kp; return aus; }'''),
'V': ("Geschichte und Randorte", r'''async () => { T.neu(60); LEUTE.still = true; const aus = {}, F = SP.flags; F.zeichen1 = 1; SP.zeichen = ['x']; F.beben = 0;
  const lauf = async (fn, k) => { ereignis(fn); for (let i = 0; i < 1500 && !T.frei(); i++) await T.taste(k || 'a', 3); return T.frei(); };
  const gehe = async (r, n) => { for (let i = 0; i < n; i++) { druck(r, true); const x = W.s.x, y = W.s.y; for (let q = 0; q < 24 && (W.s.x === x && W.s.y === y || W.s.geht > 0); q++) await T.bilder(1); druck(r, false); await T.bilder(2); W.wesen = []; } };
  // Das erste Beben kommt beim Laufen von selbst
  ladeKarte('dickichtweg', 8, 12, 3); W.wesen = []; W.fig = []; await gehe('right', 2); for (let i = 0; i < 400 && !T.frei(); i++) await T.taste('a', 3); aus.beben = !!F.beben && zielHier().includes('Horchsteine');
  // Moosgarten: der Ton wird gesucht
  ladeKarte('moosgarten', 11, 6, 1); W.wesen = []; await lauf(EREIGNIS.horchMoos); aus.klang = !!W.klang; const z = W.klang; W.s.x = z.x; W.s.y = z.y; W.s.px = z.x * TS; W.s.py = z.y * TS; angekommen(); for (let i = 0; i < 600 && !T.frei(); i++) await T.taste('a', 3); aus.moos = !!F.horch_moosgarten;
  // Verwachsener Pfad: erst rascheln, dann den stillen Weg gehen
  ladeKarte('verwachsen', 10, 11, 1); W.wesen = []; W.fig = []; await gehe('up', 2); aus.raschel = W.raschel === 1; await lauf(EREIGNIS.horchStill); aus.taub = !F.horch_verwachsen; ladeKarte('verwachsen', 10, 11, 1); W.wesen = []; W.fig = [];
  await gehe('right', 1); await gehe('up', 2); await gehe('right', 3); await gehe('up', 2); await gehe('left', 2); await gehe('up', 2); await gehe('left', 4); await gehe('up', 2); await gehe('right', 1); await gehe('up', 1); await gehe('right', 1); aus.ort = [W.s.x, W.s.y, W.raschel]; W.s.dir = 1; await T.taste('a', 6); for (let i = 0; i < 600 && !T.frei(); i++) await T.taste('a', 3); aus.still = !!F.horch_verwachsen;
  // Flussaue: im Gras warten statt zugreifen
  ladeKarte('flussaue', 18, 2, 1); W.wesen = []; ereignis(EREIGNIS.nagwitzBau); for (let i = 0; i < 900 && !T.frei(); i++) { const u = UI[UI.length - 1]; if (u && u.zeiger && u.zeiger() === 0 && !F.horch_flussaue) await T.taste('down', 3); await T.taste('a', 3); } aus.schuhe = !!F.horch_flussaue && !!F.nagwitz_freund; ladeKarte('lianenfurt', 16, 14, 1); const sm = W.fig.find(f => f.id === 'schuh'); await lauf(() => EREIGNIS.schuhMann(sm)); aus.schuh = F.schuh_ende === 1;
  // Tempel, Riesenwurzel, Entscheidung
  F.krypta = 1; ladeKarte('tempel3', 9, 3, 1); W.wesen = []; await lauf(() => EREIGNIS.tafel(9, 2)); aus.seite1 = !!F.seite_gruen; ladeKarte('wurzelheim', 11, 10, 1); await T.taste('a', 6); for (let i = 0; i < 200 && W.karte.id !== 'atem'; i++) await T.taste('a', 3); aus.tuer = W.karte.id; await T.bilder(40); await lauf(EREIGNIS.urwurz); aus.atem = !!F.atem; druck('down', true); for (let i = 0; i < 160 && W.karte.id === 'atem'; i++) await T.bilder(1); druck('down', false); await T.bilder(40); aus.raus = W.karte.id;
  const ru = W.fig.find(f => f.id === 'runhild'); await lauf(() => EREIGNIS.runhild(ru)); aus.dorf = F.dorf === 1 && !!F.gruen_fertig && !schrittVon(ZIELE[0]); ladeKarte('farnpfad', 15, 6, 3); W.wesen = []; W.fig = []; await T.taste('a', 6); for (let i = 0; i < 200 && W.karte.id !== 'lichtung'; i++) await T.taste('a', 3); aus.lichtung = W.karte.id; await T.bilder(40); aus.karteLichtung = !!SP.besucht.lichtung;
  // Moor: drei Namen
  F.irrweg_frei = F.kloeppel = F.ebbe_altried = F.namenwand = F.moorsatz = F.moorwort = F.moorlager = F.turm_chor = 1; SP.besucht.irrweg = 1; F.merk_turm = 1; ladeKarte('irrweg', 20, 16, 1); W.wesen = []; const g = W.fig.find(f => f.fn === 'namenlos'); ereignis(() => EREIGNIS.namenlos(g)); for (let i = 0; i < 600 && !T.frei(); i++) { const u = UI[UI.length - 1]; if (u && u.zeiger && u.zeiger() === 0) await T.taste('down', 3); await T.taste('a', 3); } aus.gerold = !!F.name_gerold;
  ladeKarte('schilfsee', 9, 12, 2); W.wesen = []; for (let v = 0; v < 6 && !F.name_edda; v++) { ereignis(EREIGNIS.angeln); for (let i = 0; i < 1500 && !T.frei(); i++) { const u = UI[UI.length - 1]; if (u && u.merk === 'angel') { let n = 0; while (UI.includes(u) && n++ < 230) { await T.bilder(1); if (u.biss && u.biss()) break; } await T.taste('a', 3); } else await T.taste('a', 3); } } aus.edda = !!F.name_edda;
  ladeKarte('torfstich', 5, 8, 2); W.wesen = []; for (let v = 0; v < 6 && !F.name_linde; v++) { SP.zeit += 2400; ereignis(() => EREIGNIS.torf(4, 8)); for (let i = 0; i < 1500 && !T.frei(); i++) { const u = UI[UI.length - 1]; if (u && u.merk === 'graben') { u.tipp(57 + u.ziel[0] * 18 + 5, 30 + u.ziel[1] * 18 + 5); await T.bilder(60); } else await T.taste('a', 3); } } aus.linde = !!F.name_linde;
  F.versprechen1 = 0; ladeKarte('turm3', 8, 5, 1); W.wesen = []; await lauf(() => EREIGNIS.namenwand()); aus.wartet = !F.moor_fertig && F.edda === 1; ladeKarte('moorlager', 14, 15, 1); W.wesen = []; await lauf(EREIGNIS.seitenkiste); aus.moor = !!F.moor_fertig && !schrittVon(ZIELE[1]); ladeKarte('altried', 13, 10, 1); aus.wieder = W.fig.some(f => f.id === 'g:gerold') && W.fig.some(f => f.id === 'edda');
  aus.ok = aus.beben && aus.klang && aus.moos && aus.raschel && aus.taub && aus.still && aus.schuhe && aus.schuh && aus.seite1 && aus.tuer === 'atem' && aus.atem && aus.raus === 'wurzelheim' && aus.dorf && aus.lichtung === 'lichtung' && aus.gerold && aus.edda && aus.linde && aus.wartet && aus.moor && aus.wieder; LEUTE.still = false; return aus; }'''),
'Q': ("Aufgaben", r'''async () => { T.neu(40); LEUTE.still = true; const aus = { an: 0, fertig: 0, fehl: [] }, F = SP.flags; F.zeichen1 = F.gruen_fertig = F.seite_gruen = F.atem = F.dorf = F.ebbe_altried = F['k_g:altried3'] = F.irrweg_frei = F.quitte = F.morchel = F.stufen_fertig = F.zeichen2 = F.ende = F.lachen = F.dunkel = F.meer = 1; SP.zeichen = ['x']; SP.gebunden = {}; const ART = { tee: 'Lauerblatt', lampe: 'Flacker', fang: 'Tastfisch' };
  const zu = async (ort, id) => { ladeKarte(ort, 1, 1, 0); W.wesen = []; await T.bilder(12); return W.fig.find(f => f.id === id); }, rede1 = async (f) => { ereignis(() => EREIGNIS[f.fn](f)); for (let i = 0; i < 900 && !T.frei(); i++) await T.taste('a', 3); };
  const erreichbar = (id, x, y) => { const k = KARTEN[id], S = new Set(k.tore.map(t => t[0] + ',' + t[1])), o = k.tore.map(t => [t[0], t[1]]); while (o.length) { const [a, b] = o.pop(); for (const [c, d] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const p = a + c, q = b + d; if (p === x && q === y) return true; if (S.has(p + ',' + q) || !k.z[q] || k.z[q][p] === undefined || FEST.includes(k.z[q][p])) continue; S.add(p + ',' + q); o.push([p, q]); } } return false; };
  for (const q of AUFGABEN) {
    let f = await zu(q.geber[0], q.geber[1]); if (!f || zeichenVon(f) !== '?') { aus.fehl.push(q.id + ': kein ?'); continue; } await rede1(f); if (F['q_' + q.id] === 2 && !q.dinge && q.fertig()) { aus.an++; aus.fertig++; continue; } if (F['q_' + q.id] !== 1) { aus.fehl.push(q.id + ': nicht angenommen'); continue; } aus.an++;
    if (q.dinge) for (let i = 0; i < q.dinge.length; i++) { const d = q.dinge[i]; ladeKarte(d[0], 1, 1, 0); W.wesen = []; if (!KARTEN[d[0]].taten[d[1] + ',' + d[2]]) aus.fehl.push(q.id + ': Ding ' + i + ' fehlt'); if (d[0] !== 'inselkette' && !erreichbar(d[0], d[1], d[2])) aus.fehl.push(q.id + ': Ding ' + i + ' nicht erreichbar'); ereignis(() => EREIGNIS.aufheben(d[1], d[2])); for (let n = 0; n < 200 && !T.frei(); n++) await T.taste('a', 3); if (KARTEN[d[0]].taten[d[1] + ',' + d[2]]) aus.fehl.push(q.id + ': Ding ' + i + ' bleibt liegen'); }
    if (ART[q.id]) SP.gebunden[wesenNr(ART[q.id])] = 1; if (q.id === 'kescher') SP.gebunden[wesenNr('Glitsch')] = 1; if (q.id === 'lupe') for (let i = 1; i < 12; i++) SP.gebunden[i] = 1; if (q.id === 'nachtlicht') SP.gebunden[wesenNr('Glimm')] = 1; if (q.id === 'licht15') SP.gebunden[wesenNr('Flämmlein')] = 1; if (q.id === 'tasse') F.funde = 2; if (q.id === 'ende') { ladeKarte('lichtung', 8, 10, 1); }
    if (q.id === 'hammer') { ladeKarte('flussaue', 8, 2, 1); W.wesen = []; await T.taste('a', 4); for (let i = 0; i < 200 && W.karte.id !== 'grotte'; i++) await T.taste('a', 3); if (W.karte.id !== 'grotte') aus.fehl.push('Spalt zu'); await T.bilder(40); W.wesen = []; ereignis(EREIGNIS.hammer); for (let n = 0; n < 200 && !T.frei(); n++) await T.taste('a', 3); }
    const z = q.an || q.geber; f = await zu(z[0], z[1]); if (!f || zeichenVon(f) !== '!') { aus.fehl.push(q.id + ': kein !'); continue; } await rede1(f); if (F['q_' + q.id] === 2) aus.fertig++; else aus.fehl.push(q.id + ': nicht erledigt'); await T.bilder(10); if (W.fig.some(g => g.id === f.id && zeichenVon(g) === '!')) aus.fehl.push(q.id + ': ! bleibt');
  }
  ladeKarte('altried', 6, 14, 0); W.wesen = []; W.fig = []; await T.taste('a', 4); for (let i = 0; i < 300 && W.karte.id !== 'nebelinsel'; i++) await T.taste('a', 3); aus.insel = W.karte.id; await T.bilder(40); W.wesen = []; ereignis(EREIGNIS.ersterName); for (let n = 0; n < 300 && !T.frei(); n++) await T.taste('a', 3); ereignis(EREIGNIS.bootZurueck); for (let i = 0; i < 300 && W.karte.id !== 'altried'; i++) await T.taste('a', 3); aus.zurueck = W.karte.id; await T.bilder(40);
  hauptMenue(); await T.bilder(4); await T.taste('down', 2); await T.taste('a', 4); await T.taste('right', 4); aus.tagebuch = UI[UI.length - 1].merk; await T.taste('down', 3); await T.taste('right', 3); await T.taste('down', 3); for (let i = 0; i < 20 && !T.frei(); i++) await T.taste('b', 3);
  aus.ok = aus.an === AUFGABEN.length && aus.fertig === AUFGABEN.length && !aus.fehl.length && aus.insel === 'nebelinsel' && aus.zurueck === 'altried' && aus.tagebuch === 'tagebuch' && T.frei(); LEUTE.still = false; return aus; }'''),
'W': ("Stufenland, Tieflicht, Splitterkueste", r'''async () => { T.neu(70); LEUTE.still = true; const aus = { fehl: [] }, F = SP.flags, soll = (n, w) => { if (!w) aus.fehl.push(n); }; F.zeichen1 = F.moor_fertig = 1; SP.zeichen = ['x']; F.starter = 'Zündel';
  SP.team = ['Zwölfender', 'Donnerwolf', 'Haifürst', 'Felsgrimm', 'Phönax'].map(n => { const k = neueKreatur(wesenNr(n), 78); k.att.sort((a, b) => (ATTACKEN[b.id].staerke || 0) - (ATTACKEN[a.id].staerke || 0)); return k; });
  const voll = () => SP.team.forEach(k => { k.kp = maxKP(k); k.zustand = null; k.att.forEach(a => { a.e = 20; }); });
  const lauf = async (fn, k, wahlNr) => { voll(); ereignis(fn); let w = 0; for (let i = 0; i < 2600 && !T.frei(); i++) { const u = UI[UI.length - 1]; if (wahlNr && !K && u && u.zeiger && !u.merk && w < wahlNr) { w++; await T.taste('down', 3); continue; } await T.taste(k || 'a', 2); } return T.frei(); };
  const bei = async (id, x, y, d) => { ladeKarte(id, x, y, d || 0); W.wesen = []; await T.bilder(6); }, fig = (id) => W.fig.find(f => f.id === id);
  const gehe = async (r, n) => { for (let i = 0; i < n; i++) { const x = W.s.x, y = W.s.y; druck(r, true); for (let q = 0; q < 26 && (W.s.x === x && W.s.y === y || W.s.geht > 0); q++) await T.bilder(1); druck(r, false); await T.bilder(2); for (let q = 0; q < 400 && !T.frei(); q++) await T.taste('a', 1); W.wesen = []; } }, wart = async (id) => { for (let i = 0; i < 240 && W.karte.id !== id; i++) await T.taste('a', 2); await T.bilder(30); return W.karte.id === id; };
  // Stufenland
  F.lachen = F.dunkel = F.meer = 1; await bei('schilfsee', 18, 18, 3); W.fig = []; await gehe('right', 1); soll('Treppe', await wart('nebeltreppe')); await bei('terrassen', 21, 13, 1); await lauf(EREIGNIS.quitte); soll('quitte', F.quitte);
  await bei('spiegelhof', 12, 10, 1); for (const [x, y] of [[6, 8], [12, 8], [12, 13], [17, 13], [17, 7]]) if (spiegelStand(x, y) !== { '6,8': 0, '12,8': 1, '12,13': 1, '17,13': 0, '17,7': 0 }[x + ',' + y]) await lauf(() => EREIGNIS.spiegel(x, y)); soll('Spiegel', F.lach1);
  await bei('windgrat', 7, 20, 3); W.fig = []; W.windT = 256; await T.bilder(60); for (let i = 0; i < 60 && !T.frei(); i++) await T.bilder(2); soll('Wind schiebt', W.s.x <= 7); soll('verweht', W.s.x < 7); W.windT = 0; await gehe('right', 13 - W.s.x); aus.wind = W.windT; soll('Unter dem Fels', W.s.x === 13); W.windT = 262; await T.bilder(40); soll('Fels schuetzt', W.s.x === 13); await bei('windgrat', 21, 6, 1); await lauf(EREIGNIS.lachgesicht); soll('lach2', F.lach2);
  await bei('drehhof', 4, 13, 0); await lauf(EREIGNIS.griff); const Z = KARTEN.drehhof.z; for (let n = 0; n < 4; n++) { await bei('drehhof', 13, 13, 1); const vor = F.dreh || 0; await lauf(EREIGNIS.kurbel); soll('dreht ' + n, F.dreh === (vor + 1) % 4); const B = [Z[17][13], Z[13][8], Z[13][17], Z[8][13]].map(c => c === 'B'); soll('zwei Stege ' + n, B.filter(Boolean).length === 2); }
  while (F.dreh !== 1) await lauf(EREIGNIS.kurbel); W.fig = []; W.s.y = 13; await gehe('right', 10); soll('Osten', W.s.x === 23); await lauf(EREIGNIS.lachgesicht); soll('lach3', F.lach3); soll('Archiv', await wart('archiv'));
  await lauf(() => EREIGNIS.boArchiv(fig('bo_archiv'))); soll('Bo', F.bo_archiv && F.rivale === 1); await lauf(EREIGNIS.lesepult); await lauf(EREIGNIS.zettelkasten); soll('Seite3', F.seite3 && F.pointe); await bei('gipfel', 15, 7, 1); await gehe('up', 1); soll('Tempel', await wart('rueckgrat1'));
  await bei('rueckgrat1', 8, 9, 1); await gehe('up', 1); for (const [r, n] of [['left', 2], ['up', 3], ['right', 1], ['down', 2], ['right', 1], ['up', 2], ['right', 2], ['down', 1], ['left', 1], ['down', 1], ['right', 1], ['down', 1], ['left', 1]]) await gehe(r, n); soll('Trittsteine', F.tritt && KARTEN.rueckgrat1.z[3][8] === '_');
  await bei('rueckgrat3', 7, 5, 1); await lauf(EREIGNIS.gebirgonOhr); soll('Gebirgon', F.stufen_fertig); await bei('gipfel', 20, 7, 2); W.fig = []; await gehe('left', 1); soll('Abstieg', await wart('tropfstein')); await bei('halle2', 4, 3, 1); await lauf(() => EREIGNIS.granita(fig('granita'))); soll('Zeichen2', F.zeichen2 && !schrittVon(ZIELE[2]));
  // Tieflicht
  await bei('pilzgarten', 14, 10, 1); await lauf(EREIGNIS.morchel); await bei('kristallhalle', 14, 13, 1); await lauf(EREIGNIS.klangstein); for (const n of W.mel.slice()) { const [x, y] = Object.keys(KRISTALL_ORT)[n].split(',').map(Number); await lauf(() => EREIGNIS.klangkristall(x, y)); } soll('Melodie', F.atem1);
  await bei('echogrotte', 13, 15, 0); W.fig = []; W.partner.x = 1; await T.taste('a', 2); soll('Echo', !!W.echo); await bei('echogrotte', 4, 27, 2); await lauf(EREIGNIS.atemEcho); soll('atem2', F.atem2);
  await bei('unterfluss', 18, 5, 0); W.fig = []; await gehe('down', 1); soll('Strom 1 ' + W.s.x + ',' + W.s.y, W.s.x === 23 && W.s.y === 15); await gehe('down', 1); await gehe('left', 2); soll('Strom 2 ' + W.s.x + ',' + W.s.y, W.s.x === 16 && W.s.y === 20); await lauf(EREIGNIS.atemFluss); soll('atem3', F.atem3);
  await bei('stille', 14, 17, 1); W.s.y = 17; await lauf(() => EREIGNIS.saeuselTief(fig('saeusel_tief'))); soll('Saeusel', F.saeusel_tief); await bei('stille', 14, 18, 0); await gehe('down', 1); soll('Bett', await wart('schlaf1')); await bei('schlaf2', 13, 5, 1); await lauf(() => EREIGNIS.traumtuer(2, 4)); soll('falsche Tuer', !F.traum); await T.bilder(40); await bei('schlaf2', 13, 5, 1); await lauf(() => EREIGNIS.traumtuer(14, 4)); soll('Traum', F.traum && KARTEN.schlaf2.z[3][5] === '_');
  await bei('schlaf3', 7, 5, 1); await lauf(EREIGNIS.tiefatemBett); soll('Tiefatem', F.tief_fertig && F.seite4 && F.erinnerung === 1); await bei('halle3', 4, 3, 1); await lauf(() => EREIGNIS.resonanz(fig('resonanz'))); soll('Zeichen3', F.zeichen3 && !schrittVon(ZIELE[3])); await bei('schwarzersee', 16, 12, 3); voll(); ereignis(EREIGNIS.bootKueste); soll('Kueste', await wart('klippenweg'));
  // Splitterkueste
  await bei('fundbuero', 4, 3, 1); await lauf(() => EREIGNIS.fundbuero(fig('fundfrau'))); await bei('gezeiten', 11, 4, 1); await lauf(EREIGNIS.gezeitenrad); soll('Flut', F.flut === 1 && KARTEN.gezeiten.z[8][24] === '.' && KARTEN.gezeiten.z[8][6] === '~'); await bei('gezeiten', 15, 14, 1); await lauf(EREIGNIS.schnipselGezeiten);
  await bei('inselkette', 7, 6, 3); W.fig = []; await gehe('right', 1); soll('Splitter ' + W.s.x + ',' + W.s.y, W.s.x === 16 && W.s.y === 5); await bei('inselkette', 6, 21, 1); await lauf(EREIGNIS.schnipselInsel); await bei('kritzklippe', 14, 12, 1); await lauf(() => EREIGNIS.ilvaKlippe(fig('ilva_klippe'))); soll('Schnipsel', F.schnipsel1 && F.schnipsel2 && F.schnipsel3);
  await bei('wrack1', 7, 5, 1); await lauf(EREIGNIS.pendel); soll('Schlagseite', KARTEN.wrack1.z[4][9] === '_'); await bei('wrack3', 5, 4, 1); await lauf(EREIGNIS.kapitaensTisch); soll('Seite5', F.seite5); await bei('leuchtturm', 12, 9, 1); await gehe('up', 1); soll('Turm', await wart('turmtreppe')); await lauf(() => EREIGNIS.boTurm(fig('bo_turm'))); soll('BoTurm', F.bo_turm); F.rivale = 2; F.bo_turm = 0; await bei('turmtreppe', 6, 7, 1); await lauf(() => EREIGNIS.boTurm(fig('bo_turm'))); soll('BoTurm2', F.bo_turm);
  await bei('leuchtfeuer', 6, 3, 1); await lauf(EREIGNIS.leuchtfeuer); soll('Ende1', F.ende === 1); for (let i = 1; i <= 130; i++) SP.gebunden[i] = 1; delete SP.gebunden[wesenNr('Lohgreif')]; for (const n of [1, 2]) { F.ende = 0; await bei('leuchtfeuer', 6, 3, 1); await lauf(EREIGNIS.leuchtfeuer, 'a', n); soll('Ende' + (n + 1), F.ende === n + 1); } soll('alle Ziele', ZIELE.every(z => !schrittVon(z) || !['stufen', 'tief', 'kueste'].includes(z.region)));
  for (const [id, e, n] of [['atem', 'urwurz', 'Urwurz'], ['rueckgrat3', 'gebirgonOhr', 'Gebirgon'], ['schlaf3', 'tiefatemBett', 'Tiefatem'], ['nebelinsel', 'ersterName', 'Animara'], ['wolkenbank', 'sturmaar', 'Sturmaar'], ['mondbucht', 'mondwyrm', 'Mondwyrm'], ['flascheninsel', 'tiefenwal', 'Tiefenwal'], ['irrlichthain', 'aschaar', 'Aschaar'], ['tanzhoehle', 'tanzPult', 'Donnerkeil'], ['kristallherz', 'aeonechs', 'Äonechs'], ['zwischenstufe', 'gaehnor', 'Gähnor']]) { F.atem = 1; const t = KARTEN[id].tore[0]; await bei(id, t ? t[0] : 8, t ? t[1] - 1 : 10, 1); delete SP.gesehen[wesenNr(n)]; delete SP.gebunden[wesenNr(n)]; await lauf(EREIGNIS[e]); soll('Hueter ' + n, SP.gesehen[wesenNr(n)]); }
  aus.ok = !aus.fehl.length; LEUTE.still = false; return aus; }'''),
'X': ("Wegkuenste, Eis, Windritt, Kartenblaetter", r"""async () => { T.neu(40); LEUTE.still = true; const aus = { fehl: [] }, F = SP.flags, soll = (n, w) => { if (!w) aus.fehl.push(n); return w; }, los = async (max) => { for (let i = 0; i < (max || 400) && !T.frei(); i++) await T.taste('a', 4); return T.frei(); };
  const z = ['##############==##############', '#..........................#', '#..%%%%%%%..==..~~~~~~~~..#', '#..%%%%%%%..==..~~~..~~~..#', '#..%%x%%%%..==..~~~..~~~..#', '#..%%%%%%%..==..~~~~~~~~..#', '#..........................#', '########.####==#.###########', '#..........................#', '##############==############'].map(q => q.slice(0, 28).padEnd(28, '#').split(''));
  KARTEN.x_probe = { id: 'x_probe', titel: 'Probe', w: 28, h: 10, z, tore: [[14, 9, 'farnpfad', 8, 2]], figuren: [{ id: 'x_laden', x: 20, y: 8, look: 'oma', dir: 0, name: 'Probe', fn: 'laden', laden: ['siegel', 'glutkern'] }], items: [], schilder: {}, taten: { '8,7': 'wuchtfels', '16,7': 'steilwand' }, schwimm: true, musik: 'weg', wege: [{ x: 8, y: 7, art: 'wucht', flag: 'weg_x1' }, { x: 16, y: 7, art: 'kletter', flag: 'weg_x2' }] };
  const da = async (x, y, d) => { ladeKarte('x_probe', x, y, d); W.wesen = []; await T.bilder(3); }, geh = async (r, n) => { druck(r, true); await T.bilder(8); druck(r, false); await T.bilder(n || 60); }, namen = (n) => { SP.zeichen = ZEICHEN.slice(0, n).map(q => q.name); };
  SP.team = ['Kerno'].map(n => neueKreatur(wesenNr(n), 30)); namen(6);
  // Eis: ohne Hindernis bis zum anderen Ufer, mit Kiste davor stehen bleiben, dann quer wieder herunter
  await da(2, 2, 3); await geh('right'); soll('Eis gerade ' + W.s.x, W.s.x === 10 && W.s.y === 2); await da(2, 4, 3); await geh('right'); soll('Eis Kiste ' + W.s.x, W.s.x === 4 && W.s.y === 4); await geh('up'); soll('Eis quer ' + W.s.y, W.s.x === 4 && W.s.y === 1); soll('Begleiter', Math.abs(W.partner.x - W.s.x) + Math.abs(W.partner.y - W.s.y) <= 1);
  // Wuchtstoss und Kletterzug: erst niemand im Team, dann zu wenige Zeichen, dann richtig
  await da(8, 8, 1); await T.taste('a', 6); await los(); soll('Wucht ohne Wesen', !F.weg_x1 && !frei(8, 7)); SP.team = ['Fauch', 'Hangel', 'Gleitpelz', 'Tschilp', 'Funzel'].map(n => neueKreatur(wesenNr(n), 30)); namen(1); await da(8, 8, 1); await T.taste('a', 6); await los(); soll('Wucht ohne Zeichen', !F.weg_x1);
  namen(2); await da(8, 8, 1); await T.taste('a', 6); await los(); soll('Wuchtstoss', F.weg_x1 === 1 && frei(8, 7)); await geh('up'); soll('durch den Fels ' + W.s.y, W.s.y < 8); await da(8, 8, 1); soll('Fels bleibt weg', frei(8, 7) && !EXTRA_BILD.felsblock({ flag: 'weg_x1' }));
  namen(5); await da(16, 8, 1); await T.taste('a', 6); await los(); soll('Klettern ohne Zeichen', !F.weg_x2); namen(6); await T.taste('a', 6); await los(); soll('Kletterzug ' + W.s.y, F.weg_x2 === 1 && W.s.x === 16 && W.s.y === 6);
  // Schwimmritt: zur Insel, absteigen, zurueck
  namen(4); await da(15, 3, 3); await T.taste('a', 6); await los(); soll('Schwimmen ohne Zeichen', !W.schwimmt && W.s.x === 15); namen(5); await T.taste('a', 6); await los(); soll('Schwimmritt', !!W.schwimmt && W.s.x === 16); druck('right', true); for (let i = 0; i < 200 && W.s.x < 19; i++) await T.bilder(1); druck('right', false); await T.bilder(40); soll('Insel ' + W.s.x, !W.schwimmt && W.s.x >= 19 && W.s.x <= 20); druck('left', true); await T.bilder(50); druck('left', false); await T.bilder(10); soll('nicht zu Fuss ins Wasser', W.s.x === 19); W.s.dir = 2; await T.taste('a', 6); await los(); soll('wieder drauf', !!W.schwimmt); speichern(true); ladeKarte(SP.karte, SP.x, SP.y, 0); soll('Stand auf dem Wasser', kachel(W.s.x, W.s.y) !== '~');
  // Leuchten
  namen(3); ladeKarte('echogrotte', 15, 23, 0); await T.bilder(4); soll('dunkel', !LEUCHT.an); namen(4); ladeKarte('echogrotte', 15, 23, 0); await T.bilder(80); soll('Leuchten', LEUCHT.an && LEUCHT.t === 1);
  // Laden
  await da(20, 6, 0); { const f = W.fig.find(q => q.id === 'x_laden'); f.y = 7; f.py = 7 * TS; } SP.geld = 5000; ereignis(() => EREIGNIS.laden(KARTEN.x_probe.figuren[0])); for (let i = 0; i < 40 && !(UI.length && UI[UI.length - 1].zeiger); i++) await T.taste('a', 3); await T.taste('down', 3); await T.taste('a', 4); await T.taste('b', 4); await los(); soll('Laden', SP.beutel.glutkern === 1 && SP.geld === 2900);
  // Zeichen verleihen: beliebige Reihenfolge, nur einmal
  SP.zeichen = ['Wimmelzeichen']; F.zeichen1 = 1; const gold = SP.beutel.goldsiegel || 0; ereignis(() => verleiheZeichen('zeichen_frost', 'Reifzeichen')); await T.bilder(5); await los(); ereignis(() => verleiheZeichen('zeichen_frost', 'Reifzeichen')); await los(); soll('Zeichen', F.zeichen_frost === 1 && SP.zeichen.join() === 'Wimmelzeichen,Reifzeichen' && SP.beutel.goldsiegel === gold + 3); zeichenMenue(); await T.bilder(4); await T.taste('right', 4); await T.taste('b', 4); soll('Zeichenmenue', !UI.length);
  // Windritt: in jedes Dorf und jede Stadt, nicht aus Haeusern, nicht aus dem Dunkeln
  namen(3); let n = 0; for (const id in KARTEN_ORTE) if (['dorf', 'stadt'].includes(KARTEN_ORTE[id][2])) { if (!KARTEN[id]) { aus.fehl.push('Ort ohne Karte ' + id); continue; } const [x, y] = landungVon(id); ladeKarte(id, x, y, 0); if (W.s.x !== x || W.s.y !== y || !frei(x, y) || FEST.includes(kachel(x, y))) aus.fehl.push('Landung ' + id + ' ' + x + ',' + y); n++; } aus.doerfer = n;
  soll('innen', !!flugVerbot(KARTEN.haus_l)); soll('Hoehle', !!flugVerbot(KARTEN.kristallhalle)); soll('geheim', !!flugVerbot(KARTEN.lichtung)); soll('Weg frei', !flugVerbot(KARTEN.farnpfad));
  F.zeichen1 = 1; ladeKarte('farnpfad', 8, 6, 0); W.wesen = []; W.fig = []; for (const id of ['wurzelheim', 'stelzenried', 'irrweg']) SP.besucht[id] = 1; hauptMenue(); await T.bilder(4); for (let i = 0; i < 12 && !(UI[UI.length - 1] && UI[UI.length - 1].merk === 'karte'); i++) { UI[UI.length - 1].fertig('karte'); await T.bilder(3); } { const u = UI[UI.length - 1], o = KARTEN_ORTE.stelzenried; soll('Karte offen', u.merk === 'karte'); u.tipp(o[0], o[1]); await T.bilder(2); await T.taste('a', 6); } await los(); soll('Windritt ' + W.karte.id, W.karte.id === 'stelzenried' && !W.flug && W.s.x === landungVon('stelzenried')[0]);
  // Acht Blaetter: alle sichtbar, sobald man dort war, mit M und mit dem Finger
  const vor = Object.assign({}, KARTEN_ORTE); BLATT.forEach((b, q) => { if (!Object.keys(KARTEN_ORTE).some(id => kartenBlatt(id) === q)) { KARTEN['x_b' + q] = Object.assign({}, KARTEN.x_probe, { id: 'x_b' + q, titel: b[2], figuren: [] }); KARTEN_ORTE['x_b' + q] = [60, 60, q % 2 ? 'stadt' : 'wild', q]; } }); for (const id in KARTEN_ORTE) SP.besucht[id] = 1; soll('acht Blaetter', blaetterDa().length === 8);
  kartenMenue(); await T.bilder(3); for (let i = 0; i < 9; i++) { await T.taste('m', 3); await T.taste('right', 2); await T.taste('down', 2); } const u = UI[UI.length - 1]; for (let q = 0; q < 8; q++) { u.tipp(10 + q * 29, 5); await T.bilder(2); } soll('Karte haelt', UI.length === 1 && u.merk === 'karte'); await T.taste('b', 4); soll('Karte zu', !UI.length);
  for (const id in KARTEN_ORTE) if (!vor[id]) delete KARTEN_ORTE[id]; for (const id in KARTEN) if (id.startsWith('x_')) { bodenFrei(KARTEN[id]); delete KARTEN[id]; } FRISCH.length = 0;
  // Grenzschilder und Sperren
  for (const e of ['heideZu', 'frostZu', 'sandZu']) { ladeKarte('farnpfad', 8, 6, 0); W.wesen = []; ereignis(EREIGNIS[e]); await T.bilder(3); if (!UI.length) aus.fehl.push(e); await los(); }
  LEUTE.still = false; aus.ok = !aus.fehl.length && T.frei(); return aus; }"""),
'U': ("Moorgeschichte", r'''async () => { T.neu(60); LEUTE.still = true; SP.zeichen = ['x']; SP.flags.zeichen1 = 1; const aus = {}, fl = SP.flags; const lauf = async (fn, k) => { ereignis(fn); for (let i = 0; i < 1500 && !T.frei(); i++) await T.taste(k || 'a', 3); return T.frei(); };
  const marsch = async (id, x, y, r, soll) => { ladeKarte(id, x, y, { down: 0, up: 1, left: 2, right: 3 }[r]); W.wesen = []; druck(r, true); for (let i = 0; i < 90 && W.karte.id === id; i++) await T.bilder(1); druck(r, false); await T.bilder(30); return W.karte.id === soll; };
  aus.nachAltried = await marsch('stelzenried', 21, 18, 'down', 'altried'); await lauf(() => EREIGNIS.turm()); aus.stumm = !fl.ebbe_altried && KARTEN.altried.z[18][5] === '~';
  aus.nachTorf = await marsch('schilfsee', 10, 20, 'down', 'torfstich'); await lauf(() => EREIGNIS.kloeppelLeiser()); aus.kloeppel = !!fl.kloeppel;
  ladeKarte('altried', 13, 10, 1); W.wesen = []; await lauf(() => EREIGNIS.turm()); aus.ebbe = !!fl.ebbe_altried && KARTEN.altried.z[18][5] === '=';
  fl['k_g:altried3'] = 1; ladeKarte('altried', 5, 16, 0); W.wesen = []; for (const [r, n] of [['down', 70], ['right', 400], ['up', 60]]) { druck(r, true); for (let i = 0; i < n && !(r === 'right' && W.s.x >= 12) && W.karte.id === 'altried'; i++) await T.bilder(1); druck(r, false); await T.bilder(14); } aus.schule = W.karte.id; await lauf(() => EREIGNIS.schulTafel()); aus.satz = !!fl.moorsatz;
  aus.turm = await marsch('altried', 13, 10, 'up', 'turm1'); ladeKarte('turm2', 7, 7, 1); W.wesen = []; for (const [x, y] of [[11, 6], [11, 8], [3, 6], [3, 8]]) await lauf(() => EREIGNIS.chorglocke(x, y)); aus.chor = !!fl.turm_chor && KARTEN.turm2.z[3][7] === '_'; aus.kammer = await marsch('turm2', 7, 5, 'up', 'turm3'); W.wesen = []; await lauf(() => EREIGNIS.namenwand()); aus.merk = !!SP.gesehen[wesenNr('Merk')];
  aus.nachLager = await marsch('torfstich', 12, 20, 'down', 'moorlager'); ladeKarte('moorlager', 10, 2, 0); W.wesen = []; await T.taste('a', 6); for (let i = 0; i < 60; i++) { const u = UI[UI.length - 1]; if (u && !u.merk && u.zeiger === undefined && UI.length > 1) break; if (!(u && u.merk)) break; await T.taste('a', 5); }
  await T.taste('down', 3); for (let i = 0; i < 300 && !T.frei(); i++) await T.taste('a', 3); aus.wort = !!fl.moorwort;
  ladeKarte('moorlager', 11, 14, 0); W.wesen = []; await lauf(() => EREIGNIS.saeusel()); aus.saeusel = !!fl.moorlager; await lauf(() => EREIGNIS.seitenkiste()); aus.seite = !!fl.versprechen1; ladeKarte('schilfsee', 14, 8, 3); W.wesen = []; await lauf(() => EREIGNIS.insel()); aus.geweih = !!SP.gesehen[wesenNr('Moorgeweih')]; LEUTE.still = false;
  aus.ok = aus.nachAltried && aus.stumm && aus.nachTorf && aus.kloeppel && aus.ebbe && aus.schule === 'schule_a' && aus.satz && aus.turm && aus.chor && aus.kammer && aus.merk && aus.nachLager && aus.wort && aus.saeusel && aus.seite && aus.geweih; return aus; }'''),
'P': ("Attacken tauschen, Schneise", r'''async () => { T.neu(20); const aus = {}, k = SP.team[0], L = bekannteAttacken(k); aus.bekannt = L.length; const vor = k.att.map(a => a.id), neu = L.find(id => !vor.includes(id)); k.att[1].e = 3;
  statusBild(k, 1); await T.bilder(3); await T.taste('down', 3); await T.taste('a', 4); aus.offen = UI[UI.length - 1].merk === 'tausch'; for (let i = 0; i < 40 && L[UI[UI.length - 1].zeiger()] !== neu; i++) await T.taste('down', 2); await T.taste('a', 5);
  aus.getauscht = k.att[1].id === neu && k.att[0].id === vor[0] && k.att.length === 4; aus.zurueck = UI[UI.length - 1].merk === 'status'; setzeAttacke(k, 1, vor[1]); aus.einsaetze = k.att[1].e === 3; setzeAttacke(k, 0, vor[1]); aus.platz = k.att[0].id === vor[1] && k.att[1].id === vor[0]; heileTeam(); aus.geheilt = k.att[0].e === ATTACKEN[vor[1]].einsaetze; await T.taste('b', 4); aus.zu = UI.length === 0;
  const vier = neueKreatur(wesenNr('Kläff'), 25); SP.team = [vier]; SP.zeichen = []; ladeKarte('dickichtweg', 2, 10, 2); LEUTE.still = true; W.wesen = []; await T.taste('a', 4); await T.bisFrei(300); aus.ohne = W.karte.z[10][1] === 'K';
  SP.zeichen = ['Wimmelzeichen']; await T.taste('a', 4); await T.bisFrei(600); aus.frei = W.karte.z[10][1] === '.' && W.karte.z[10][0] === '.'; druck('left', true); await T.bilder(90); druck('left', false); await T.bilder(20); aus.dort = W.karte.id;
  ladeKarte('dickichtweg', 2, 10, 2); aus.bleibt = W.karte.z[10][1] === '.'; const t = Object.entries(KARTEN.verwachsen.taten).find(e => e[1] === 'farnwedel')[0].split(',').map(Number); ladeKarte('verwachsen', t[0], t[1] + 1, 1); W.wesen = []; for (let i = 0; i < 60 && !K; i++) await T.taste('a', 6); aus.farn = !!K; for (let i = 0; i < 300 && !(K && K.er); i++) await T.bilder(2); if (K && K.er) { aus.wer = WESEN[K.er.k.nr].name; K.er.k.kp = 1; } await T.bisFrei(3000); LEUTE.still = false;
  aus.ok = aus.bekannt > 4 && aus.offen && aus.getauscht && aus.zurueck && aus.einsaetze && aus.platz && aus.geheilt && aus.zu && aus.ohne && aus.frei && aus.dort === 'verwachsen' && aus.bleibt && aus.wer === 'Farnwedel'; return aus; }'''),
'N': ("Beutel im Kampf", r'''async () => { const aus = {}, bis = async () => { for (let i = 0; i < 900 && K; i++) { const u = UI[UI.length - 1]; if (u && u.merk === 'kampf') return true; await T.taste('a', 3); } return false; };
  for (const wild of [true, false]) {
    T.neu(30); BEUTEL_PLATZ.fach = 0; SP.beutel = { siegel: 3, heiltee: 5, klartee: 2, weckwurz: 1 }; const a = SP.team[0], b = neueKreatur(wesenNr('Tschilp'), 12); b.kp = 0; SP.team.push(b); a.kp = 10; const r = {};
    const p = kampf([neueKreatur(wesenNr('Raupert'), 2)], { wild, name: 'Test' }); p.catch(e => T.fehler.push(String(e))); r.menue = await bis(); a.kp = 10; K.ich.zeig = 10;
    await T.taste('right', 3); await T.taste('a', 5); r.beutelOffen = UI[UI.length - 1].merk === 'beutel';
    if (!wild) { await T.taste('a', 5); r.siegelAbgelehnt = (UI[UI.length - 1].merk || '').startsWith('text:Kreaturen anderer'); for (let i = 0; i < 9 && UI[UI.length - 1].merk !== 'beutel'; i++) await T.taste('b', 4); }
    await T.taste('b', 4); r.zurueck = UI[UI.length - 1].merk === 'kampf'; await T.taste('right', 3); await T.taste('a', 5);
    await T.taste('right', 3); await T.taste('a', 5); r.fuerWen = UI[UI.length - 1].merk === 'team'; await T.taste('a', 5); await bis(); r.tee = SP.beutel.heiltee; r.kp = a.kp; r.anzeige = Math.round(K.ich.zeig) === a.kp;
    await T.taste('right', 3); await T.taste('a', 5); BEUTEL_PLATZ.i = 2; await T.bilder(2); await T.taste('a', 5); await T.taste('right', 3); await T.taste('a', 5); await bis(); r.geweckt = b.kp; r.wurz = SP.beutel.weckwurz || 0;
    r.gut = r.menue && r.beutelOffen && r.zurueck && r.fuerWen && r.tee === 4 && r.kp > 15 && r.anzeige && b.kp > 0 && r.wurz === 0 && (wild || r.siegelAbgelehnt); aus[wild ? 'wild' : 'trainer'] = r;
    for (let i = 0; i < 900 && K; i++) await T.taste('a', 3);
  }
  UI.length = 0; sperre = 0; aus.ok = aus.wild.gut && aus.trainer.gut; return aus; }'''),
'M': ("Leute laufen", r'''async () => { T.neu(12); const aus = {}, f = []; SP.zeit = 100;
  for (const id of ['wurzelheim', 'lianenfurt', 'blaetterdach', 'farnpfad', 'dickichtweg']) {
    const alle = KARTEN[id].figuren.filter(q => q.id.startsWith('d:')).length, gesehen = new Set(); let max = 0;
    for (let z = 0; z < 24; z++) { SP.zeit = z * 300; ladeKarte(id, 1, 1, 0); const d = W.fig.filter(q => q.id.startsWith('d:')); max = Math.max(max, d.length); d.forEach(q => gesehen.add(q.id)); }
    SP.zeit = 100; ladeKarte(id, W.karte.tore[0][0], W.karte.tore[0][1], 0); W.wesen = []; const vor = W.fig.map(q => q.x + ',' + q.y), bew = new Set();
    for (let i = 0; i < 1500; i++) { weltSchritt(); const orte = new Set(); W.fig.forEach((q, n) => { if (q.x + ',' + q.y !== vor[n]) bew.add(n); const o = q.x + ',' + q.y; if (orte.has(o)) f.push(id + ' doppelt ' + o); orte.add(o); if (FEST.includes(kachel(q.x, q.y)) && !q.wesen && q.geht) f.push(id + ' in Wand ' + o); if (q.x === W.s.x && q.y === W.s.y) f.push(id + ' auf Spieler'); }); }
    aus[id] = { alle, gleichzeitig: max, getroffen: gesehen.size, amOrt: W.fig.length, gelaufen: bew.size }; if (gesehen.size !== alle || max > 4 || !bew.size) f.push(id);
  }
  aus.ok = !f.length; aus.fehl = f.slice(0, 5); return aus; }'''),
'L': ("Briefe und Leute", r'''async () => { T.neu(12); LEUTE.alle = true; const aus = {};
  ladeKarte('farnpfad', 2, 14, 3); aus.briefDa = W.karte.z[14][3] === 'E'; await T.taste('a', 4); const n = await T.bisFrei(300); aus.post = SP.post.slice(); aus.feldDanach = W.karte.z[14][3];
  ladeKarte('farnpfad', 2, 14, 3); aus.bleibtWeg = W.karte.z[14][3] === '.';
  await T.taste('m', 6); await T.taste('down', 2); await T.taste('a', 4); for (let i = 0; i < 3; i++) await T.taste('right', 4); aus.menue = UI.map(f => f.merk || 'wahl').length; await T.taste('a', 4); aus.liest = (UI[UI.length - 1].merk || '').startsWith('text:'); for (let i = 0; i < 40 && !T.frei(); i++) await T.taste('b', 3);
  { ladeKarte('wurzelheim', 1, 1, 0); const o = W.fig.find(q => q.name === 'Alte Frau am Brunnen'), n = [[0, 1, 1], [0, -1, 0], [-1, 0, 3], [1, 0, 2]].find(([a, b]) => frei(o.x + a, o.y + b)); ladeKarte('wurzelheim', o.x + n[0], o.y + n[1], n[2]); } await T.taste('a', 4); aus.oma = (UI[UI.length - 1] || {}).merk || ''; await T.bisFrei(100);
  ladeKarte('dickichtweg', 9, 7, 0); await T.taste('a', 4); aus.doesel = (UI[UI.length - 1] || {}).merk || ''; await T.bisFrei(100);
  const neu = neuerStand('Zweite'); const alt = SP; SP = neu; SP.team = alt.team; ladeKarte('farnpfad', 2, 14, 3); aus.neuerStandBriefWiederDa = W.karte.z[14][3] === 'E'; SP = alt;
  let leute = 0, briefe = 0; for (const id in KARTEN) { leute += (KARTEN[id].figuren || []).filter(f => f.name).length; briefe += (KARTEN[id].briefe || []).length; } aus.leute = leute; aus.briefe = briefe;
  aus.ok = aus.briefDa && n >= 0 && aus.post.length === 1 && aus.post[0] === 1 && aus.feldDanach === '.' && aus.bleibtWeg && aus.liest && aus.oma.includes('Früher hat der Wald') && aus.doesel.includes('Dösel') && aus.neuerStandBriefWiederDa && briefe === 20 && T.frei(); LEUTE.alle = false;
  return aus; }'''),
'Z': ("Zufallstasten auf allen Karten", r"""async () => { T.neu(14); SP.team.push(neueKreatur(wesenNr('Tschilp'), 12)); SP.geld = 900; let z = 12345; const zuf = (n) => { z = (z * 1103515245 + 12345) & 0x7fffffff; return z % n; };
  const tasten = ['up', 'down', 'left', 'right', 'up', 'down', 'left', 'right', 'a', 'a', 'a', 'b', 'm']; const orte = []; let haenger = 0, kaempfe = 0;
  for (const id in KARTEN) { const k = KARTEN[id]; if ((GEBIETE[id] || GEBIETE_INNEN[id] ? 1 : 0) !== NEU) continue; for (let v = 0; v < 2; v++) { let gef = null; for (let n = 0; n < 200 && !gef; n++) { const x = zuf(k.w), y = zuf(k.h); if (!FEST.includes(k.z[y][x]) && k.z[y][x] !== 'L') gef = [id, x, y]; } if (gef) orte.push(gef); } }
  for (const [id, x, y] of orte) { if (!T.frei()) { const n = await T.bisFrei(1500, 'b'); if (n < 0) { const m = await T.bisFrei(3000, 'a'); if (m < 0) { haenger++; T.haengt = { karte: W.karte.id, x: W.s.x, y: W.s.y, K: !!K, sperre, ui: UI.map(f => f.merk || Object.keys(f).join(',')), wartende: wartende.length, fx: K && K.fx && K.fx.art }; UI.length = 0; K = null; sperre = 0; } } }
    SP.team.forEach(k => { k.kp = maxKP(k); }); ladeKarte(id, x, y, 0);
    for (let i = 0; i < 110; i++) { const t = tasten[zuf(tasten.length)]; if (K) kaempfe++; druck(t, true); await T.bilder(2 + zuf(18)); druck(t, false); await T.bilder(1); } }
  const n = await T.bisFrei(1500, 'b'); const m = n < 0 ? await T.bisFrei(4000, 'a') : n;
  return { ok: haenger === 0 && m >= 0 && T.fehler.length === 0, orte: orte.length, haengt: T.haengt, haenger, kampfBilder: kaempfe, ende: m, karte: W.karte.id, team: T.team(), geld: SP.geld }; }"""),
}
for nr, saat, neu in (('Z2', '987', 0), ('Z3', '424242', 0), ('Y', '5511', 1), ('Y2', '80808', 1)):
    ABSCHNITTE[nr] = (ABSCHNITTE['Z'][0] + ' ' + nr, ABSCHNITTE['Z'][1].replace('12345;', saat + ';').replace('!== NEU', '!== %d' % neu))
ABSCHNITTE['Z'] = (ABSCHNITTE['Z'][0], ABSCHNITTE['Z'][1].replace('!== NEU', '!== 0'))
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
