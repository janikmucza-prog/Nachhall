'use strict';
// ===================================================================
// NACHHALL  -  Kampfdaten: Typentabelle, Zustaende, Attacken, Items, Gemuet
// Typen und Raster nach dem Dokument "Attacken und Typen".
// ===================================================================
const TYP_STARK = {
  glut: ['ranke', 'frost', 'schatten'], flut: ['glut', 'fels'], ranke: ['flut', 'funke'], fels: ['glut', 'funke', 'schwarm'],
  sturm: ['moder', 'schwarm', 'schall'], funke: ['flut', 'sturm', 'erz'], frost: ['sturm', 'ranke'], moder: ['kraft', 'flut'],
  kraft: ['fels', 'erz', 'frost'], schall: ['traum', 'erz'], licht: ['schatten', 'moder'], schatten: ['traum', 'schall'],
  traum: ['kraft', 'licht'], erz: ['frost', 'licht', 'fels'], schwarm: ['ranke', 'traum', 'licht'],
};
// Wirkung einer Attacke vom Typ a auf ein Ziel mit Typ d: 2 stark, 0.5 wenn d gegen a stark ist oder gleicher Typ
function typWirkung1(a, d) {
  if (a === 'schlicht' || !TYP_STARK[a]) return 1;
  if (TYP_STARK[a].includes(d)) return 2;
  if (a === d || TYP_STARK[d].includes(a)) return 0.5;
  return 1;
}
function typWirkung(a, t1, t2) { return typWirkung1(a, t1) * (t2 ? typWirkung1(a, t2) : 1); }

const TYP_ZUSTAND = { glut: 'brand', flut: 'durchnaesst', ranke: 'umrankt', fels: 'geroell', sturm: 'rueckenwind', funke: 'starre', frost: 'frostbiss', moder: 'faeule', kraft: 'durchbruch', schall: 'droehnen', licht: 'geblendet', schatten: 'furcht', traum: 'schlaf', erz: 'ruestung', schwarm: 'gewimmel' };
const ZUSTAND_NAME = { brand: 'Brand', durchnaesst: 'Nass', umrankt: 'Umrankt', starre: 'Starre', frostbiss: 'Frostbiss', faeule: 'Fäule', droehnen: 'Dröhnen', geblendet: 'Geblendet', furcht: 'Furcht', schlaf: 'Schlaf', gewimmel: 'Gewimmel' };
const ZUSTAND_TEXT = {
  brand: 'steht in Brand', durchnaesst: 'ist durchnässt', umrankt: 'ist umrankt', starre: 'ist starr', frostbiss: 'hat Frostbiss', faeule: 'wird von Fäule befallen',
  droehnen: 'dröhnt der Kopf', geblendet: 'ist geblendet', furcht: 'fürchtet sich', schlaf: 'schläft ein', gewimmel: 'wird umwimmelt',
};
// Zustaende, die das Ziel selbst treffen. Die uebrigen (geroell, rueckenwind, durchbruch, ruestung) wirken auf die eigene Seite.
const EIGEN_ZUSTAND = ['rueckenwind', 'ruestung', 'durchbruch', 'geroell'];
const WERT_NAME = { angriff: 'Angriff', verteidigung: 'Verteidigung', spezangriff: 'Spezial-Angriff', spezabwehr: 'Spezial-Abwehr', tempo: 'Tempo', genauigkeit: 'Genauigkeit', ausweichen: 'Ausweichen' };
const WERT_KURZ = ['KP', 'Angr', 'Vert', 'SpAn', 'SpAb', 'Tempo'];
const WERT_IDX = { angriff: 1, verteidigung: 2, spezangriff: 3, spezabwehr: 4, tempo: 5 };

// ---------- Vorlaeufige Attacken, bis inhalte/attacken.json vorliegt (gleiches Format) ----------
let ATTACKEN = {};
(function baueVorlaeufig() {
  const add = (o) => { ATTACKEN[o.id] = Object.assign({ prio: 0, ziel: 'gegner', effekte: [], anim: {} }, o); };
  const KURZ = { schwarm: 'Schwarm', schatten: 'Schatten' };
  for (const t of TYPEN) {
    const N = TYP_NAME[t], z = TYP_ZUSTAND[t], eigen = EIGEN_ZUSTAND.includes(z);
    add({ id: t + '_01', name: N + 'splitter', typ: t, art: 'koerperlich', staerke: 40, genauigkeit: 100, einsaetze: 30, platz: 'koerper_leicht', anim: { bewegung: 'vorstoss', form: 'splitter', treffer: 'aufblitzen' } });
    add({ id: t + '_02', name: N + 'schnitt', typ: t, art: 'koerperlich', staerke: 65, genauigkeit: 100, einsaetze: 20, platz: 'koerper_mittel', anim: { bewegung: 'sprung', form: 'schnitt', treffer: 'wackeln' } });
    add({ id: t + '_03', name: N + 'sturz', typ: t, art: 'koerperlich', staerke: 90, genauigkeit: 95, einsaetze: 15, platz: 'koerper_stark', anim: { bewegung: 'sprung', form: 'bodenriss', treffer: 'beben' } });
    add({ id: t + '_05', name: N + 'hauch', typ: t, art: 'speziell', staerke: 40, genauigkeit: 100, einsaetze: 30, platz: 'spezial_leicht', anim: { bewegung: 'aufleuchten', form: 'kugel', treffer: 'aufblitzen' } });
    add({ id: t + '_06', name: N + 'welle', typ: t, art: 'speziell', staerke: 65, genauigkeit: 100, einsaetze: 20, platz: 'spezial_mittel', anim: { bewegung: 'aufleuchten', form: 'welle', treffer: 'einfaerben' } });
    add({ id: t + '_07', name: N + 'strahl', typ: t, art: 'speziell', staerke: 90, genauigkeit: 95, einsaetze: 15, platz: 'spezial_stark', anim: { bewegung: 'aufladen', form: 'strahl', treffer: 'beben' } });
    add({ id: t + '_09', name: N + 'blitz'.replace('blitz', t === 'funke' ? 'zucken' : 'huschen'), typ: t, art: 'koerperlich', staerke: 40, genauigkeit: 100, einsaetze: 25, prio: 1, platz: 'erstschlag', anim: { bewegung: 'vorstoss', form: 'schnitt', treffer: 'aufblitzen' } });
    if (!eigen) add({ id: t + '_11', name: N + 'ring', typ: t, art: 'speziell', staerke: 55, genauigkeit: 100, einsaetze: 20, platz: 'effekt_zustand', effekte: [{ was: 'zustand', wert: z, chance: 30 }], anim: { bewegung: 'aufleuchten', form: 'ring', treffer: 'einfaerben' } });
    else add({ id: t + '_11', name: N + 'ring', typ: t, art: 'speziell', staerke: 55, genauigkeit: 100, einsaetze: 20, platz: 'effekt_wert', effekte: [{ was: 'wert', wert: t === 'sturm' ? 'tempo' : 'verteidigung', stufen: -1, wen: 'gegner', chance: 30 }], anim: { bewegung: 'aufleuchten', form: 'ring', treffer: 'einfaerben' } });
    add({ id: t + '_13', name: N + 'sog', typ: t, art: 'speziell', staerke: 50, genauigkeit: 100, einsaetze: 15, platz: 'effekt_saugen', effekte: [{ was: 'saugen', prozent: 50 }], anim: { bewegung: 'aufleuchten', form: 'wirbel', treffer: 'einfaerben' } });
    if (!eigen) add({ id: t + '_14', name: N + 'wolke', typ: t, art: 'zustand', staerke: 0, genauigkeit: z === 'schlaf' ? 70 : 85, einsaetze: 15, platz: 'zustand_typ', effekte: [{ was: 'zustand', wert: z, chance: 100 }], anim: { bewegung: 'schuetteln', form: 'wolke' } });
    add({ id: t + '_15', name: N + 'mut', typ: t, art: 'zustand', staerke: 0, genauigkeit: 100, einsaetze: 20, ziel: 'selbst', platz: 'zustand_staerken', effekte: [{ was: 'wert', wert: ['kraft', 'fels', 'erz', 'schwarm', 'glut'].includes(t) ? 'angriff' : ['sturm', 'funke'].includes(t) ? 'tempo' : 'spezangriff', stufen: 1, wen: 'selbst', chance: 100 }], anim: { bewegung: 'aufladen', form: 'ring' } });
  }
  add({ id: 'schlicht_01', name: 'Rempler', typ: 'schlicht', art: 'koerperlich', staerke: 40, genauigkeit: 100, einsaetze: 30, platz: 'schaden', anim: { bewegung: 'vorstoss', form: 'schnitt', treffer: 'wackeln' } });
  add({ id: 'schlicht_02', name: 'Wuchtschlag', typ: 'schlicht', art: 'koerperlich', staerke: 65, genauigkeit: 100, einsaetze: 20, platz: 'schaden', anim: { bewegung: 'sprung', form: 'schnitt', treffer: 'wackeln' } });
  add({ id: 'schlicht_05', name: 'Stupser', typ: 'schlicht', art: 'speziell', staerke: 40, genauigkeit: 100, einsaetze: 30, platz: 'schaden', anim: { bewegung: 'aufleuchten', form: 'kugel', treffer: 'aufblitzen' } });
  add({ id: 'schlicht_09', name: 'Fixieren', typ: 'schlicht', art: 'zustand', staerke: 0, genauigkeit: 100, einsaetze: 30, platz: 'wert', effekte: [{ was: 'wert', wert: 'verteidigung', stufen: -1, wen: 'gegner', chance: 100 }], anim: { bewegung: 'schuetteln', form: 'ring' } });
  add({ id: 'schlicht_10', name: 'Brummeln', typ: 'schlicht', art: 'zustand', staerke: 0, genauigkeit: 100, einsaetze: 30, platz: 'wert', effekte: [{ was: 'wert', wert: 'angriff', stufen: -1, wen: 'gegner', chance: 100 }], anim: { bewegung: 'schuetteln', form: 'welle' } });
  add({ id: 'schlicht_15', name: 'Verschnaufen', typ: 'schlicht', art: 'zustand', staerke: 0, genauigkeit: 100, einsaetze: 10, ziel: 'selbst', platz: 'hilfe', effekte: [{ was: 'heilen', prozent: 50, wen: 'selbst' }], anim: { bewegung: 'aufladen', form: 'ring' } });
  add({ id: 'schlicht_27', name: 'Zappeln', typ: 'schlicht', art: 'koerperlich', staerke: 40, genauigkeit: 100, einsaetze: 99, platz: 'notfall', effekte: [{ was: 'rueckstoss', prozent: 25 }], anim: { bewegung: 'schuetteln', form: 'schnitt', treffer: 'wackeln' } });
})();
// Fertige Attackenliste (Format docs/attacken_format.md) uebernehmen
function ladeAttacken(liste) {
  if (!Array.isArray(liste) || liste.length < 50) return false;
  const neu = {};
  for (const a of liste) { if (!a || !a.id || !a.name || !a.typ) continue; neu[a.id] = Object.assign({ prio: 0, ziel: 'gegner', effekte: [], anim: {}, genauigkeit: 100, einsaetze: 20, staerke: 0 }, a); }
  if (!neu.schlicht_27) neu.schlicht_27 = ATTACKEN.schlicht_27;
  ATTACKEN = neu; return true;
}

// Lernliste einer Art: vor allem eigene Typen, dazu schlichte Attacken
function lernliste(w) {
  const koerp = w.basis[1] >= w.basis[3];
  const von = (typ, platz) => Object.values(ATTACKEN).find(a => a.typ === typ && a.platz === platz);
  const erste = (typ, plaetze) => { for (const p of plaetze) { const a = von(typ, p); if (a) return a.id; } return null; };
  const t1 = w.t1, t2 = w.t2 || w.t1, L = [];
  const push = (lv, id) => { if (id && !L.some(e => e[1] === id)) L.push([lv, id]); };
  const leicht = koerp ? ['koerper_leicht', 'spezial_leicht'] : ['spezial_leicht', 'koerper_leicht'];
  const mittel = koerp ? ['koerper_mittel', 'spezial_mittel'] : ['spezial_mittel', 'koerper_mittel'];
  const stark = koerp ? ['koerper_stark', 'spezial_stark'] : ['spezial_stark', 'koerper_stark'];
  push(1, Object.values(ATTACKEN).find(a => a.typ === 'schlicht' && a.platz === 'schaden' && a.art === (koerp ? 'koerperlich' : 'speziell')).id);
  push(1, erste('schlicht', ['wert']));
  push(4, erste(t1, leicht));
  push(8, erste(t2, w.t2 ? leicht : leicht.slice().reverse()));
  push(12, erste(t1, ['effekt_zustand', 'effekt_wert']));
  push(16, erste(t1, ['erstschlag']));
  push(20, erste(t1, mittel));
  push(24, erste(t1, ['zustand_typ', 'zustand_staerken']));
  push(28, erste(t2, w.t2 ? mittel : ['effekt_saugen']));
  push(33, erste(t1, ['zustand_staerken', 'schutz_hilfe']));
  push(38, erste(t1, stark));
  push(44, erste(t2, w.t2 ? stark : ['mehrfach', 'effekt_saugen']));
  push(50, erste(t1, koerp ? ['koerper_gewaltig'] : ['spezial_gewaltig']));
  return L.sort((a, b) => a[0] - b[0]);
}

// ---------- Gemuet: 25 Stueck, eines hebt, eines senkt um 10 Prozent ----------
const GEMUET = (function () {
  const namen = ['Keck', 'Wild', 'Kühn', 'Stur', 'Zäh', 'Wachsam', 'Sanft', 'Gelassen', 'Flink', 'Hastig', 'Heiter', 'Frech', 'Hitzig', 'Sacht', 'Still', 'Forsch', 'Klug', 'Träumerisch', 'Scheu', 'Fromm', 'Ernst', 'Brav', 'Mild', 'Kauzig', 'Schlicht'];
  const out = []; let k = 0;
  for (let up = 1; up <= 5; up++) for (let dn = 1; dn <= 5; dn++) out.push({ name: namen[k++], up, dn });
  return out;
})();

// ---------- Items ----------
const ITEMS = {
  siegel: { name: 'Siegel', fach: 'siegel', preis: 200, bind: 1, text: 'Ein kleines Versprechen. Bindet eine geschwächte Kreatur.' },
  silbersiegel: { name: 'Silbersiegel', fach: 'siegel', preis: 600, bind: 1.5, text: 'Bindet besser als ein einfaches Siegel.' },
  goldsiegel: { name: 'Goldsiegel', fach: 'siegel', preis: 1200, bind: 2, text: 'Bindet doppelt so gut wie ein einfaches Siegel.' },
  heiltee: { name: 'Heiltee', fach: 'heilung', preis: 150, heil: 20, text: 'Heilt 20 Kraftpunkte.' },
  kraeutersud: { name: 'Kräutersud', fach: 'heilung', preis: 400, heil: 50, text: 'Heilt 50 Kraftpunkte.' },
  klartee: { name: 'Klartee', fach: 'heilung', preis: 250, klar: true, text: 'Beendet jeden Zustand.' },
  weckwurz: { name: 'Weckwurz', fach: 'heilung', preis: 900, weck: true, text: 'Holt eine besiegte Kreatur mit halben Kraftpunkten zurück.' },
  glutkern: { name: 'Glutkern', fach: 'besonderes', preis: 2100, text: 'Lässt manche Kreaturen sich erinnern.' },
  flutperle: { name: 'Flutperle', fach: 'besonderes', preis: 2100, text: 'Lässt manche Kreaturen sich erinnern.' },
  lichtsplitter: { name: 'Lichtsplitter', fach: 'besonderes', preis: 2100, text: 'Lässt manche Kreaturen sich erinnern.' },
  frostkristall: { name: 'Frostkristall', fach: 'besonderes', preis: 2100, text: 'Lässt manche Kreaturen sich erinnern.' },
  brief: { name: 'Briefe von Ilva', fach: 'besonderes', preis: 0, text: 'Zerknitterte Briefe voller Kritzeleien.' },
};

// ---------- Rechnen ----------
function epFuerLevel(gruppe, n) {
  if (n <= 1) return 0;
  switch (gruppe) {
    case 0: return Math.floor(0.8 * n * n * n);
    case 2: return Math.floor(1.2 * n * n * n - 15 * n * n + 100 * n - 140);
    case 3: return Math.floor(1.25 * n * n * n);
    default: return n * n * n;
  }
}
function wertVon(k, i) {              // i: 0 KP .. 5 Tempo
  const w = WESEN[k.nr], b = w.basis[i], kern = Math.floor((2 * b + k.anl[i] + Math.floor(k.ueb[i] / 4)) * k.lv / 100);
  if (i === 0) return kern + k.lv + 10;
  const g = GEMUET[k.gem], f = g.up === g.dn ? 1 : g.up === i ? 1.1 : g.dn === i ? 0.9 : 1;
  return Math.floor((kern + 5) * f);
}
function maxKP(k) { return wertVon(k, 0); }
function neueKreatur(nr, lv, opt) {
  opt = opt || {};
  const w = WESEN[nr], rnd = opt.rnd || Math.random;
  const k = {
    nr, lv, ep: epFuerLevel(w.wachs, lv), anl: [0, 0, 0, 0, 0, 0].map(() => Math.floor(rnd() * 32)), ueb: [0, 0, 0, 0, 0, 0],
    gem: Math.floor(rnd() * 25), geschl: w.geschl < 0 ? 0 : (rnd() < w.geschl ? 1 : 2), glanz: rnd() < 1 / 8192, vertraut: 70, zustand: null, att: [], ruf: null,
  };
  const L = lernliste(w).filter(e => e[0] <= lv).slice(-4);
  k.att = L.map(e => ({ id: e[1], e: ATTACKEN[e[1]].einsaetze }));
  k.kp = maxKP(k);
  return k;
}
function wesenName(k) { return k.ruf || WESEN[k.nr].name; }
