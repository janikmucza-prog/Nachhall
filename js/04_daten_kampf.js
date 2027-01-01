'use strict';
// ===================================================================
// NACHHALL  -  Kampfdaten: Typentabelle, Zustaende, Attacken, Items, Gemuet
// Typen und Raster nach dem Dokument "Attacken und Typen".
// ===================================================================
// Typentabelle aus inhalte/typen.json (ueber js/00_inhalte.js)
const TYP_STARK = {}; for (const t of TYPEN) { if (!INHALT.typen[t]) throw new Error('Typ fehlt in inhalte/typen.json: ' + t); TYP_STARK[t] = INHALT.typen[t].stark; }
// Wirkung einer Attacke vom Typ a auf ein Ziel mit Typ d: 2 stark, 0.5 wenn d gegen a stark ist oder gleicher Typ
function typWirkung1(a, d) {
  if (a === 'schlicht' || !TYP_STARK[a]) return 1;
  if (TYP_STARK[a].includes(d)) return 2;
  if (a === d || TYP_STARK[d].includes(a)) return 0.5;
  return 1;
}
function typWirkung(a, t1, t2) { return typWirkung1(a, t1) * (t2 ? typWirkung1(a, t2) : 1); }

const TYP_ZUSTAND = {}; for (const t of TYPEN) TYP_ZUSTAND[t] = INHALT.typen[t].zustand;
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

// ---------- Attacken aus inhalte/attacken.json (ueber js/00_inhalte.js), Format siehe docs/attacken_format.md ----------
let ATTACKEN = {}, PLATZ = {};
function ladeAttacken(liste) {
  if (!Array.isArray(liste) || liste.length < 50) return false;
  const neu = {}, platz = {};
  for (const a of liste) { if (!a || !a.id || !a.name || !a.typ) continue; neu[a.id] = Object.assign({ prio: 0, ziel: 'gegner', effekte: [], anim: {}, genauigkeit: 100, einsaetze: 20, staerke: 0 }, a); const key = a.typ + ':' + a.platz + (a.typ === 'schlicht' ? ':' + a.art : ''); if (!platz[key]) platz[key] = []; platz[key].push(a.id); }
  ATTACKEN = neu; PLATZ = platz; for (const k in LERN_CACHE) delete LERN_CACHE[k]; return true;
}
const LERN_CACHE = {};
ladeAttacken(INHALT.attacken);
// Signaturattacken: nur fuer festgelegte Arten (inhalte/signaturen.json)
const SIGNATUR = {}; for (const id in INHALT.signaturen) for (const n of INHALT.signaturen[id]) (SIGNATUR[n] = SIGNATUR[n] || []).push(id);

// Lernliste einer Art nach dem Dokument: bis Level 60 etwa alle fuenf Level eine Attacke, die meisten aus den eigenen Typen,
// dazu eine fremde, die gegen einen Schwaechetyp stark ist, und nie eine aus einem Typ, gegen den die Art schwach ist.
function schwaechen(w) { return TYPEN.filter(t => typWirkung(t, w.t1, w.t2) > 1); }
function nebentyp(w) {
  const schwach = schwaechen(w), kand = TYPEN.filter(t => t !== w.t1 && t !== w.t2 && !schwach.includes(t) && TYP_STARK[t].some(z => schwach.includes(z)));
  if (!kand.length) return null;
  kand.sort((a, b) => TYP_STARK[b].filter(z => schwach.includes(z)).length - TYP_STARK[a].filter(z => schwach.includes(z)).length || hashStr(a + w.fam) - hashStr(b + w.fam));
  return kand[0];
}
// Lernlisten und Wegkünste richten sich nach der Anlage, nicht nach dem Typ im Kampf (js/04e_typen.js)
const nachAnlage = (w) => w.anlage ? Object.assign({}, w, { t1: w.anlage[0], t2: w.anlage[1] }) : w;
function lernliste(w) {
  if (LERN_CACHE[w.nr]) return LERN_CACHE[w.nr]; w = nachAnlage(w);
  const koerp = w.basis[1] >= w.basis[3], t1 = w.t1, t2 = w.t2, L = [];
  const erste = (typ, plaetze) => { for (const p of plaetze) { const ids = PLATZ[typ + ':' + p]; if (ids) return ids[0]; } return null; };
  const push = (lv, id) => { if (id && !L.some(e => e[1] === id)) L.push([lv, id]); };
  const art = (stufe) => koerp ? ['koerper_' + stufe, 'spezial_' + stufe] : ['spezial_' + stufe, 'koerper_' + stufe];
  const schlicht = (platz, a) => (PLATZ['schlicht:' + platz + ':' + a] || []).map(id => ATTACKEN[id]);
  const sSchaden = schlicht('schaden', koerp ? 'koerperlich' : 'speziell').sort((a, b) => a.staerke - b.staerke), sWert = schlicht('wert', 'zustand');
  push(1, sSchaden[0] && sSchaden[0].id);
  push(1, sWert.length ? sWert[w.fam % sWert.length].id : null);
  push(4, erste(t1, art('leicht')));
  push(8, t2 ? erste(t2, art('leicht')) : erste(t1, art('leicht').reverse()));
  push(12, erste(t1, w.fam % 2 ? ['effekt_wert', 'zustand_typ'] : ['zustand_typ', 'effekt_wert']));
  push(16, erste(t1, w.basis[5] >= 60 ? ['erstschlag', 'mehrfach'] : ['mehrfach', 'erstschlag']));
  push(20, erste(t1, art('mittel')));
  const nt = nebentyp(w); push(25, nt ? erste(nt, art('mittel')) : sSchaden[1] && sSchaden[1].id);
  push(30, erste(t1, ['zustand_staerken']));
  push(35, t2 ? erste(t2, art('mittel')) : erste(t1, ['effekt_zustand', 'effekt_saugen']));
  push(40, erste(t1, art('stark')));
  push(45, erste(t1, [['schutz_schild'], ['schutz_hilfe'], ['zustand_feld']][w.fam % 3]));
  push(50, t2 ? erste(t2, art('stark')) : erste(t1, ['effekt_saugen', 'effekt_zustand']));
  push(60, erste(t1, art('gewaltig')));
  for (const id of SIGNATUR[w.name] || []) push(w.tier === 'g' || w.tier === 'y' ? 1 : 52, id);
  L.sort((a, b) => a[0] - b[0]); LERN_CACHE[w.nr] = L; return L;
}
// Bei jeder Entwicklung lernt die Kreatur eine Attacke, die nicht auf der Lernliste steht
function entwicklungsAttacke(w) {
  w = nachAnlage(w);
  const hat = new Set(lernliste(w).map(e => e[1])), koerp = w.basis[1] >= w.basis[3];
  const wunsch = w.k >= 2 || w.k === w.n - 1 ? [koerp ? 'spezial_stark' : 'koerper_stark', 'schutz_schild', 'zustand_feld', 'schutz_hilfe'] : ['effekt_saugen', 'effekt_zustand', 'mehrfach', 'erstschlag', 'effekt_wert'];
  for (const p of wunsch) for (const t of [w.t1, w.t2]) { const ids = t && PLATZ[t + ':' + p]; if (ids && !hat.has(ids[0])) return ids[0]; }
  return null;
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
  heiltee: { name: 'Heiltee', fach: 'heilung', preis: 60, heil: 20, text: 'Heilt 20 Kraftpunkte.' },
  kraeutersud: { name: 'Kräutersud', fach: 'heilung', preis: 200, heil: 50, text: 'Heilt 50 Kraftpunkte.' },
  starksud: { name: 'Starker Sud', fach: 'heilung', preis: 550, heil: 130, text: 'Heilt 130 Kraftpunkte. Schmeckt nach Mut und Socken.' },
  klartee: { name: 'Klartee', fach: 'heilung', preis: 100, klar: true, text: 'Beendet jeden Zustand.' },
  weckwurz: { name: 'Weckwurz', fach: 'heilung', preis: 900, weck: true, text: 'Holt eine besiegte Kreatur mit halben Kraftpunkten zurück.' },
  glutkern: { name: 'Glutkern', fach: 'besonderes', preis: 2100, text: 'Damit entwickeln sich manche Kreaturen, in jedem Level.' },
  flutperle: { name: 'Flutperle', fach: 'besonderes', preis: 2100, text: 'Damit entwickeln sich manche Kreaturen, in jedem Level.' },
  lichtsplitter: { name: 'Lichtkiesel', fach: 'besonderes', preis: 2100, text: 'Damit entwickeln sich manche Kreaturen, in jedem Level.' },
  frostkristall: { name: 'Eiskristall', fach: 'besonderes', preis: 2100, text: 'Damit entwickeln sich manche Kreaturen, in jedem Level.' },
  brief: { name: 'Ilvas Briefe', fach: 'besonderes', preis: 0, text: 'Zerknitterte Briefe voller Kritzeleien.' },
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
