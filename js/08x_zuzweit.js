'use strict';
// ===================================================================
// NACHHALL  -  Zu zweit durch die Welt: die Regeln
// Jeder spielt auf dem eigenen Gerät seinen eigenen Stand. Geteilt wird nur, was man sieht: wo der andere steht, wohin er geht, wer neben ihm läuft.
// Nichts vom Gegenüber verändert den eigenen Stand, außer einem Geschenk. Alles, was ankommt, geht durch PRUEFE.
//
//   js/08x_leitung.js        trägt die Nachrichten              js/08x_zuzweit_bild.js    Figur, Schild und Sprechblase in der Welt
//   js/08x_zuzweit_seite.js  Seiten im Menü und das Gespräch    Anleitung: docs/zuzweit.md
//
//   ZUZWEIT.stand     'aus', 'sucht' (Vermittler), 'wartet' (Code gilt), 'klopft' (Gast wartet auf das Ja), 'fragt' (Gastgeber soll Ja sagen), 'da', 'kurzweg' (Draht gerissen)
//   ZUZWEIT.freund    null oder { name, karte, x, y, px, py, dir, geht, schritt, ritt, tier, was, spruch, bei: Begleiter }
//   ZUZWEIT.einladen(), besuchen(code), antwort(ja), ende()
//   ZUZWEIT.nachricht(art, pruefe, tu), sende(o)   eigene Nachrichten für ein Spiel zu zweit (js/08y_glutflut.js). pruefe gibt null zurück, wenn etwas nicht stimmt
//   ZUZWEIT.woIst()   das Feld, auf das der andere zuletzt getreten ist, auch wenn seine Figur hier noch dorthin läuft
//   ZUZWEIT.rufe(nr)  einen Spruch sagen      ZUZWEIT.schenke(id)      ZUZWEIT.hin()  { ziel } oder { grund }      ZUZWEIT.geh()
// Nachrichten: hallo, ja, nein, ort, ich, ruf, gabe, hab, fang, ende
// ===================================================================
const ZUZWEIT = { stand: 'aus', rolle: '', code: '', freund: null, satz: '', SPRUECHE: ['Hallo!', 'Komm mit!', 'Schau mal hier!', 'Warte kurz!', 'Danke!', 'Haha!', 'Gut gemacht!', 'Ich muss los.'] };
{
  const Z = ZUZWEIT, MERK = 'nachhall_zuzweit', STILL = 9000, AUFGEBEN = 180000, WARTEN = 900000;
  let draht = null, marke = '', gast = '', gehoert = 0, risse = 0, versuch = 0, gesendet = '', ichAlt = '', gabeNr = 0, gaben = new Map(), bekommen = new Set(), gebunden = null, geprueft = false;
  const jetzt = () => Date.now(), neueMarke = () => [...crypto.getRandomValues(new Uint32Array(3))].map(n => n.toString(36)).join(''), da = () => Z.stand === 'da', offen = () => !!(draht && draht.offen);
  const merke = () => { try { if (Z.stand === 'aus') sessionStorage.removeItem(MERK); else sessionStorage.setItem(MERK, JSON.stringify({ rolle: Z.rolle, code: Z.code, marke, gast, name: Z.freund && Z.freund.name, t: jetzt() })); } catch (e) { } };
  const setze = (stand, satz) => { Z.stand = stand; Z.satz = satz || ''; merke(); if (Z.neu) Z.neu(); };

  // ---------- Was ankommt, wird geprüft. null heißt: wegwerfen ----------
  const ganz = (v, a, b) => Number.isInteger(v) && v >= a && v <= b, tier = (t) => Array.isArray(t) && ganz(t[0], 0, WESEN.length - 1) && WESEN[t[0]] ? { nr: t[0], glanz: !!t[1] } : null;
  const name = (t) => [...String(t || '')].filter(c => /[A-Za-zÄÖÜäöüß0-9 ']/.test(c)).slice(0, 10).join('').trim() || 'Jemand';
  Z.schenkbar = (id) => !!(Object.prototype.hasOwnProperty.call(ITEMS, id) && ITEMS[id].preis > 0 && ['siegel', 'heilung', 'entwicklung', 'kueche', 'garten'].includes(BESCHRIFTUNG.fach(id)));
  const PRUEFE = {
    ort(o) { const k = typeof o.k === 'string' && Object.prototype.hasOwnProperty.call(KARTEN, o.k) && KARTEN[o.k]; return k && ganz(o.x, 0, k.w - 1) && ganz(o.y, 0, k.h - 1) && ganz(o.d, 0, 3) ? { k: o.k, x: o.x, y: o.y, d: o.d, t: o.t === 2 ? 2 : 1, r: tier(o.r) } : null; },
    ich: (o) => ({ tier: tier(o.w), was: ['kampf', 'menue'].includes(o.was) ? o.was : '' }), ruf: (o) => ganz(o.n, 0, Z.SPRUECHE.length - 1) ? { n: o.n } : null,
    gabe: (o) => typeof o.id === 'string' && Z.schenkbar(o.id) && ganz(o.nr, 1, 1e9) ? { id: o.id, nr: o.nr } : null, hab: (o) => ganz(o.nr, 1, 1e9) ? { nr: o.nr } : null, fang: (o) => { const w = tier([o.w]); return w && w; }, ende: () => ({}),
  };

  // ---------- Der Freund läuft nach, was gemeldet wurde ----------
  const setzeHin = (F, x, y, dir) => { Object.assign(F, { x, y, px: x * TS, py: y * TS, dir, geht: 0, weg: [] }); F.bei = { x, y, px: F.px, py: F.py, dir, lief: 0, ruhe: 0 }; };
  const freund = (n) => { const F = { name: n, karte: '', ritt: null, tier: null, was: '', spruch: null, schritt: 0 }; setzeHin(F, 0, 0, 0); return F; };
  const rueck = (p, zx, zy, t) => { const dx = zx - p.px, dy = zy - p.py; p.px += Math.sign(dx) * Math.min(t, Math.abs(dx)); p.py += Math.sign(dy) * Math.min(t, Math.abs(dy)); return p.px === zx && p.py === zy; };
  function laufe(F) {
    if (F.spruch && --F.spruch.t <= 0) F.spruch = null; const B = F.bei;
    if (!F.ziel && F.weg.length) { const z = F.ziel = F.weg.shift(); F.dir = z.d; if (z.x !== F.x || z.y !== F.y) { const weit = Math.abs(z.x * TS - F.px) + Math.abs(z.y * TS - F.py); if (weit > 3 * TS) { setzeHin(F, z.x, z.y, z.d); F.ziel = null; } else { F.vor = [F.x, F.y]; F.x = z.x; F.y = z.y; F.satz = weit > TS * 1.5 ? weit : 0; } } }
    const z = F.ziel, tempo = z ? (z.t || 1) * (F.weg.length > 2 ? 2 : 1) : 1;
    if (z) { F.geht = 1; F.schritt += tempo; if (F.vor && (B.x !== F.vor[0] || B.y !== F.vor[1]) && !F.ritt) { const dx = F.vor[0] - B.x, dy = F.vor[1] - B.y; B.x = F.vor[0]; B.y = F.vor[1]; if (dx || dy) B.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 2 : 3) : (dy < 0 ? 1 : 0); } if (rueck(F, F.x * TS, F.y * TS, tempo)) { F.ziel = null; F.satz = 0; if (!F.weg.length) F.geht = 0; } }
    const a = B.px, b = B.py; rueck(B, B.x * TS, B.y * TS, Math.max(tempo, (Math.abs(B.x * TS - B.px) + Math.abs(B.y * TS - B.py)) / 20)); const w = Math.abs(B.px - a) + Math.abs(B.py - b); B.lief += w; B.ruhe = w ? 0 : B.ruhe + 1;
  }

  // ---------- Nachrichten ----------
  const TU = {
    ort(o) { const F = Z.freund; F.ritt = o.r; if (F.karte !== o.k) { const neu = F.karte; F.karte = o.k; F.ziel = null; setzeHin(F, o.x, o.y, o.d); if (neu && Z.neu) Z.neu(); return; } const e = F.weg[F.weg.length - 1] || F.ziel || F; if (e.x === o.x && e.y === o.y && (e.d === undefined ? e.dir : e.d) === o.d) return; F.weg.push(o); if (F.weg.length > 14) { F.ziel = null; setzeHin(F, o.x, o.y, o.d); } },
    ich(o) { const F = Z.freund; F.tier = o.tier; if (F.was !== o.was) { F.was = o.was; if (Z.neu) Z.neu(); } },
    ruf(o) { Z.freund.spruch = { text: Z.SPRUECHE[o.n], t: 260 }; ton(79, 0.1, 'triangle', 0.06); ton(84, 0.14, 'triangle', 0.05); },
    gabe(o) { draht.sende({ a: 'hab', nr: o.nr }); if (bekommen.has(o.nr)) return; bekommen.add(o.nr); gib(o.id, 1); speichern(true); ton(76, 0.12, 'triangle', 0.07); ton(83, 0.3, 'triangle', 0.06); Z.melde(Z.freund.name + ' schenkt dir: ' + ITEMS[o.id].name); },
    hab(o) { const id = gaben.get(o.nr); if (!id) return; gaben.delete(o.nr); Z.melde(ITEMS[id].name + ' ist angekommen.'); },
    fang(o) { Z.melde(Z.freund.name + ' hat zum ersten Mal ' + WESEN[o.nr].name + ' gebunden!'); ton(81, 0.2, 'triangle', 0.05); },
    ende() { const n = Z.freund.name; schluss(n + ' ist wieder allein unterwegs.'); Z.melde(n + ' ist gegangen. Die Fußspuren sind noch da.'); },
  };
  Z.nachricht = (art, pruefe, tu) => { PRUEFE[art] = pruefe; TU[art] = tu; };
  Z.sende = (o) => { if (!da() || !offen()) return false; draht.sende(o); return true; };
  Z.woIst = () => { const F = Z.freund, e = F && (F.weg[F.weg.length - 1] || F.ziel || F); return e ? { karte: F.karte, x: e.x, y: e.y } : null; };
  Z.meldung = null; Z.melde = (text) => { Z.meldung = { text, t: 300 }; if (Z.neu) Z.neu(); };
  function empfange(o) { gehoert = jetzt(); const p = Object.prototype.hasOwnProperty.call(PRUEFE, o.a) && Z.freund && da() ? PRUEFE[o.a](o) : null; if (p) TU[o.a](p); }

  const hallo = () => ({ a: 'hallo', v: SPIEL_V, name: SP.name, marke });
  function begruesst(n) {                              // beide haben Ja gesagt
    const neu = !Z.freund; if (neu) Z.freund = freund(n); Z.freund.name = n; risse = 0; gesendet = ichAlt = ''; gehoert = jetzt(); setze('da'); melde(); for (const [nr, id] of gaben) draht.sende({ a: 'gabe', id, nr }); ton(72, 0.14, 'triangle', 0.07); ton(79, 0.26, 'triangle', 0.06); Z.melde(neu ? n + ' ist da!' : n + ' ist wieder da.');
  }
  function gerissen() { if (Z.stand === 'da') { risse = versuch = jetzt(); setze('kurzweg'); } else if (Z.stand === 'fragt') setze('wartet', 'Da war gerade jemand. Jetzt nicht mehr.'); else if (Z.stand === 'klopft') schluss('Die Verbindung ist abgerissen. Versucht es noch einmal.'); }
  function haenge(d, daten) { const alt = draht; draht = d; if (alt && alt !== d) { alt.weg = alt.daten = null; alt.zu(); } d.daten = daten; d.weg = () => { if (draht === d) { draht = null; gerissen(); } }; }

  // Gastgeber: Jemand meldet sich unter dem Code. Wer schon dabei war, braucht kein zweites Ja
  let bittet = null;
  function besuch(d) {
    const t = setTimeout(() => d.zu(), 8000); d.daten = (o) => {
      if (o.a !== 'hallo') return; clearTimeout(t); const m = typeof o.marke === 'string' ? o.marke.slice(0, 40) : '', n = name(o.name), absage = (grund) => { d.sende({ a: 'nein', grund }); d.daten = null; setTimeout(() => d.zu(), 600); };
      if (o.v !== SPIEL_V) { absage('fassung'); return setze(Z.stand, n + ' hat angeklopft, spielt aber eine andere Fassung. Ladet beide das Spiel neu.'); } if (!m) return absage('voll'); const bekannt = gast && m === gast;
      if (!bekannt && (Z.stand !== 'wartet' || gast)) return absage('voll');
      haenge(d, empfange); if (bekannt) { d.sende(Object.assign(hallo(), { a: 'ja' })); return begruesst(n); } bittet = { n, m }; setze('fragt'); ton(76, 0.12, 'triangle', 0.07); ton(76, 0.12, 'triangle', 0.07);
    };
  }
  Z.bittet = () => bittet && bittet.n;
  Z.antwort = (ja) => { if (Z.stand !== 'fragt' || !bittet || !offen()) return; const b = bittet; bittet = null; if (ja) { gast = b.m; draht.sende(Object.assign(hallo(), { a: 'ja' })); return begruesst(b.n); } const d = draht; draht = null; d.weg = null; d.sende({ a: 'nein', grund: 'nein' }); setTimeout(() => d.zu(), 600); setze('wartet'); };

  const NEIN = { fassung: 'Ihr spielt zwei verschiedene Fassungen. Ladet beide das Spiel neu, dann passt es.', voll: 'Dort ist gerade schon jemand zu Besuch.', nein: 'Da hat jemand Nein gesagt. Vielleicht war es der falsche Code.' };
  const FEHLER = { niemand: 'Unter diesem Code wartet gerade niemand. Lest ihn euch noch einmal langsam vor.', netz: 'Keine Verbindung. Seid ihr beide im Internet?', geht_nicht: 'Dieser Browser kann das leider nicht.' };
  Z.einladen = () => { if (Z.stand !== 'aus') return; Z.rolle = 'wirt'; Z.code = LEITUNG.neuerCode(); marke = neueMarke(); gast = ''; oeffne(); };
  function oeffne(rest) {
    if (Z.stand !== 'kurzweg') setze('sucht'); LEITUNG.lade_ein(Z.code, { bereit() { if (Z.stand === 'sucht') setze('wartet'); }, draht: besuch, fehler(art) { if (art === 'belegt') { if (Z.stand === 'kurzweg') return void setTimeout(() => { if (Z.stand === 'kurzweg') oeffne(); }, 5000); if ((rest === undefined ? 4 : rest) > 0) { Z.code = LEITUNG.neuerCode(); return oeffne((rest === undefined ? 4 : rest) - 1); } } if (Z.stand === 'sucht') schluss(FEHLER[art] || FEHLER.netz); } });
  }
  Z.besuchen = (code) => { if (Z.stand !== 'aus') return; code = LEITUNG.sauber(code); if (code.length !== LEITUNG.LAENGE) return setze('aus', 'Ein Code hat ' + LEITUNG.LAENGE + ' Buchstaben, und kein einziger davon ist ein A, E, I, O oder U.'); Z.rolle = 'gast'; Z.code = code; marke = neueMarke(); setze('sucht'); klopfe(); };
  let klopfUhr = 0;
  function klopfe() {
    clearTimeout(klopfUhr); klopfUhr = setTimeout(() => { if (Z.stand === 'sucht') schluss('Es meldet sich niemand. Manche Netze lassen zwei Geräte nicht zueinander. Im selben WLAN klappt es am besten.'); }, 25000);
    LEITUNG.rufe(Z.code, { bereit() { }, fehler(art) { if (Z.stand === 'sucht') schluss(FEHLER[art] || FEHLER.netz); }, draht(d) {
      haenge(d, (o) => { if (o.a === 'ja' && o.v === SPIEL_V) { d.daten = empfange; begruesst(name(o.name)); } else if (o.a === 'nein') schluss(NEIN[o.grund] || NEIN.nein); }); d.sende(hallo()); if (Z.stand === 'sucht') setze('klopft');
    } });
  }
  function schluss(satz) { clearTimeout(klopfUhr); const d = draht; draht = null; if (d) { d.weg = d.daten = null; setTimeout(() => d.zu(), 400); } setTimeout(() => { if (Z.stand === 'aus') LEITUNG.zu(); }, 500); bittet = null; gast = ''; gaben.clear(); bekommen.clear(); Z.freund = null; Z.rolle = ''; Z.code = ''; setze('aus', satz); }
  Z.ende = () => { if (Z.stand === 'aus') return; if (offen()) draht.sende({ a: 'ende' }); for (const id of gaben.values()) gib(id, 1); schluss(); };

  // ---------- Was ich sage ----------
  const meinTier = (k) => k ? [k.nr, k.glanz ? 1 : 0] : null;
  function melde() {                                   // jeder Schritt einmal
    if (!da() || !offen() || !W) return; const s = W.s, o = { a: 'ort', k: W.karte.id, x: s.x, y: s.y, d: s.dir, r: meinTier(W.ritt) }, key = JSON.stringify(o); if (key === gesendet) return; gesendet = key; o.t = gehalten.b || ZIEH.weit ? 2 : 1; draht.sende(o);
  }
  function takt() {
    if (Z.stand === 'aus' || !SP) return; const t = jetzt();
    if (da()) {
      melde(); const o = { a: 'ich', w: meinTier(SP.team[0]), was: K ? 'kampf' : UI.length || sperre ? 'menue' : '' }, key = JSON.stringify(o); if (key !== ichAlt || takt.n++ % 3 === 0) { ichAlt = key; if (draht) draht.sende(o); }
      const G = Object.keys(SP.gebunden); if (gebunden && gebunden.sp === SP) for (const g of G) if (!gebunden.hat.has(g) && draht) draht.sende({ a: 'fang', w: Number(g) }); gebunden = { sp: SP, hat: new Set(G) };
      if (t - gehoert > STILL) { const d = draht; draht = null; if (d) { d.weg = d.daten = null; d.zu(); } gerissen(); }
    } else if (Z.stand === 'kurzweg') {
      if (t - risse > (Z.rolle === 'gast' ? AUFGEBEN : WARTEN)) { const n = Z.freund ? Z.freund.name : 'Niemand'; for (const id of gaben.values()) gib(id, 1); schluss(n + ' kam nicht zurück. Ladet euch einfach neu ein.'); return Z.melde('Du bist wieder allein unterwegs.'); }
      if (Z.rolle === 'gast' && t - versuch > 7000) { versuch = t; klopfe(); }
    }
    merke();
  }
  takt.n = 0; setInterval(takt, 1000); Z.takt = takt;
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { gehoert = Math.max(gehoert, jetzt() - STILL + 4000); takt(); } });
  addEventListener('pagehide', merke);

  Z.rufe = (n) => { if (!da() || !offen()) return; draht.sende({ a: 'ruf', n }); Z.meinSpruch = { text: Z.SPRUECHE[n], t: 200 }; ton(76, 0.1, 'triangle', 0.05); };
  Z.schenke = (id) => { if (!da() || !offen() || !Z.schenkbar(id) || !(SP.beutel[id] > 0)) return false; const nr = ++gabeNr + Math.floor(Math.random() * 1e6) * 1000; gaben.set(nr, id); gib(id, -1); draht.sende({ a: 'gabe', id, nr }); speichern(true); return true; };

  // ---------- Zum Freund gehen: nur an Orte, an denen man selbst schon war, und dort durch einen Eingang, den man kennt ----------
  function ankunft(F) {
    const aussen = kartenPlatz(F.karte); if (!aussen || !warIn(aussen)) return null; const L = [];
    for (const m in KARTEN) if (warIn(m)) for (const t of KARTEN[m].tore || []) if (t[2] === aussen && !(t[5] && !SP.flags[t[5]])) L.push({ z: [aussen, t[3], t[4]], weit: m === F.karte ? -1 : F.karte === aussen ? Math.abs(t[3] - F.x) + Math.abs(t[4] - F.y) : 50 });
    return L.length ? L.sort((a, b) => a.weit - b.weit)[0].z : null;
  }
  Z.hin = () => {
    const F = Z.freund, k = W.karte; if (!F || !F.karte) return { grund: 'Gerade ist niemand da.' }; const ort = kartenPlatz(F.karte), nass = (id) => KARTEN[id].region === 'unterblau', park = (q) => q.sg !== undefined;
    if (F.karte === k.id) return { grund: F.name + ' ist doch schon hier. Schau dich um!' }; if (ort && ort === k.id) return { grund: F.name + ' ist gleich hier irgendwo drinnen.' };
    if (W.ritt) return { grund: 'Erst an Land. Nasse Füße hat schon ' + F.name + '.' }; if (nass(k.id)) return { grund: 'Tauch erst auf. Von hier unten führt nur Wasser weiter.' }; if (k.keinFlug || park(k) || (typeof FEUER !== 'undefined' && FEUER.laeuft)) return { grund: 'Von hier kommst du nicht einfach weg. Geh erst ein Stück weiter.' };
    if (!ort) return { grund: F.name + ' ist an einem Ort, den keine Karte kennt. Lass dich hinführen.' }; if (nass(ort)) return { grund: F.name + ' ist unter Wasser. Dorthin musst du selbst tauchen.' }; if (park(KARTEN[ort]) || KARTEN[ort].keinFlug) return { grund: 'Dorthin geht es nur zu Fuß.' };
    if (!warIn(ort)) return { grund: 'Dort warst du noch nie. Den ersten Weg geht ihr lieber zusammen.' }; const ziel = ankunft(F); return ziel ? { ziel, ort } : { grund: 'Dorthin findest du von hier keinen Eingang.' };
  };
  Z.geh = () => { const h = Z.hin(); if (!h.ziel) return false; ton(67, 0.12, 'triangle', 0.07); ton(74, 0.24, 'triangle', 0.06); starteWechsel(...h.ziel, 0); return true; };

  // ---------- Im Takt der Welt ----------
  function weiter() {                                  // nach dem Neuladen in derselben Lasche geht es von allein weiter
    geprueft = true; let m = null; try { m = JSON.parse(sessionStorage.getItem(MERK) || 'null'); } catch (e) { } if (!m || Z.stand !== 'aus' || !m.name || jetzt() - m.t > AUFGEBEN || LEITUNG.sauber(m.code) !== m.code) return;
    Z.rolle = m.rolle === 'wirt' ? 'wirt' : 'gast'; Z.code = m.code; marke = String(m.marke); gast = String(m.gast || ''); Z.freund = freund(name(m.name)); risse = versuch = jetzt(); setze('kurzweg'); if (Z.rolle === 'wirt') oeffne(); else klopfe();
  }
  { const alt = weltSchritt; weltSchritt = function () { alt(); if (!geprueft) weiter(); if (Z.meldung && --Z.meldung.t <= 0) Z.meldung = null; if (Z.meinSpruch && --Z.meinSpruch.t <= 0) Z.meinSpruch = null; if (!Z.freund) return; if (da()) melde(); if (Z.freund.karte) laufe(Z.freund); }; }
  Z.probe = { PRUEFE, empfange, besuch, haenge, schluss, laufe, draht: () => draht, weiter: () => { geprueft = false; }, alt(ms) { gehoert -= ms; risse -= ms; } };      // nur für tools/schnelltest.py
}
