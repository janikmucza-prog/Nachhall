'use strict';
// ===================================================================
// NACHHALL  -  Kampf: Ablauf, alle Bausteine der Attacken, Zustaende, Felder, Animationen aus dem Baukasten
// Die Regeln stehen lesbar in docs/kampfregeln.md.
// ===================================================================
function stufenMal(n) { return n >= 0 ? (2 + n) / 2 : 2 / (2 - n); }          // Wertstufen -6..+6
function trefferMal(n) { return n >= 0 ? (3 + n) / 3 : 3 / (3 - n); }         // Genauigkeit und Ausweichen
const neuLager = () => ({ wind: 0, ruestung: 0, durchbruch: 0, geroell: 0, ruestRunde: false });
const feldVon = (seite, zustand) => K.feld && K.feld.eigen === seite.eigen && K.feld.zustand === zustand;
const hatWind = (seite) => seite.lager.wind > 0 || feldVon(seite, 'rueckenwind');
const hatDurchbruch = (seite) => seite.lager.durchbruch > 0 || feldVon(seite, 'durchbruch');
const hatGeroell = (seite) => seite.lager.geroell > 0 || (K.feld && K.feld.zustand === 'geroell' && K.feld.eigen !== seite.eigen);
function kWert(seite, i) {                 // Kampfwert mit Stufen und Zustand
  const k = seite.k; let v = wertVon(k, i) * stufenMal(seite.st[i] || 0);
  if (i === 5) { if (k.zustand && k.zustand.art === 'durchnaesst') v *= 0.5; if (K && hatWind(seite)) v *= 2; }
  return v;
}
function wildKampf(e) { ereignis(async () => { W.wesen = W.wesen.filter(o => o !== e); const k = neueKreatur(e.nr, e.lv); k.glanz = e.glanz; await kampf([k], { wild: true }); }); }
function trainerKampf(f, gesehen) {
  ereignis(async () => {
    if (gesehen) { f.ruf = 40; ton(88, 0.15, 'square', 0.06); await pause(40); }
    await rede(f.kampf.vor, f.kampf.name);
    const sieg = await kampf(f.kampf.team.map(t => neueKreatur(wesenNr(t[0]), t[1])), { name: f.kampf.name, geld: f.kampf.geld });
    if (sieg) { SP.flags['k_' + f.id] = 1; await rede(f.kampf.nach, f.kampf.name); }
  });
}
// Eine Kreatur lernt eine Attacke. Bei vier Attacken fragt das Spiel, welche weichen soll.
async function lerneAttacke(k, id) {
  const a = ATTACKEN[id]; if (!a || k.att.some(x => x.id === id)) return false; merkeAttacke(k, id);
  if (k.att.length < 4) { k.att.push({ id, e: a.einsaetze }); ton(79, 0.2, 'square', 0.05); await sag(wesenName(k) + ' lernt ' + a.name + '! ' + TYP_NAME[a.typ] + ', ' + (a.staerke ? 'Stärke ' + a.staerke : 'ohne Schaden') + '.'); return true; }
  ton(79, 0.2, 'square', 0.05); await sag(wesenName(k) + ' könnte ' + a.name + ' lernen, hat aber schon vier Attacken. Vergleich sie und such dir aus, welche gehen darf.');
  const i = await vergleichAttacke(k, id); if (i < 0 || i > 3) { await sag(wesenName(k) + ' behält seine Attacken. ' + a.name + ' vergisst es nicht: Im Team kannst du jederzeit tauschen.'); return false; }
  const alt = ATTACKEN[k.att[i].id].name; setzeAttacke(k, i, id); await sag(wesenName(k) + ' legt ' + alt + ' beiseite und nutzt jetzt ' + a.name + '. Im Team kannst du jederzeit tauschen.'); return true;
}
// Neue Attacke oben, die ausgewaehlte alte darunter. Gruen ist besser, Rot schlechter als die andere
function vergleichAttacke(k, id) {
  let i = 0; const N = ATTACKEN[id], w = WESEN[k.nr], z = k.att.length + 1;
  const karte = (A, B, y, h, kopf) => {
    mb(pergament(280, h * 2, 81 + (y >> 5)), 98, y); tx(kopf, 232, y + 4, { a: 'right', g: 6, c: '#b0402e' }); mb(typMuenze(A.typ), 103, y + 5); tx(passend(A.name, 84, 8), 115, y + 3, { fett: true, c: TINTE }); const eigen = A.staerke && A.typ !== 'schlicht' && (A.typ === w.t1 || A.typ === w.t2); tx(TYP_NAME[A.typ] + ', ' + (A.art === 'zustand' ? 'Zustand' : A.art === 'koerperlich' ? 'körperlich' : 'speziell') + (eigen ? ', eigener Typ +50 %' : ''), 104, y + 14, { g: 6, c: TINTE2 });
    [['Stärke', A.staerke || 0, B && (B.staerke || 0), A.staerke || 'keine'], ['Genau', A.genauigkeit || 101, B && (B.genauigkeit || 101), A.genauigkeit || 'immer'], ['Einsätze', A.einsaetze, B && B.einsaetze, A.einsaetze]].forEach((v, q) => { const x = 104 + q * 43; tx(v[0], x, y + 23, { g: 6, c: TINTE2 }); tx(String(v[3]), x, y + 30, { g: 9, fett: true, c: B && v[1] > v[2] ? '#2e8a3c' : B && v[1] < v[2] ? '#b83a2c' : TINTE }); }); strich(104, y + 42, 126); { const T7 = umbruch(attackenText(A), 126, 7), g = T7.length > 3 ? 6 : 7, zh = g + 2; (g === 7 ? T7 : umbruch(attackenText(A), 126, 6)).slice(0, Math.floor((h - 46) / zh)).forEach((t, q) => tx(t, 104, y + 44 + q * zh, { g, c: TINTE })); }
  };
  return fenster({ buehne: true,
    merk: 'vergleich', zeiger() { return i; },
    zeichne() {
      mb(holzGrund(2), 0, 0); mt(passend(wesenName(k), 88, 8), 6, 4, { fett: true }); mt('Welche darf gehen?', 6, 16, { g: 6.5, c: '#e4caa2' });
      for (let q = 0; q < z; q++) { const y = 27 + q * 26, A = q < z - 1 && ATTACKEN[k.att[q].id]; mb(holzTafel(180, 48, q === i, q), 4, y); if (A) { mb(typMuenze(A.typ), 8, y + 8); mt(passend(A.name, 68, 7), 20, y + 3, { g: 7, c: q === i ? '#fff6d8' : '#e4caa2' }); mt(A.staerke ? 'Stärke ' + A.staerke : 'Zustand', 20, y + 13, { g: 6, c: '#d8bc94' }); } else mt('Keine, so lassen', 49, y + 8, { a: 'center', g: 7, c: q === i ? '#fff6d8' : '#e4caa2' }); if (q === i) goldRahmen(4, y, 90, 24); }
      const A = i < z - 1 && ATTACKEN[k.att[i].id]; karte(N, A, 3, 76, 'neu'); if (A) karte(A, N, 81, 76, 'bisher'); else { mb(pergament(280, 152, 82), 98, 81); umbruch(wesenName(k) + ' behält alle vier Attacken. ' + N.name + ' bleibt im Gedächtnis: Im Menü kannst du später noch tauschen.', 126, 7).forEach((t, q) => tx(t, 104, 88 + q * 10, { g: 7, c: TINTE })); }
    },
    tipp(px, py) { const q = Math.floor((py - 27) / 26); if (px > 96 || q < 0 || q >= z) return; klick(); if (q === i) return this.fertig(i); i = q; },
    taste(t) { if (t === 'up') i = (i + z - 1) % z; else if (t === 'down') i = (i + 1) % z; else if (t === 'a') { klick(); return this.fertig(i); } else if (t === 'b') { i = z - 1; } else return; ton(76, 0.03, 'square', 0.03); },
  });
}
const ANIM_DAUER = (a) => a.art === 'zustand' ? 30 : a.staerke <= 45 ? 22 : a.staerke <= 70 ? 32 : a.staerke <= 95 ? 43 : 62;

async function kampf(gegner, o) {
  o = o || {}; const altesLied = liedId; lied(o.lied || 'kampf');
  for (const k of SP.team) if (k.zustand) k.zustand.n = 0;                       // die Faeule faengt in jedem Kampf wieder klein an
  K = { ich: null, er: null, lagerIch: neuLager(), lagerEr: neuLager(), feld: null, o, gegner, fx: null, flucht: 0, ein: 60 };
  const neuSeite = (k, eigen) => ({ k, eigen, st: {}, zeig: k.kp, blink: 0, weg: false, lade: null, schild: false, schildFolge: 0, letzte: null, lager: eigen ? K.lagerIch : K.lagerEr });
  if (!ersterFitter()) SP.team[0].kp = 1;
  K.ich = neuSeite(ersterFitter(), true); K.er = neuSeite(gegner[0], false);
  const melde = (t) => sag(t), name = (seite) => wesenName(seite.k);
  const sehe = (k) => { SP.gesehen[k.nr] = 1; }; sehe(K.er.k);
  const teil = new Set([K.ich.k]);
  await pause(40);
  await melde(o.wild ? 'Ein wildes ' + name(K.er) + (K.er.k.glanz ? ' mit seltsamem Glanz' : '') + ' taucht auf!' : o.name + ' fordert dich heraus!');
  if (!o.wild) await melde(o.name + ' schickt ' + name(K.er) + '.');
  let ergebnis = null;                      // 'sieg' | 'niederlage' | 'flucht' | 'gebunden' | 'vertrieben'
  const gegenueber = (seite) => seite.eigen ? K.er : K.ich;
  const bank = (seite) => (seite.eigen ? SP.team : gegner).filter(q => q.kp > 0 && q !== seite.k);

  const schaden = (von, ziel, a) => {
    const lv = von.k.lv, koerp = a.art === 'koerperlich', eff = a.effekte || [];
    let A = kWert(von, koerp ? 1 : 3), D = kWert(ziel, koerp ? 2 : 4), st = a.staerke;
    const zu = von.k.zustand && von.k.zustand.art; if (koerp && zu === 'brand') A *= 0.5; if (!koerp && zu === 'frostbiss') A *= 0.5;
    if (eff.some(e => e.was === 'kp_rest')) st *= 2 - von.k.kp / maxKP(von.k);                 // je weniger eigene Kraftpunkte, desto staerker, bis zum Doppelten
    const w = WESEN[ziel.k.nr], v = WESEN[von.k.nr], typ = typWirkung(a.typ, w.t1, w.t2), bonus = a.typ !== 'schlicht' && (v.t1 === a.typ || v.t2 === a.typ) ? 1.5 : 1, voll = Math.random() < 1 / 16;
    const feld = K.feld && K.feld.typ === a.typ && K.feld.eigen === von.eigen ? 1.3 : 1;
    let s = Math.floor((Math.floor(2 * lv / 5 + 2) * st * A / D) / 50 + 2) * bonus * typ * feld * (voll ? 1.5 : 1) * (0.85 + Math.random() * 0.15);
    const fest = eff.find(e => e.was === 'fest'); if (fest) return { s: fest.schaden, typ: 1, voll: false };
    if (o.wild && ziel.eigen && nochKlein(ziel.k)) s *= 0.5;                                    // wilde Wesen hauen kein Kleines, jedenfalls nicht fest
    return { s: Math.max(1, Math.floor(s)), typ, voll };
  };
  const zeigeKP = async (seite) => { for (let i = 0; i < 40 && Math.abs(seite.zeig - seite.k.kp) > 0.5; i++) await pause(1); seite.zeig = seite.k.kp; };
  const setzeZustand = async (ziel, art, laut) => {
    if (ziel.k.kp <= 0) return;
    if (feldVon(ziel, art)) { if (laut) await melde('Das Feld schützt ' + name(ziel) + '.'); return; }
    if (ziel.k.zustand) { if (laut) await melde('Es zeigt keine Wirkung.'); return; }
    const dauer = { schlaf: 1 + zufall(3), furcht: 2, umrankt: 3, droehnen: 3, geblendet: 4 }[art] || 99;
    ziel.k.zustand = { art, n: 0, rest: dauer }; ziel.blink = 24; ton(52, 0.2, 'sawtooth', 0.05);
    await melde(name(ziel) + ' ' + ZUSTAND_TEXT[art] + '!');
  };
  const aendereWert = async (seite, wert, n) => {
    const i = WERT_IDX[wert] || (wert === 'genauigkeit' ? 'gen' : wert === 'ausweichen' ? 'aus' : wert), alt = seite.st[i] || 0, neu = Math.max(-6, Math.min(6, alt + n));
    if (neu === alt) return melde(WERT_NAME[wert] + ' von ' + name(seite) + ' ändert sich nicht mehr.');
    seite.st[i] = neu; ton(n > 0 ? 76 : 55, 0.15, 'square', 0.05); await melde(WERT_NAME[wert] + ' von ' + name(seite) + (n > 0 ? ' steigt' : ' sinkt') + (Math.abs(n) > 1 ? ' stark!' : '.'));
  };
  // Eine Kreatur betritt den Kampf. stufen: mitgegebene Wertstufen. Geroell auf der eigenen Seite trifft sie beim Betreten.
  const einwechseln = async (eigen, k, stufen) => {
    const neu = neuSeite(k, eigen); if (stufen) neu.st = Object.assign({}, stufen);
    if (eigen) { K.ich = neu; teil.add(k); await melde('Los, ' + wesenName(k) + '!'); } else { K.er = neu; sehe(k); await melde((o.wild ? 'Da kommt ' : o.name + ' schickt ') + wesenName(k) + '.'); }
    if (hatGeroell(neu)) { const w = WESEN[k.nr], s = Math.max(1, Math.floor(maxKP(k) / 8 * typWirkung('fels', w.t1, w.t2))); k.kp = Math.max(0, k.kp - s); neu.blink = 20; ton(48, 0.15, 'sawtooth', 0.07); await zeigeKP(neu); await melde('Geröll trifft ' + wesenName(k) + '.'); }
  };
  const waehleNaechsten = async (zwang) => {
    for (; ;) {
      const i = await teamListe({ titel: 'Wen schickst du?', ab: !zwang, start: SP.team.findIndex(q => q.kp > 0 && q !== K.ich.k) }); if (i < 0) return null;
      const k = SP.team[i]; if (k.kp <= 0) { await melde(wesenName(k) + ' kann nicht mehr kämpfen.'); continue; } if (k === K.ich.k) { await melde(wesenName(k) + ' kämpft schon.'); continue; }
      return k;
    }
  };
  const tauschFrage = async (kommt) => {             // nach jedem besiegten Gegner eines Trainers: in Ruhe tauschen, ohne dafuer eine Runde zu verlieren. Wer nur A drueckt, bleibt
    if (K.ich.k.kp <= 0 || !bank(K.ich).length) return;
    const p = sag(o.name + ' schickt gleich ' + wesenName(kommt) + '. Möchtest du ' + name(K.ich) + ' tauschen?'); await pause(1); const f = UI[UI.length - 1]; f.taste = () => { }; const r = await wahl(['Bleiben', 'Tauschen'], { x: 170, y: 42, w: 68, ab: true }); f.fertig(); await p;
    if (r !== 1) return; const k = await waehleNaechsten(false); if (k) { await melde(name(K.ich) + ', komm zurück!'); await einwechseln(true, k); }
  };
  const zeigeAnim = async (a, von, ziel, selbst) => { K.fx = { art: 'anim', a, von, ziel: selbst ? von : ziel, selbst, t: 0, dauer: ANIM_DAUER(a), farbe: TYP_RGB[a.typ] || '#e8e0cc' }; await pause(K.fx.dauer); K.fx = null; };

  const fuehreAus = async (von, att, opt) => {
    opt = opt || {}; const a = ATTACKEN[att.id] || ATTACKEN.schlicht_27, k = von.k, eff = a.effekte || [], hat = (was) => eff.find(e => e.was === was);
    let ziel = gegenueber(von); if (k.kp <= 0) return;
    if (!opt.nachgeahmt) {
      const zu = k.zustand;
      if (zu) {
        if (zu.art === 'schlaf') { if (zu.rest-- > 0) { von.lade = null; return melde(name(von) + ' schläft tief und fest.'); } k.zustand = null; await melde(name(von) + ' wacht auf!'); }
        else if (zu.art === 'starre' && Math.random() < 0.25) { von.lade = null; return melde(name(von) + ' ist starr und kann sich nicht rühren.'); }
        else if (zu.art === 'furcht') { if (--zu.rest <= 0) k.zustand = null; if (Math.random() < 0.4) { von.lade = null; return melde(name(von) + ' schreckt zurück.'); } }
        else if (zu.art === 'droehnen' && a.art === 'zustand') { if (--zu.rest <= 0) k.zustand = null; return melde(name(von) + ' dröhnt der Kopf. Die Attacke misslingt.'); }
      }
      if (hat('aufladen') && von.lade !== att) { von.lade = att; if (att.e > 0) att.e--; K.fx = { art: 'anim', a: { art: 'zustand', anim: { bewegung: 'aufladen', form: 'ring' } }, von, ziel: von, selbst: true, t: 0, dauer: 26, farbe: TYP_RGB[a.typ] || '#e8e0cc' }; await pause(26); K.fx = null; return melde(name(von) + ' sammelt Kraft.'); }
      if (von.lade === att) von.lade = null; else if (att.e > 0) att.e--;
      von.letzte = att.id;
    }
    await melde(name(von) + ' setzt ' + a.name + ' ein!');
    if (hat('schild')) {
      if (Math.random() < 1 / Math.pow(2, von.schildFolge)) { von.schild = true; von.schildFolge++; await zeigeAnim(a, von, ziel, true); return melde(name(von) + ' schützt sich in dieser Runde.'); }
      von.schildFolge = 0; return melde('Der Schutz misslingt.');
    }
    von.schildFolge = 0;
    if (hat('nachahmen')) { const id = ziel.letzte, b = id && ATTACKEN[id]; if (!b || b.effekte.some(e => e.was === 'nachahmen')) return melde('Es gibt nichts nachzuahmen.'); await melde(name(von) + ' ahmt ' + b.name + ' nach.'); return fuehreAus(von, { id, e: 0 }, { nachgeahmt: true }); }
    const selbst = a.ziel === 'selbst' || a.ziel === 'team', opfer = hat('opfer');
    const fall = async () => { if (opfer && k.kp > 0) { k.kp = 0; von.blink = 24; await zeigeKP(von); await melde(name(von) + ' gibt alles und geht zu Boden.'); } };
    if (!selbst) {
      const blind = k.zustand && k.zustand.art === 'geblendet' ? 0.7 : 1;
      if (Math.random() * 100 >= (a.genauigkeit || 100) * blind * trefferMal((von.st.gen || 0) - (ziel.st.aus || 0))) { await pause(10); await melde('Daneben!'); return fall(); }
      if (ziel.schild && !hatDurchbruch(von)) { await zeigeAnim(a, von, ziel, false); await melde(name(ziel) + ' wehrt ab.'); return fall(); }
    }
    if (a.art !== 'zustand' && (a.staerke > 0 || hat('fest'))) {
      const mf = hat('mehrfach'), anzahl = mf ? mf.min + zufall(mf.max - mf.min + 1) : 1; let gesamt = 0, r = null, treffer = 0, abgefangen = false;
      for (let n = 0; n < anzahl && ziel.k.kp > 0; n++) {
        await zeigeAnim(a, von, ziel, false);
        r = schaden(von, ziel, a);
        const ruest = ziel.lager.ruestung > 0 || (feldVon(ziel, 'ruestung') && !ziel.lager.ruestRunde);
        if (ruest && !hatDurchbruch(von)) { r.s = Math.max(1, Math.floor(r.s / 2)); abgefangen = true; if (ziel.lager.ruestung > 0) ziel.lager.ruestung = 0; else ziel.lager.ruestRunde = true; }
        ziel.k.kp = Math.max(0, ziel.k.kp - r.s); gesamt += r.s; treffer++; ziel.blink = 20; ton(r.typ > 1 ? 45 : 50, 0.15, 'sawtooth', r.typ > 1 ? 0.09 : 0.06); await zeigeKP(ziel);
      }
      if (abgefangen) await melde('Die Rüstung fängt den Schlag halb ab.');
      if (o.wild && ziel.eigen && nochKlein(ziel.k) && !ziel.k.sacht && ziel.k.kp > 0) { ziel.k.sacht = 1; await melde(name(von) + ' sieht, wie klein ' + name(ziel) + ' ist. Es haut nur halb so fest.'); }      // einmal im Leben
      if (r && r.voll) await melde('Ein Volltreffer!');
      if (r && r.typ > 1) await melde('Das wirkt stark!'); else if (r && r.typ < 1) await melde('Das wirkt kaum.');
      if (treffer > 1) await melde(treffer + ' Treffer!');
      const sg = hat('saugen'); if (sg && k.kp > 0 && k.kp < maxKP(k)) { k.kp = Math.min(maxKP(k), k.kp + Math.max(1, Math.floor(gesamt * sg.prozent / 100))); await zeigeKP(von); await melde(name(von) + ' saugt Kraft ab.'); }
      const rs = hat('rueckstoss'); if (rs && k.kp > 0) { k.kp = Math.max(0, k.kp - Math.max(1, Math.floor(gesamt * rs.prozent / 100))); von.blink = 16; await zeigeKP(von); await melde(name(von) + ' trifft der Rückstoß.'); }
    } else await zeigeAnim(a, von, ziel, selbst || !eff.some(e => (e.was === 'zustand' && !EIGEN_ZUSTAND.includes(e.wert)) || (e.was === 'wert' && e.wen === 'gegner') || e.was === 'wechsel_erzwingen'));
    for (const e of eff) {
      if (e.chance !== undefined && Math.random() * 100 >= e.chance) continue;
      if (e.was === 'zustand') {
        if (e.wert === 'rueckenwind') { von.lager.wind = 4; await melde('Rückenwind trägt die Seite von ' + name(von) + '.'); }
        else if (e.wert === 'ruestung') { von.lager.ruestung = 1; await melde(name(von) + ' legt eine Rüstung an.'); }
        else if (e.wert === 'durchbruch') { von.lager.durchbruch = 3; await melde(name(von) + ' bricht jetzt jeden Schutz.'); }
        else if (e.wert === 'geroell') { if (ziel.lager.geroell > 0) { if (a.art === 'zustand') await melde('Dort liegt schon Geröll.'); } else { ziel.lager.geroell = 99; await melde('Geröll liegt auf der Seite von ' + name(ziel) + '.'); } }
        else await setzeZustand(ziel, e.wert, a.art === 'zustand');
      } else if (e.was === 'wert') { const seite = e.wen === 'gegner' ? ziel : von; if (seite.k.kp > 0) await aendereWert(seite, e.wert, e.stufen); }
      else if (e.was === 'heilen') {
        const alle = e.wen === 'team' ? (von.eigen ? SP.team : gegner).filter(q => q.kp > 0 && !(opfer && q === k)) : [k]; let geheilt = 0;
        for (const q of alle) { const vor = q.kp; q.kp = Math.min(maxKP(q), q.kp + Math.max(1, Math.floor(maxKP(q) * e.prozent / 100))); geheilt += q.kp - vor; }
        if (geheilt > 0) { ton(76, 0.2, 'triangle', 0.07); await zeigeKP(von); await melde(alle.length > 1 ? 'Das ganze Team erholt sich.' : wesenName(alle[0]) + ' erholt sich.'); } else if (a.art === 'zustand' && alle.length) await melde('Alle sind schon bei Kräften.');
      } else if (e.was === 'feld') { K.feld = { typ: a.typ, zustand: e.wert, eigen: von.eigen, runden: e.runden || 5 }; ton(64, 0.3, 'triangle', 0.06); await melde('Ein Feld aus ' + TYP_NAME[a.typ] + ' breitet sich aus.'); }
      else if (e.was === 'wechsel_erzwingen') {
        if (ziel.k.kp <= 0) continue;
        if (o.wild && !ziel.eigen) { ziel.weg = true; await melde(name(ziel) + ' wird vertrieben.'); ergebnis = 'vertrieben'; }
        else { const b = bank(ziel); if (!b.length) await melde('Es zeigt keine Wirkung.'); else { await melde(name(ziel) + ' wird vom Platz gedrängt.'); await einwechseln(ziel.eigen, b[zufall(b.length)]); } }
      } else if (e.was === 'stufen_weitergeben') {
        const b = bank(von); if (!b.length) { await melde('Niemand kann übernehmen.'); continue; }
        const nk = von.eigen ? await waehleNaechsten(true) : b[zufall(b.length)]; await melde(name(von) + ' reicht seine Stärke weiter.'); await einwechseln(von.eigen, nk, von.st);
      }
    }
    await fall();
  };
  const rundenEnde = async (seite) => {
    const k = seite.k, zu = k.zustand, L = seite.lager;
    if (L.wind > 0 && --L.wind === 0) await melde('Der Rückenwind legt sich.');
    if (L.durchbruch > 0) L.durchbruch--; if (L.geroell > 0 && L.geroell < 90) L.geroell--; L.ruestRunde = false;
    if (!zu || k.kp <= 0) return;
    let s = 0;
    if (zu.art === 'brand') s = maxKP(k) / 8; else if (zu.art === 'faeule') { zu.n = Math.min(4, (zu.n || 0) + 1); s = maxKP(k) * zu.n / 16; } else if (zu.art === 'gewimmel') s = maxKP(k) / 16;
    else if (['umrankt', 'geblendet'].includes(zu.art) && --zu.rest <= 0) { k.zustand = null; return melde(name(seite) + ' ist wieder frei.'); }
    if (s > 0) { k.kp = Math.max(0, k.kp - Math.max(1, Math.floor(s))); seite.blink = 16; await zeigeKP(seite); await melde(name(seite) + ' leidet unter ' + ZUSTAND_NAME[zu.art] + '.'); }
  };
  // Wahl des Gegners: wilde Kreaturen eher zufaellig, andere nach Wirkung
  const waehleGegner = () => {
    const er = K.er, ea = er.k.att.filter(x => x.e > 0 && ATTACKEN[x.id]); if (!ea.length) return { id: 'schlicht_27', e: 1 };
    const w = WESEN[K.ich.k.nr], v = WESEN[er.k.nr], kpA = er.k.kp / maxKP(er.k); let best = -1, wahl = ea[0];
    for (const x of ea) {
      const A = ATTACKEN[x.id], ef = A.effekte || [], h = (was) => ef.find(e => e.was === was); let p;
      if (A.art !== 'zustand') { p = (A.staerke || 40) * typWirkung(A.typ, w.t1, w.t2) * (v.t1 === A.typ || v.t2 === A.typ ? 1.5 : 1); if (h('opfer')) p *= kpA < 0.25 ? 1.2 : 0.03; if (h('aufladen')) p *= 0.6; if (h('rueckstoss') && kpA < 0.2) p *= 0.4; }
      else if (h('opfer')) p = kpA < 0.2 && bank(er).length ? 60 : 1;
      else if (h('heilen')) p = kpA > 0.7 ? 2 : 40 + (1 - kpA) * 90;
      else if (h('schild')) p = er.schildFolge ? 2 : 22;
      else if (h('feld')) p = K.feld && K.feld.eigen === er.eigen ? 1 : 34;
      else if (h('nachahmen')) p = K.ich.letzte ? 34 : 1;
      else if (h('wechsel_erzwingen')) p = o.wild ? 4 : bank(K.ich).length ? 14 : 1;
      else if (h('stufen_weitergeben')) p = bank(er).length && Object.values(er.st).some(n => n > 0) ? 30 : 1;
      else if (h('zustand')) { const z = h('zustand').wert; p = z === 'rueckenwind' ? (hatWind(er) ? 1 : 36) : z === 'ruestung' ? (er.lager.ruestung ? 1 : 32) : z === 'durchbruch' ? (hatDurchbruch(er) ? 1 : 22) : z === 'geroell' ? (K.ich.lager.geroell ? 1 : bank(K.ich).length ? 34 : 6) : (K.ich.k.zustand ? 1 : 44); }
      else if (h('wert')) { const e = h('wert'), i = WERT_IDX[e.wert] || e.wert, seite = e.wen === 'gegner' ? K.ich : er, n = seite.st[i] || 0; p = e.wen === 'gegner' ? (n <= -2 ? 4 : 32) : (n >= 2 ? 4 : 38); }
      else p = 20;
      p = o.wild ? 24 + p * 0.25 : p; p *= 0.75 + Math.random() * 0.5;
      if (p > best) { best = p; wahl = x; }
    }
    return wahl;
  };

  while (!ergebnis) {
    K.ich.schild = false; K.er.schild = false;
    // ---- Wahl des Spielers ----
    let zug = K.ich.lade ? { art: 'att', att: K.ich.lade } : null;
    while (!zug) {
      const i = await wahl(['Kampf', 'Beutel', 'Team', o.wild ? 'Flucht' : 'Aufgeben'], { x: 138, y: 118, w: 100, spalten: 2, zh: 16, ab: false, c: '#fff7e6', merk: 'kampf' });
      if (i === 0) {
        const att = K.ich.k.att, leer = att.every(a => a.e <= 0);
        if (leer) { zug = { art: 'att', att: { id: 'schlicht_27', e: 1 } }; break; }
        const j = await wahl(att.map(a => ({ text: ATTACKEN[a.id].name, grau: a.e <= 0 })), { x: 0, y: 116, w: 150, spalten: 2, zh: 16, c: '#fff7e6', merk: 'attacke', info(n) { const a = ATTACKEN[att[n].id]; kasten(150, 116, 90, 44, { c: '#fff7e6' }); typSchild(a.typ, 156, 121); tx(a.art === 'zustand' ? 'Zustand' : a.art === 'koerperlich' ? 'Körper' : 'Spezial', 190, 122, { g: 6, c: '#6a5a4a' }); tx(a.staerke ? 'Stärke ' + a.staerke : 'Genau ' + a.genauigkeit, 156, 133, { g: 7 }); tx('Einsätze ' + att[n].e + '/' + a.einsaetze, 156, 144, { g: 7 }); } });
        if (j >= 0) { if (att[j].e <= 0) await melde('Keine Einsätze mehr übrig.'); else zug = { art: 'att', att: att[j] }; }
      } else if (i === 1) {
        zug = await kampfBeutel(o.wild);
      } else if (i === 2) {
        if (K.ich.k.zustand && K.ich.k.zustand.art === 'umrankt') { await melde(name(K.ich) + ' ist umrankt und kann nicht weg.'); continue; }
        const nk = await waehleNaechsten(false); if (nk) zug = { art: 'wechsel', k: nk };
      } else if (o.wild) zug = { art: 'flucht' }; else if (await frage('Wirklich aufgeben?')) { ergebnis = 'niederlage'; break; }
    }
    if (ergebnis) break;
    const gz = K.er.lade || waehleGegner(), urEr = K.er.k;
    // ---- Reihenfolge ----
    if (zug.art === 'siegel') {
      gib(zug.id, -1); K.fx = { art: 'wurf', t: 0 }; await melde('Du wirfst ein ' + ITEMS[zug.id].name + '!'); await pause(20);
      const k = K.er.k, mk = maxKP(k), st = k.zustand ? (k.zustand.art === 'schlaf' ? 2 : 1.5) : 1;
      const a = Math.floor((3 * mk - 2 * k.kp) * WESEN[k.nr].fang * ITEMS[zug.id].bind / (3 * mk) * st), b = a >= 255 ? 65536 : 1048560 / Math.sqrt(Math.sqrt(16711680 / Math.max(1, a)));
      let wackel = 0; K.er.weg = true; for (; wackel < 4; wackel++) { if (zufall(65536) >= b) break; if (wackel < 3) { K.fx = { art: 'wackel', t: 0 }; ton(60, 0.08, 'square', 0.05); await pause(34); } }
      if (wackel >= 4) {
        K.fx = { art: 'gebunden', t: 0 }; for (const m of [72, 76, 79, 84]) { ton(m, 0.2, 'square', 0.05); await pause(7); }
        await melde(wesenName(k) + ' ist gebunden. Das Versprechen gilt.');
        const neu = !SP.gebunden[k.nr]; SP.gebunden[k.nr] = 1; SP.gesehen[k.nr] = 1;
        if (neu) await melde('Die Chronik erhält einen neuen Eintrag: ' + WESEN[k.nr].name + '.');
        if (SP.team.length < teamPlatz()) SP.team.push(k); else { SP.gehege.push(k); await melde('Dein Team ist voll. ' + wesenName(k) + ' kommt ins Gehege. Du findest es im Menü beim Gehege.'); }
        ergebnis = 'gebunden'; break;
      }
      K.er.weg = false; K.fx = null; await melde(['Das Siegel hält nicht.', 'Fast! Es hat kurz gewackelt.', 'Beinahe gebunden!', 'So knapp!'][Math.min(3, wackel)]);
      await fuehreAus(K.er, gz);
    } else if (zug.art === 'mittel') {
      const it = ITEMS[zug.id], k = zug.k; gib(zug.id, -1); await melde('Du gibst ' + wesenName(k) + ' ' + it.name + '.'); wendeAn(it, k); ton(76, 0.2, 'triangle', 0.07); if (k === K.ich.k) await zeigeKP(K.ich);
      await melde(it.weck ? wesenName(k) + ' ist wieder auf den Beinen.' : wesenName(k) + ' geht es besser.'); await fuehreAus(K.er, gz);
    } else if (zug.art === 'flucht') {
      K.flucht++; const sp = kWert(K.ich, 5), se = kWert(K.er, 5);
      if (sp >= se || zufall(256) < (Math.floor(sp * 128 / Math.max(1, se)) + 30 * K.flucht) % 256) { ton(67, 0.15, 'square', 0.05); await melde('Du entkommst.'); ergebnis = 'flucht'; break; }
      await melde('Du kommst nicht weg!'); await fuehreAus(K.er, gz);
    } else if (zug.art === 'wechsel') { await melde(name(K.ich) + ', komm zurück!'); await einwechseln(true, zug.k); if (K.ich.k.kp > 0) await fuehreAus(K.er, gz); }
    else {
      const pa = (ATTACKEN[zug.att.id] || {}).prio || 0, pe = (ATTACKEN[gz.id] || {}).prio || 0, si = kWert(K.ich, 5), se = kWert(K.er, 5), urIch = K.ich.k;
      const zuerst = pa !== pe ? pa > pe : si !== se ? si > se : Math.random() < 0.5;
      for (const wer of zuerst ? ['ich', 'er'] : ['er', 'ich']) {
        if (ergebnis || K.ich.k.kp <= 0 || K.er.k.kp <= 0) break;
        if (wer === 'ich') { if (K.ich.k === urIch) await fuehreAus(K.ich, zug.att); } else if (K.er.k === urEr) await fuehreAus(K.er, gz);
      }
    }
    if (ergebnis) break;
    if (K.ich.k.kp > 0 && K.er.k.kp > 0) { await rundenEnde(K.ich); await rundenEnde(K.er); }
    if (K.feld && --K.feld.runden <= 0) { K.feld = null; await melde('Das Feld verblasst.'); }
    // ---- Ausfaelle ----
    while (!ergebnis && K.er.k.kp <= 0) {
      K.er.weg = true; ton(40, 0.3, 'sawtooth', 0.07); await melde(name(K.er) + ' ist besiegt!');
      await erfahrung(K.er.k);
      const rest = gegner.filter(g => g.kp > 0);
      if (!rest.length) ergebnis = 'sieg'; else { if (!o.wild) await tauschFrage(rest[0]); await einwechseln(false, rest[0]); }
    }
    while (!ergebnis && K.ich.k.kp <= 0) {
      K.ich.weg = true; K.ich.k.vertraut = Math.max(0, K.ich.k.vertraut - 1); ton(40, 0.3, 'sawtooth', 0.07); await melde(name(K.ich) + ' kann nicht mehr.');
      if (!ersterFitter()) ergebnis = 'niederlage'; else await einwechseln(true, await waehleNaechsten(true));
    }
  }
  // ---- Ende ----
  if (ergebnis !== 'niederlage' && !ersterFitter()) { const k = K.ich.k; k.kp = 1; k.zustand = null; K.ich.weg = false; K.ich.zeig = 1; await melde(wesenName(k) + ' schwankt, sieht dich an und bleibt stehen. Gerade so.'); }      // beide fallen zugleich um: gewonnen ist gewonnen, aber einer muss noch laufen koennen
  if (ergebnis === 'sieg') {
    lied('sieg');
    if (!o.wild) { await melde('Du hast ' + o.name + ' besiegt!'); if (o.geld) { SP.geld += o.geld; await melde('Du erhältst ' + o.geld + ' Marken.'); } }
  }
  if (ergebnis === 'sieg' || ergebnis === 'gebunden') for (const k of teil) if (k.kp > 0) k.vertraut = Math.min(255, k.vertraut + 1);      // gemeinsam gewonnen schweisst zusammen
  if (ergebnis === 'sieg' || ergebnis === 'gebunden' || ergebnis === 'flucht' || ergebnis === 'vertrieben') for (const k of SP.team) await pruefeEntwicklung(k);
  if (ergebnis === 'niederlage' && !o.ohneStrafe) {
    const ab = Math.floor(SP.geld * 0.1); SP.geld -= ab;
    await melde('Dein Team kann nicht mehr. Du verlierst ' + ab + ' Marken und eilst zum letzten Rasthaus.');
    K = null; heileTeam(); ladeKarte(SP.rast.karte, SP.rast.x, SP.rast.y, 0); return false;
  }
  for (const k of SP.team) if (k.zustand && ['furcht', 'umrankt', 'droehnen', 'geblendet'].includes(k.zustand.art)) k.zustand = null;
  { const krank = SP.team.filter(k => k.kp > 0 && k.zustand); if (krank.length) await melde(krank.length > 1 ? krank.length + ' Kreaturen leiden noch unter einem Zustand. Klartee oder das Rasthaus hilft.' : wesenName(krank[0]) + ' leidet noch unter ' + ZUSTAND_NAME[krank[0].zustand.art] + '. Klartee oder das Rasthaus hilft.'); }
  K = null; liedId = null; lied(altesLied || W.karte.musik);
  return ergebnis === 'sieg' || ergebnis === 'gebunden';

  async function erfahrung(besiegt) {                // nur wer gerade im Kampf steht, sammelt Erfahrung. Die anderen schauen zu
    const w = WESEN[besiegt.nr], k = K.ich.k, ueb = w.basis.indexOf(Math.max(...w.basis)); if (k.kp <= 0) return;
    const faktor = Math.min(1, Math.pow((2 * besiegt.lv + 10) / (besiegt.lv + k.lv + 10), 2.5)), ep = Math.max(1, Math.floor(w.ep * besiegt.lv / 7 * (o.wild ? 1 : 1.5) * faktor * (nochKlein(k) ? 2.5 : 1))), sum = k.ueb.reduce((a, b) => a + b, 0);
    if (sum < 510 && k.ueb[ueb] < 252) k.ueb[ueb] += Math.min(w.k + 1, 510 - sum);
    if (k.lv >= 100) return; k.ep += ep; await melde(wesenName(k) + ' erhält ' + ep + ' Erfahrung.' + (nochKlein(k) && !k.lernt ? ' Wer so klein ist, lernt schnell.' : '')); if (nochKlein(k)) k.lernt = 1;
    while (k.lv < 100 && k.ep >= epFuerLevel(WESEN[k.nr].wachs, k.lv + 1)) {
      const vor = maxKP(k), werte = [0, 1, 2, 3, 4, 5].map(i => wertVon(k, i)); k.lv++; k.kp += maxKP(k) - vor; k.vertraut = Math.min(255, k.vertraut + 3); K.ich.zeig = k.kp;
      ton(72, 0.1, 'square', 0.05); await pause(5); ton(79, 0.2, 'square', 0.05);
      await melde(wesenName(k) + ' erreicht Level ' + k.lv + '!'); await zeigeAufstieg(k, werte);
      for (const e of lernliste(WESEN[k.nr])) if (e[0] === k.lv) await lerneAttacke(k, e[1]);
    }
  }
}

// Was der Aufstieg gebracht hat: alter Wert, Zuwachs, neuer Wert
function zeigeAufstieg(k, alt) {
  let t = 0; return fenster({ merk: 'aufstieg', zeichne() {
    t++; mb(pergament(224, 200, 71), 122, 8); mb(typMuenze(WESEN[k.nr].t1), 128, 13); tx(passend(wesenName(k), 62, 8), 140, 12, { fett: true, c: TINTE }); tx('Lv ' + k.lv, 228, 13, { a: 'right', g: 7, c: TINTE2 }); strich(128, 25, 100);
    ['Kraftpunkte', 'Angriff', 'Verteidigung', 'Sp. Angriff', 'Sp. Abwehr', 'Tempo'].forEach((n, i) => { const neu = wertVon(k, i), y = 28 + i * 12.5; tx(n, 128, y, { g: 7, c: TINTE }); if (t > 8 + i * 4) tx('+' + (neu - alt[i]), 204, y, { a: 'right', g: 7, fett: true, c: neu > alt[i] ? '#2e8a3c' : '#a89878' }); tx(String(neu), 228, y, { a: 'right', fett: true, c: TINTE }); });
  }, taste(q) { if (q !== 'a' && q !== 'b') return; if (t < 34) { t = 34; return; } klick(); this.fertig(); } });
}
// Die Entwicklung als Moment: Licht sammelt sich, die Gestalten wechseln als Umriss, ein Blitz, dann die Enthuellung
function entwicklungsSzene(alt, neu, glanz) {
  const A = wesenBild(alt, 'f', glanz), Au = wesenBild(alt, 'f', glanz, false, true), N = wesenBild(neu, 'f', glanz), w = WESEN[neu], farbe = TYP_RGB[w.t1], farbe2 = TYP_RGB[w.t2 || w.t1], musik = liedId, ENDE = 350, BLITZ = 214; let t = 0, wechselAlt = false; lied(null);
  const funken = []; for (let i = 0; i < 34; i++) funken.push({ a: i * 2.399, r: 60 + (i * 37) % 60, v: 0.6 + (i % 5) * 0.16, c: i % 3 ? farbe : i % 2 ? farbe2 : '#fff6d0' });
  const gestalt = (b, m, deck) => { ctx.globalAlpha = deck; ctx.drawImage(b, 80, 12, 80, 80); if (m) { ctx.globalAlpha = m; ctx.drawImage(kampfMaske(b, '#fffbe8'), 80, 12, 80, 80); } ctx.globalAlpha = 1; };
  const schein = (r, staerke) => { const g = ctx.createRadialGradient(120, 56, 2, 120, 56, r); g.addColorStop(0, farbe); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.globalAlpha = staerke; ctx.fillStyle = g; ctx.fillRect(0, 0, 240, 116); ctx.globalAlpha = 1; };
  const strahlen = (n, dreh, deck, lang) => { ctx.globalAlpha = deck; ctx.fillStyle = '#fff2c0'; for (let i = 0; i < n; i++) { const a = dreh + i * Math.PI * 2 / n; ctx.beginPath(); ctx.moveTo(120, 56); ctx.lineTo(120 + Math.cos(a - 0.07) * lang, 56 + Math.sin(a - 0.07) * lang); ctx.lineTo(120 + Math.cos(a + 0.07) * lang, 56 + Math.sin(a + 0.07) * lang); ctx.fill(); } ctx.globalAlpha = 1; };
  return fenster({ buehne: true,
    zeichne() {
      t++; ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 240, 116); ctx.clip(); ctx.fillStyle = '#141024'; ctx.fillRect(0, 0, 240, 116); ctx.globalAlpha = 0.35; ctx.fillStyle = '#2c2450'; for (let i = 0; i < 6; i++) ctx.fillRect(0, 92 + i * 4, 240, 2); ctx.globalAlpha = 1;
      if (t < BLITZ) {
        const q = Math.min(1, t / 80); schein(30 + t * 0.45, 0.25 + q * 0.5); if (t > 70) strahlen(9, t / 90, Math.min(0.3, (t - 70) / 300), 150);
        for (const f of funken) { const lauf = (t * f.v + f.r) % 100, r = 100 - lauf, a = f.a + t / 60; ctx.globalAlpha = Math.min(1, lauf / 40); ctx.fillStyle = f.c; const gr = r < 40 ? 1 : 1.5; ctx.fillRect(120 + Math.cos(a) * r, 56 + Math.sin(a) * r * 0.75, gr, gr); } ctx.globalAlpha = 1;
        if (t < 80) gestalt(t > 26 ? Au : A, Math.max(0, (t - 26) / 54), 1);
        else { const takt = Math.max(3, 17 - (t - 80) / 9), w2 = Math.floor((t - 80) / takt) % 2 === 1; if (w2 !== wechselAlt) { wechselAlt = w2; ton(52 + (t - 80) / 5, 0.09, 'triangle', 0.06); } gestalt(w2 ? N : A, 1, 1); }
        if (t < 80 && t % 16 === 0) ton(45 + t / 8, 0.35, 'sine', 0.06);
        if (t > BLITZ - 14) { ctx.globalAlpha = (t - BLITZ + 14) / 14; ctx.fillStyle = '#fffdf2'; ctx.fillRect(0, 0, 240, 116); ctx.globalAlpha = 1; }
      } else {
        const q = t - BLITZ; if (q === 0) { ton(36, 0.7, 'sawtooth', 0.07); ton(84, 0.5, 'sine', 0.06); }
        const folge = { 12: [67], 20: [72], 28: [76], 36: [79, 72], 52: [84, 76, 67], 62: [83], 70: [84, 79, 72, 60] }[q]; if (folge) for (const m of folge) ton(m, q === 70 ? 0.9 : 0.22, 'square', 0.035);
        schein(95, 0.75); strahlen(12, q / 110, 0.22, 160);
        // Ringwelle und auseinanderfliegende Funken
        if (q < 46) { ctx.globalAlpha = 1 - q / 46; ctx.strokeStyle = '#fff6d0'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(120, 58, q * 3, q * 1.9, 0, 0, 7); ctx.stroke(); ctx.globalAlpha = 1; }
        for (const f of funken) { const r = Math.min(95, 12 + q * f.v * 1.5), y = 56 + Math.sin(f.a) * r * 0.7 + q * q * 0.0016; ctx.globalAlpha = Math.max(0, 1 - q / 125); ctx.fillStyle = f.c; ctx.fillRect(120 + Math.cos(f.a) * r, y, 1.5, 1.5); } ctx.globalAlpha = 1;
        const satz = q > 44 && q < 70 ? -Math.abs(Math.sin((q - 44) / 26 * Math.PI * 2)) * 5 : 0; schattenOval(120, 87, 24, 3.4); ctx.save(); ctx.translate(0, satz); gestalt(N, Math.max(0, 1 - q / 34), 1); ctx.restore();
        if (q < 16) { ctx.globalAlpha = 1 - q / 16; ctx.fillStyle = '#fffdf2'; ctx.fillRect(0, 0, 240, 116); ctx.globalAlpha = 1; }
        if (q > 50) { const b = breite(w.name, 12) + 26, e = Math.min(1, (q - 50) / 10); ctx.fillStyle = 'rgba(20,16,36,0.82)'; ctx.fillRect(120 - b / 2 * e, 96, b * e, 17); ctx.fillStyle = farbe; ctx.fillRect(120 - b / 2 * e, 96, b * e, 1); ctx.fillRect(120 - b / 2 * e, 112, b * e, 1); if (e === 1) tx(w.name, 120, 99, { g: 12, a: 'center', fett: true, c: '#fff6e0' }); }
      }
      ctx.restore(); kasten(0, 116, 240, 44); if (t < BLITZ - 14) tx(WESEN[alt].kueken ? 'Mit B bleibt es noch eine Weile klein.' : 'Mit B bleibt es, wie es ist.', 9, 122, { g: 7, c: '#6a5a4a' });
      if (t > ENDE) { lied(musik); this.fertig(false); }
    },
    taste(q) { if (q === 'b' && t < BLITZ - 14) { lied(musik); this.fertig(true); } else if (q === 'a' && t > BLITZ + 80) { lied(musik); this.fertig(false); } },
  });
}
async function pruefeEntwicklung(k) {
  const e = WESEN[k.nr].evo; if (!e || k.kp <= 0) return;
  const ok = e.art === 'level' ? k.lv >= e.lv : e.art === 'nacht' ? k.lv >= e.lv && nacht() : e.art === 'tag' ? k.lv >= e.lv && !nacht() : e.art === 'vertraut' ? k.vertraut >= 160 && k.lv >= (e.lv || 12) : false;
  if (!ok || k.keinEvo === k.lv) return; return entwickle(k);
}
async function entwickle(k) {
  const e = WESEN[k.nr].evo;
  await sag(wesenName(k) + ' entwickelt sich! ' + (WESEN[k.nr].kueken ? 'Erinnern kann es sich an nichts. Es wächst einfach.' : 'Es erinnert sich an seine alte Gestalt.'));
  if (!WESEN[k.nr].kueken && !SP.flags.evo_satz) { SP.flags.evo_satz = 1; await sag('So ist das hier: Früher war alles größer. Wer sich daran erinnert, wächst.'); }      // einmal erklärt, danach reicht der kurze Satz
  const alt = k.nr, neu = e.zu, abbruch = await entwicklungsSzene(alt, neu, k.glanz);
  if (abbruch) { k.keinEvo = k.lv; await sag(wesenName(k) + ' schüttelt sich und bleibt, wie es ist.'); return false; }
  const altName = wesenName(k), vor = maxKP(k); if (WESEN[alt].kueken) for (const e of lernliste(WESEN[alt])) if (e[0] <= k.lv) merkeAttacke(k, e[1]); k.nr = neu; k.kp += maxKP(k) - vor; SP.gesehen[neu] = 1; SP.gebunden[neu] = 1;
  await sag(altName + ' ist jetzt ' + WESEN[neu].name + '!');
  const bes = entwicklungsAttacke(WESEN[neu]); if (bes) await lerneAttacke(k, bes); return true;       // jede Entwicklung bringt eine Attacke, die es nur auf diesem Weg gibt
}

// ---------- Anzeige des Kampfes mit Animationen aus dem Baukasten ----------
const hell = (hex, f) => { const n = parseInt(hex.slice(1), 16), q = (v) => Math.max(0, Math.min(255, Math.round(f >= 1 ? v + (255 - v) * (f - 1) : v * f))); return 'rgb(' + q(n >> 16) + ',' + q((n >> 8) & 255) + ',' + q(n & 255) + ')'; };
// Leben im Kampf: atmen, blinzeln, ausholen, umfallen
const SCHWEBER = ['vogelflug', 'falter', 'geist', 'wolke', 'orb', 'fisch', 'rochen', 'qualle', 'wal', 'maske', 'stern', 'wirbel', 'flamme', 'krake'];
let kampfUhr = 0;
function maleWesen(b, x, y, g, nr, eigen, ruhig) {
  const u = g / b.width, t = kampfUhr + (eigen ? 47 : 0), runde = (v) => Math.round(v * 2) / 2; x = runde(x);
  if (SCHWEBER.includes(WESEN[nr].arche)) { ctx.drawImage(b, x, runde(y + (ruhig ? 0 : Math.sin(t / 22) * 1.6)), g, g); return; }
  const o = ruhig ? 0 : Math.round((Math.sin(t / (WESEN[nr].k === 0 && WESEN[nr].n > 1 ? 13 : 20)) * 0.5 + 0.5) * (eigen ? 3 : 2)); y = runde(y);
  if (!o) { ctx.drawImage(b, x, y, g, g); return; }
  const q = Math.round(b.height * 0.66), d = Math.round(b.height * 0.08);          // Kopf und Brust heben sich, der Bauch dehnt sich, die Fuesse bleiben stehen
  ctx.drawImage(b, 0, 0, b.width, q, x, y - o * u, g, q * u); ctx.drawImage(b, 0, q, b.width, d, x, y + (q - o) * u, g, (d + o) * u); ctx.drawImage(b, 0, q + d, b.width, b.height - q - d, x, y + (q + d) * u, g, (b.height - q - d) * u);
}
function zeichneKampf() {
  kampfUhr++;
  const fx = K.fx, anim = fx && fx.art === 'anim' ? fx : null, an = anim ? anim.a.anim || {} : {}, p = anim ? Math.min(1, anim.t / anim.dauer) : 0;
  if (anim) anim.t++;
  const gr = anim ? (anim.a.art === 'zustand' ? 1 : anim.a.staerke <= 45 ? 1 : anim.a.staerke <= 70 ? 1.25 : anim.a.staerke <= 95 ? 1.5 : 1.9) : 1, trifft = anim && !anim.selbst && anim.a.art !== 'zustand' && p > 0.72;
  let bebX = 0, bebY = 0; if (anim && ((an.treffer === 'beben' && trifft) || (an.bewegung === 'stampfen' && p > 0.3 && p < 0.5))) { bebX = ((anim.t >> 1) & 1 ? 1 : -1) * gr; bebY = ((anim.t >> 2) & 1 ? 1 : -1) * 0.5 * gr; }
  ctx.setTransform(SC / 2, 0, 0, SC / 2, (BILD.x0 + bebX) * SC, (BILD.y0 + bebY) * SC); ctx.drawImage(kampfHintergrund(nacht()), 0, 0); ctx.setTransform(SC, 0, 0, SC, (BILD.x0 + bebX) * SC, (BILD.y0 + bebY) * SC);
  if (K.ein > 0) K.ein -= 2;
  const mitte = (seite) => seite.eigen ? [60, 78] : [178, 36];
  for (const seite of [K.er, K.ich]) {
    const k = seite.k; seite.zeig += (k.kp - seite.zeig) * 0.15; if (seite.blink > 0) seite.blink--;
    const g = seite.eigen ? 96 : 64, ri = seite.eigen ? 1 : -1; let x = seite.eigen ? 12 - K.ein * 2 : 146 + K.ein * 2, y = seite.eigen ? 26 : 3, weiss = 0, ton2 = null;
    if (anim && anim.von === seite) {
      const s = Math.sin(Math.min(1, p / 0.6) * Math.PI);
      if (an.bewegung === 'vorstoss') { const aus = p < 0.22 ? -Math.sin(p / 0.22 * Math.PI) * 6 : 0, vor = p < 0.22 ? 0 : Math.sin(Math.min(1, (p - 0.22) / 0.42) * Math.PI); x += ri * (vor * 22 + aus); y -= ri * vor * 8; } else if (an.bewegung === 'sprung') { y -= Math.abs(Math.sin(Math.min(1, p / 0.7) * Math.PI)) * 14; x += ri * s * 6; }
      else if (an.bewegung === 'schuetteln') x += p < 0.7 ? ((anim.t >> 1) & 1 ? 2 : -2) : 0; else if (an.bewegung === 'zurueckweichen') { x -= ri * s * 8; }
      else if (an.bewegung === 'drehen') x += Math.sin(p * Math.PI * 4) * 5 * (1 - p); else if (an.bewegung === 'stampfen') y += p < 0.3 ? -p * 20 : p < 0.4 ? 3 : 0;
      else if (an.bewegung === 'aufleuchten') weiss = Math.max(0, Math.sin(Math.min(1, p / 0.5) * Math.PI)) * 0.7; else if (an.bewegung === 'aufladen') weiss = (Math.sin(p * Math.PI * 6) * 0.5 + 0.5) * 0.4;
      if (!an.bewegung || an.bewegung === 'aufleuchten' || an.bewegung === 'aufladen') y -= Math.abs(Math.sin(Math.min(1, p / 0.5) * Math.PI * 2)) * 4;      // jeder Angriff bekommt wenigstens einen kleinen Satz
    }
    if (trifft && anim.ziel === seite) {
      if (an.treffer === 'wackeln') x += ((anim.t >> 1) & 1 ? 3 : -3); else if (an.treffer === 'zurueckstossen') x -= ri * Math.sin((p - 0.72) / 0.28 * Math.PI) * 7;
      else if (an.treffer === 'aufblitzen') weiss = 0.85; else if (an.treffer === 'einfaerben') ton2 = anim.farbe;
    }
    if (seite.weg && k.kp <= 0 && (seite.fall = (seite.fall || 0) + 1) < 24) {
      const q = seite.fall / 24, b = wesenBild(k.nr, seite.eigen ? 'R' : 'f', k.glanz, false, !seite.eigen), n = Math.max(1, Math.round(b.height * (0.93 - q * 0.93)));
      ctx.globalAlpha = 1 - q * 0.6; ctx.drawImage(b, 0, 0, b.width, n, Math.round(x * 2) / 2 + (seite.fall < 8 ? ((seite.fall >> 1) & 1 ? 1 : -1) : 0), y + g * 0.93 * q, g, g * n / b.height); ctx.globalAlpha = 1;
    } else if (!seite.weg) seite.fall = 0;
    if (!seite.weg && !(seite.blink > 0 && (seite.blink >> 1) % 2)) {
      schattenOval(x + g / 2, (seite.eigen ? 26 : 3) + g * 0.925, g * 0.3, g * 0.05);
      const takt = (kampfUhr + (seite.eigen ? 90 : 0)) % 210, zu = (k.zustand && k.zustand.art === 'schlaf') || seite.blink > 0 || takt < 7 || (takt > 14 && takt < 20 && k.nr % 3 === 0);
      if (!seite.eigen && takt === 60) wesenBild(k.nr, 'f', k.glanz, false, true);
      const b = wesenBild(k.nr, seite.eigen ? 'R' : 'f', k.glanz, false, !seite.eigen && zu); maleWesen(b, x, y, g, k.nr, seite.eigen, !!(k.zustand && k.zustand.art === 'starre'));
      if (weiss > 0 || ton2) { const t = kampfMaske(b, ton2 || '#ffffff'); ctx.globalAlpha = ton2 ? 0.5 : weiss; maleWesen(t, x, y, g, k.nr, seite.eigen, !!(k.zustand && k.zustand.art === 'starre')); ctx.globalAlpha = 1; }
      if (seite.schild) { ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(x + g / 2, y + g * 0.55, g * 0.42, g * 0.46, 0, 0, 7); ctx.stroke(); ctx.strokeStyle = 'rgba(160,220,255,0.6)'; ctx.beginPath(); ctx.ellipse(x + g / 2, y + g * 0.55, g * 0.42 + 1.5, g * 0.46 + 1.5, 0, 0, 7); ctx.stroke(); }
    }
  }
  if (anim) zeichneForm(anim, an, p, gr, mitte(anim.von), mitte(anim.ziel));
  if (anim && an.treffer === 'verdunkeln' && trifft) { ctx.fillStyle = 'rgba(10,8,30,0.4)'; ctx.fillRect(-4, -4, 248, 124); }
  BILD.grob();
  for (const seite of [K.er, K.ich]) {
    const k = seite.k, bx = seite.eigen ? 124 : 6, by = seite.eigen ? 80 : 8; kasten(bx, by, 110, seite.eigen ? 34 : 26, { c: '#fff7e6' });
    tx(wesenName(k), bx + 6, by + 4, { fett: true }); tx('Lv ' + k.lv, bx + 104, by + 5, { a: 'right', g: 7 }); balken(bx + 30, by + 17, 72, seite.zeig / maxKP(k)); tx('KP', bx + 8, by + 14, { g: 7, c: '#c87020' });
    const marken = []; if (k.zustand) marken.push([ZUSTAND_NAME[k.zustand.art], '#c85040']); if (hatWind(seite)) marken.push(['Wind', '#7a8a9a']); if (seite.lager.ruestung > 0 || feldVon(seite, 'ruestung')) marken.push(['Rüstung', '#8a8a94']); if (hatDurchbruch(seite)) marken.push(['Durchbruch', '#b0522e']); if (hatGeroell(seite)) marken.push(['Geröll', '#8a6a3a']); if (seite.lade) marken.push(['lädt', '#6a5aa0']);
    let mx = bx + 6; const my = by + (seite.eigen ? -9 : 27); for (const [t, c] of marken.slice(0, 3)) { const w = breite(t, 6) + 6; ctx.fillStyle = '#2a2438'; ctx.fillRect(mx - 0.5, my - 0.5, w + 1, 9); ctx.fillStyle = c; ctx.fillRect(mx, my, w, 8); tx(t, mx + w / 2, my + 0.5, { g: 6, a: 'center', c: '#fff' }); mx += w + 2; }
    if (seite.eigen) { tx(Math.max(0, Math.round(seite.zeig)) + ' / ' + maxKP(k), bx + 104, by + 23, { a: 'right', g: 7 }); const w = WESEN[k.nr], j = epFuerLevel(w.wachs, k.lv), nx = epFuerLevel(w.wachs, k.lv + 1); ctx.fillStyle = '#58a8e0'; ctx.fillRect(bx + 6, by + 31, Math.round(98 * Math.max(0, Math.min(1, (k.ep - j) / Math.max(1, nx - j)))), 1); }
  }
  if (K.feld) { const t = 'Feld ' + TYP_NAME[K.feld.typ] + ' ' + K.feld.runden, w = breite(t, 6) + 8; ctx.fillStyle = '#2a2438'; ctx.fillRect(120 - w / 2 - 0.5, 0.5, w + 1, 10); ctx.fillStyle = TYP_RGB[K.feld.typ]; ctx.fillRect(120 - w / 2, 1, w, 9); tx(t, 120, 2, { g: 6, a: 'center', c: ['licht', 'funke', 'sturm', 'frost', 'traum', 'erz'].includes(K.feld.typ) ? '#2a2438' : '#fff' }); }
  if (fx && (fx.art === 'wurf' || fx.art === 'wackel' || fx.art === 'gebunden')) { fx.t++; let x = 178, y = 40; if (fx.art === 'wurf') { const q = Math.min(1, fx.t / 18); x = 60 + 118 * q; y = 90 - 50 * q - Math.sin(q * Math.PI) * 26; } else if (fx.art === 'wackel') x += Math.sin(fx.t / 3) * 3; ctx.fillStyle = '#2a2438'; ctx.fillRect(x - 6, y - 6, 12, 12); ctx.fillStyle = fx.art === 'gebunden' ? '#e8c860' : '#d8a84a'; ctx.fillRect(x - 5, y - 5, 10, 10); ctx.fillStyle = '#c85040'; ctx.fillRect(x - 2, y - 2, 4, 4); }
  kasten(0, 116, 240, 44);
}
// Einfarbige Maske eines Kreaturenbilds fuer Aufblitzen und Einfaerben
const MASKEN = new Map();
function kampfMaske(bild, farbe) {
  let m = MASKEN.get(bild); if (!m) { m = {}; MASKEN.set(bild, m); }
  if (!m[farbe]) { const c = document.createElement('canvas'); c.width = bild.width; c.height = bild.height; const x = c.getContext('2d'); x.drawImage(bild, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = farbe; x.fillRect(0, 0, c.width, c.height); m[farbe] = c; }
  return m[farbe];
}
// Die zehn Formen. Farbe ist das Kleid des Typs: Grundton, heller Kern, dunkler Rand.
function zeichneForm(anim, an, p, gr, A, B) {
  const f = anim.farbe, fh = hell(f, 1.55), fd = hell(f, 0.6), t = anim.t, zust = anim.a.art === 'zustand', form = an.form || 'kugel';
  const R = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x * 2) / 2, Math.round(y * 2) / 2, w, h); };
  const scheibe = (x, y, r, c) => { ctx.fillStyle = c; for (let j = -r; j < r; j += 0.5) { const hw = Math.round(Math.sqrt(Math.max(0, r * r - (j + 0.25) * (j + 0.25))) * 2) / 2; ctx.fillRect(Math.round((x - hw) * 2) / 2, Math.round((y + j) * 2) / 2, hw * 2, 0.5); } };
  const q = Math.max(0, Math.min(1, (p - 0.2) / 0.55)), nach = Math.max(0, (p - 0.75) / 0.25), Z = zust ? B : [A[0] + (B[0] - A[0]) * q, A[1] + (B[1] - A[1]) * q];
  const fliegt = !zust && anim.a.art === 'speziell';      // speziell: die Form fliegt; koerperlich: sie erscheint am Ziel
  if (form === 'kugel') {
    if (fliegt && q < 1 && p > 0.2) { for (let i = 3; i >= 1; i--) scheibe(Z[0] - (B[0] - A[0]) * 0.05 * i, Z[1] - (B[1] - A[1]) * 0.05 * i - Math.sin(q * Math.PI) * 6, (3.5 - i * 0.7) * gr, fd); scheibe(Z[0], Z[1] - Math.sin(q * Math.PI) * 6, 3.6 * gr, f); scheibe(Z[0] - 1, Z[1] - 1 - Math.sin(q * Math.PI) * 6, 1.6 * gr, fh); }
    if ((fliegt ? q >= 1 : p > 0.55) || zust) { const s = zust ? Math.sin(p * Math.PI) : 1 - nach; for (let i = 0; i < 8; i++) { const w = i / 8 * 6.283 + t * 0.1, d = (zust ? 10 : 4 + nach * 14) * gr; R(B[0] + Math.cos(w) * d - 1, B[1] + Math.sin(w) * d * 0.7 - 1, 2, 2, i % 2 ? f : fh); } scheibe(B[0], B[1], 4 * gr * s, fh); }
  } else if (form === 'strahl') {
    const anf = zust ? 0 : Math.max(0, q - 0.45), end = zust ? 1 : q, n = 26; for (let i = Math.floor(anf * n); i <= end * n; i++) { const u = i / n, x = A[0] + (B[0] - A[0]) * u, y = A[1] + (B[1] - A[1]) * u, br = (2.4 + Math.sin(t * 0.9 + i) * 0.6) * gr; scheibe(x, y, br, f); scheibe(x, y, br * 0.45, fh); }
    if (q >= 1) scheibe(B[0], B[1], (5 + nach * 4) * gr * (1 - nach), fh);
  } else if (form === 'welle') {
    for (let i = 0; i < 3; i++) { const u = Math.max(0, Math.min(1, q - i * 0.16)); if (u <= 0 || u >= 1 && !zust) continue; const cx = zust ? B[0] : A[0] + (B[0] - A[0]) * u, cy = zust ? B[1] : A[1] + (B[1] - A[1]) * u, r = (6 + i * 1.5 + (zust ? p * 10 : 0)) * gr, ri = B[0] > A[0] ? 1 : -1; for (let w = -1.1; w <= 1.1; w += 0.14) R(cx + Math.cos(w) * r * ri * 0.5, cy + Math.sin(w) * r, 1.5, 1.5, i % 2 ? fh : f); }
  } else if (form === 'splitter') {
    for (let i = 0; i < 6; i++) { const u = Math.max(0, Math.min(1, q * 1.2 - i * 0.05)), x = (zust ? B[0] : A[0] + (B[0] - A[0]) * u) + Math.sin(i * 2.4) * 9 * (zust ? p : u) * gr, y = (zust ? B[1] : A[1] + (B[1] - A[1]) * u) + Math.cos(i * 1.7) * 6 * (zust ? p : u) * gr; if (u >= 1 && !zust) continue; R(x - 1.5, y, 3, 1, f); R(x - 0.5, y - 1, 1, 3, fh); R(x + 0.5, y + 0.5, 1, 1, fd); }
    if (q >= 1 && !zust) for (let i = 0; i < 7; i++) { const w = i * 0.9, d = (3 + nach * 12) * gr; R(B[0] + Math.cos(w) * d, B[1] + Math.sin(w) * d * 0.7, 2, 1, i % 2 ? f : fh); }
  } else if (form === 'wirbel') {
    const s = zust ? Math.sin(p * Math.PI) : p > 0.4 ? 1 - nach * 0.6 : 0; for (let i = 0; i < 22; i++) { const w = i * 0.5 + t * 0.35, d = (2 + i * 0.7) * gr * s; R(B[0] + Math.cos(w) * d - 1, B[1] + Math.sin(w) * d * 0.6 - 1, 2, 2, i % 3 === 0 ? fh : i % 3 === 1 ? f : fd); }
  } else if (form === 'regen') {
    if (p > 0.15) for (let i = 0; i < 9; i++) { const u = ((t * 0.06 + i * 0.13) % 1), x = B[0] + (i - 4) * 4.5 * gr + Math.sin(i) * 2, y = B[1] - 34 * gr + u * 40 * gr; R(x, y, 1, 4, f); R(x, y + 3, 1, 1.5, fh); if (u > 0.85) R(x - 1, B[1] + 8 * gr, 3, 1, fd); }
  } else if (form === 'bodenriss') {
    const by = B[1] + (B[1] > A[1] ? 22 : 16), ay = A[1] + (A[1] > B[1] ? 26 : 16), n = 18, weit = zust ? 1 : q; for (let i = 0; i <= n * weit; i++) { const u = i / n, x = A[0] + (B[0] - A[0]) * u, y = ay + (by - ay) * u + ((i % 2) ? 2 : -2) * gr; R(x - 1, y, 3, 2, fd); R(x, y, 1.5, 1, i % 3 ? f : fh); }
    if (q >= 1 || zust) for (let i = 0; i < 6; i++) { const h = (4 + (i % 3) * 3 + nach * 6) * gr; R(B[0] + (i - 2.5) * 5 * gr, by - h, 2, h, i % 2 ? f : fh); }
  } else if (form === 'ring') {
    const r = (4 + (zust ? p : Math.max(0, p - 0.35) / 0.65) * 20) * gr, alpha = zust ? Math.sin(p * Math.PI) : p > 0.35 ? 1 - nach : 0; if (alpha > 0) for (let w = 0; w < 6.283; w += 0.16) { R(B[0] + Math.cos(w) * r - 0.75, B[1] + Math.sin(w) * r * 0.7 - 0.75, 1.5, 1.5, Math.floor(w * 3) % 2 ? f : fh); if (gr > 1.2) R(B[0] + Math.cos(w + 0.08) * r * 0.62, B[1] + Math.sin(w + 0.08) * r * 0.43, 1, 1, fd); }
  } else if (form === 'schnitt') {
    if (p > 0.45 || zust) { const u = zust ? p : Math.min(1, (p - 0.45) / 0.3), l = 16 * gr; for (const [sx, sy, c] of [[1, 1, fh], [-1, 1, f]]) { if (sx < 0 && gr < 1.2) continue; for (let i = 0; i < l * u; i++) { const x = B[0] - sx * l / 2 + sx * i, y = B[1] - l / 2 + i; R(x, y, 2, 1, c); R(x + sx, y - 1, 1, 1, '#ffffff'); } } }
  } else if (form === 'wolke') {
    const s = zust ? Math.sin(p * Math.PI) : p > 0.3 ? Math.min(1, (p - 0.3) / 0.3) * (1 - nach * 0.7) : 0; for (let i = 0; i < 6; i++) { const w = i * 1.05 + t * 0.03, d = 9 * gr; scheibe(B[0] + Math.cos(w) * d, B[1] + Math.sin(w) * d * 0.55, (4.5 + (i % 2)) * gr * s, i % 2 ? f : fd); } scheibe(B[0], B[1] - 2, 5 * gr * s, fh);
  }
}
